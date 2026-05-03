from decimal import Decimal

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction

from catalog.models import MenuItem

from .models import Address, Order, OrderItem, OrderStatusEvent


EDITABLE_ORDER_STATUSES = {
    Order.Status.PENDING_PAYMENT,
    Order.Status.PLACED,
}

ORDER_STATUS_FLOW = {
    Order.Status.PENDING_PAYMENT: {Order.Status.PLACED},
    Order.Status.PLACED: {Order.Status.ACCEPTED, Order.Status.CANCELLED},
    Order.Status.ACCEPTED: {Order.Status.PREPARING, Order.Status.CANCELLED},
    Order.Status.PREPARING: {Order.Status.READY, Order.Status.CANCELLED},
    Order.Status.READY: {Order.Status.OUT_FOR_DELIVERY, Order.Status.DELIVERED},
    Order.Status.OUT_FOR_DELIVERY: {Order.Status.DELIVERED},
    Order.Status.DELIVERED: set(),
    Order.Status.CANCELLED: set(),
    Order.Status.REFUNDED: set(),
}

STATUS_MESSAGES = {
    Order.Status.PENDING_PAYMENT: "Your order is waiting for payment.",
    Order.Status.PLACED: "Your order has been placed.",
    Order.Status.ACCEPTED: "The bakery accepted your order.",
    Order.Status.PREPARING: "Your order is being prepared.",
    Order.Status.READY: "Your order is ready.",
    Order.Status.OUT_FOR_DELIVERY: "Your order is out for delivery.",
    Order.Status.DELIVERED: "Your order has been delivered.",
    Order.Status.CANCELLED: "Your order was cancelled.",
    Order.Status.REFUNDED: "Your order was refunded.",
}


class OrderServiceError(ValueError):
    pass


def get_menu_item_for_order(bakery, menu_item_id):
    try:
        return MenuItem.objects.prefetch_related("discounts").get(
            id=menu_item_id,
            bakery=bakery,
            is_active=True,
            is_available=True,
        )
    except MenuItem.DoesNotExist as exc:
        raise OrderServiceError("Menu item is unavailable for this bakery.") from exc


def calculate_order_totals(order):
    subtotal = sum((item.unit_price * item.quantity for item in order.items.all()), start=Decimal("0.00"))
    discount_total = sum((item.discount_amount * item.quantity for item in order.items.all()), start=Decimal("0.00"))
    order.subtotal = subtotal.quantize(Decimal("0.01"))
    order.discount_total = discount_total.quantize(Decimal("0.01"))
    order.grand_total = (order.subtotal - order.discount_total + order.delivery_fee + order.tax_total).quantize(Decimal("0.01"))
    order.save(update_fields=("subtotal", "discount_total", "grand_total", "updated_at"))
    return order


def add_item_to_order(order, menu_item, quantity):
    if order.status not in EDITABLE_ORDER_STATUSES:
        raise OrderServiceError("Items can only be added before an order is accepted.")
    if quantity < 1:
        raise OrderServiceError("Quantity must be at least 1.")
    if menu_item.bakery_id != order.bakery_id:
        raise OrderServiceError("Menu item does not belong to this order's bakery.")

    item = OrderItem.from_menu_item(order, menu_item, quantity)
    calculate_order_totals(order)
    return item


@transaction.atomic
def create_order(*, bakery, customer=None, customer_name, customer_phone, customer_email="", delivery_type, payment_method, items, address_data=None, notes=""):
    address = None
    if address_data:
        address = Address.objects.create(bakery=bakery, user=customer, **address_data)

    order = Order.objects.create(
        bakery=bakery,
        customer=customer,
        status=Order.Status.PLACED if payment_method == "cod" else Order.Status.PENDING_PAYMENT,
        delivery_type=delivery_type,
        customer_name=customer_name,
        customer_phone=customer_phone,
        customer_email=customer_email,
        delivery_address=address,
        notes=notes,
    )

    for item in items:
        menu_item = get_menu_item_for_order(bakery, item["menu_item"])
        add_item_to_order(order, menu_item, item["quantity"])

    note = "Cash on delivery order placed." if order.status == Order.Status.PLACED else "Order created pending payment."
    OrderStatusEvent.objects.create(bakery=bakery, order=order, status=order.status, note=note, created_by=customer)
    return order


def update_order_status(order, status, note="", user=None):
    if status not in Order.Status.values:
        raise OrderServiceError("Invalid order status.")
    if status != order.status and status not in ORDER_STATUS_FLOW[order.status]:
        raise OrderServiceError(f"Order cannot move from {order.status} to {status}.")
    order.status = status
    order.save(update_fields=("status", "updated_at"))
    OrderStatusEvent.objects.create(bakery=order.bakery, order=order, status=status, note=note, created_by=user)
    notify_order_status_changed(order, note=note)
    broadcast_order_status_changed(order, note=note)
    return order


def notify_order_status_changed(order, note=""):
    from .models import Notification

    message = note or STATUS_MESSAGES.get(order.status, "Your order status changed.")
    if order.customer_id:
        Notification.objects.create(
            bakery=order.bakery,
            order=order,
            recipient=order.customer,
            channel=Notification.Channel.WEBHOOK,
            subject=f"Order {order.order_number} update",
            body=message,
        )


def broadcast_order_status_changed(order, note=""):
    channel_layer = get_channel_layer()
    if channel_layer:
        from .serializers import OrderSerializer
        from .consumers import order_tracking_group

        try:
            async_to_sync(channel_layer.group_send)(
                order_tracking_group(order.id),
                {
                    "type": "order.status.changed",
                    "payload": {
                        "type": "order.status_changed",
                        "message": note or STATUS_MESSAGES.get(order.status, "Your order status changed."),
                        "order_id": order.id,
                        "order_number": order.order_number,
                        "status": order.status,
                        "order": OrderSerializer(order).data,
                    },
                },
            )
        except Exception:
            pass
