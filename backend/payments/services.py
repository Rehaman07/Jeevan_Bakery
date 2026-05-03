import json

from django.conf import settings
from django.db import transaction

from orders.models import Order
from orders.services import OrderServiceError, update_order_status

from .models import Payment
from .razorpay import (
    RazorpayConfigError,
    RazorpayRequestError,
    create_razorpay_order,
    verify_checkout_signature,
    verify_webhook_signature,
)


class PaymentServiceError(ValueError):
    pass


def user_can_pay_order(user, order):
    if not user or not user.is_authenticated:
        return not order.customer_id
    return not order.customer_id or order.customer_id == user.id or user.is_platform_admin()


@transaction.atomic
def create_razorpay_payment_order(order, user=None):
    order = Order.objects.select_for_update().get(pk=order.pk)
    if not user_can_pay_order(user, order):
        raise PaymentServiceError("You cannot pay for this order.")
    if order.payment_status == Order.PaymentStatus.PAID:
        raise PaymentServiceError("This order is already paid.")
    if order.grand_total <= 0:
        raise PaymentServiceError("Order total must be greater than zero.")

    provider_order = create_razorpay_order(order)
    payment = Payment.objects.create(
        bakery=order.bakery,
        order=order,
        provider=Payment.Provider.RAZORPAY,
        status=Payment.Status.CREATED,
        amount=order.grand_total,
        provider_order_id=provider_order["id"],
        raw_payload=provider_order,
    )
    order.payment_status = Order.PaymentStatus.CREATED
    order.save(update_fields=("payment_status", "updated_at"))
    return {
        "payment": payment,
        "razorpay_key_id": settings.RAZORPAY_KEY_ID,
        "provider_order": provider_order,
    }


def verify_razorpay_payment(*, provider_order_id, provider_payment_id, signature, user=None):
    with transaction.atomic():
        payment = Payment.objects.select_for_update().select_related("order").get(
            provider=Payment.Provider.RAZORPAY,
            provider_order_id=provider_order_id,
        )
        if not user_can_pay_order(user, payment.order):
            raise PaymentServiceError("You cannot verify this payment.")

        is_valid = verify_checkout_signature(provider_order_id, provider_payment_id, signature)
        payment.provider_payment_id = provider_payment_id
        payment.provider_signature = signature
        if not is_valid:
            payment.status = Payment.Status.FAILED
            payment.order.payment_status = Order.PaymentStatus.FAILED
            payment.order.save(update_fields=("payment_status", "updated_at"))
            payment.save(update_fields=("status", "provider_payment_id", "provider_signature", "updated_at"))
            should_raise_invalid_signature = True
        else:
            payment.status = Payment.Status.AUTHORIZED
            payment.order.payment_status = Order.PaymentStatus.AUTHORIZED
            payment.order.save(update_fields=("payment_status", "updated_at"))
            payment.save(update_fields=("status", "provider_payment_id", "provider_signature", "updated_at"))
            if payment.order.status == Order.Status.PENDING_PAYMENT:
                event_user = user if user and user.is_authenticated else None
                update_order_status(payment.order, Order.Status.PLACED, "Payment verified by Razorpay.", user=event_user)
            should_raise_invalid_signature = False

    if should_raise_invalid_signature:
        raise PaymentServiceError("Invalid payment signature.")
    return payment


@transaction.atomic
def handle_razorpay_webhook(raw_body, signature):
    if not verify_webhook_signature(raw_body, signature):
        raise PaymentServiceError("Invalid webhook signature.")

    payload = json.loads(raw_body.decode("utf-8"))
    event = payload.get("event")
    entity = payload.get("payload", {}).get("payment", {}).get("entity", {})
    provider_order_id = entity.get("order_id")
    provider_payment_id = entity.get("id", "")

    payment = Payment.objects.select_for_update().select_related("order").filter(
        provider=Payment.Provider.RAZORPAY,
        provider_order_id=provider_order_id,
    ).first()
    if not payment:
        return None

    payment.raw_payload = payload
    if provider_payment_id:
        payment.provider_payment_id = provider_payment_id

    if event == "payment.captured":
        payment.status = Payment.Status.CAPTURED
        payment.order.payment_status = Order.PaymentStatus.PAID
        payment.order.save(update_fields=("payment_status", "updated_at"))
        if payment.order.status == Order.Status.PENDING_PAYMENT:
            try:
                update_order_status(payment.order, Order.Status.PLACED, "Payment captured by Razorpay.")
            except OrderServiceError:
                pass
    elif event == "payment.failed":
        payment.status = Payment.Status.FAILED
        payment.order.payment_status = Order.PaymentStatus.FAILED
        payment.order.save(update_fields=("payment_status", "updated_at"))

    payment.save()
    return payment
