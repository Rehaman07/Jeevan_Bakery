from decimal import Decimal
from uuid import uuid4

from django.conf import settings
from django.db import models, transaction


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Address(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="addresses")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="addresses")
    name = models.CharField(max_length=120, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address_line1 = models.CharField(max_length=255)
    address_line2 = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=120, blank=True)
    state = models.CharField(max_length=120, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    landmark = models.CharField(max_length=160, blank=True)

    def __str__(self):
        return self.address_line1


class Cart(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="carts")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.CASCADE, related_name="carts")
    session_key = models.CharField(max_length=80, blank=True)


class CartItem(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="cart_items")
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    menu_item = models.ForeignKey("catalog.MenuItem", on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        unique_together = ("cart", "menu_item")


class Order(TimestampedModel):
    class Status(models.TextChoices):
        PENDING_PAYMENT = "pending_payment", "Pending Payment"
        PLACED = "placed", "Placed"
        ACCEPTED = "accepted", "Accepted"
        PREPARING = "preparing", "Preparing"
        READY = "ready", "Ready"
        OUT_FOR_DELIVERY = "out_for_delivery", "Out for Delivery"
        DELIVERED = "delivered", "Delivered"
        CANCELLED = "cancelled", "Cancelled"
        REFUNDED = "refunded", "Refunded"

    class PaymentStatus(models.TextChoices):
        UNPAID = "unpaid", "Unpaid"
        CREATED = "created", "Created"
        AUTHORIZED = "authorized", "Authorized"
        PAID = "paid", "Paid"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    class DeliveryType(models.TextChoices):
        DELIVERY = "delivery", "Delivery"
        PICKUP = "pickup", "Pickup"

    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.PROTECT, related_name="orders")
    branch = models.ForeignKey("bakeries.Branch", null=True, blank=True, on_delete=models.SET_NULL, related_name="orders")
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="orders")
    order_number = models.CharField(max_length=40, unique=True, editable=False)
    status = models.CharField(max_length=32, choices=Status.choices, default=Status.PENDING_PAYMENT)
    payment_status = models.CharField(max_length=32, choices=PaymentStatus.choices, default=PaymentStatus.UNPAID)
    delivery_type = models.CharField(max_length=16, choices=DeliveryType.choices, default=DeliveryType.DELIVERY)
    customer_name = models.CharField(max_length=120)
    customer_phone = models.CharField(max_length=20)
    customer_email = models.EmailField(blank=True)
    delivery_address = models.ForeignKey(Address, null=True, blank=True, on_delete=models.SET_NULL, related_name="orders")
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    discount_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    delivery_fee = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    tax_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    grand_total = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    notes = models.TextField(blank=True)

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = f"ORD-{uuid4().hex[:12].upper()}"
        super().save(*args, **kwargs)

    @transaction.atomic
    def recalculate_totals(self):
        subtotal = Decimal("0.00")
        discount_total = Decimal("0.00")
        for item in self.items.all():
            subtotal += item.unit_price * item.quantity
            discount_total += item.discount_amount * item.quantity
        self.subtotal = subtotal.quantize(Decimal("0.01"))
        self.discount_total = discount_total.quantize(Decimal("0.01"))
        self.grand_total = (self.subtotal - self.discount_total + self.delivery_fee + self.tax_total).quantize(Decimal("0.01"))
        self.save(update_fields=("subtotal", "discount_total", "grand_total", "updated_at"))

    def __str__(self):
        return self.order_number


class OrderItem(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.PROTECT, related_name="order_items")
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    menu_item = models.ForeignKey("catalog.MenuItem", null=True, blank=True, on_delete=models.SET_NULL)
    menu_item_name = models.CharField(max_length=160)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    quantity = models.PositiveIntegerField()
    line_total = models.DecimalField(max_digits=10, decimal_places=2)

    @classmethod
    def from_menu_item(cls, order, menu_item, quantity):
        discount_amount = menu_item.current_discount_amount()
        line_total = (menu_item.current_price() * quantity).quantize(Decimal("0.01"))
        return cls.objects.create(
            bakery=order.bakery,
            order=order,
            menu_item=menu_item,
            menu_item_name=menu_item.name,
            unit_price=menu_item.price,
            discount_amount=discount_amount,
            quantity=quantity,
            line_total=line_total,
        )


class OrderStatusEvent(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="order_status_events")
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="status_events")
    status = models.CharField(max_length=32, choices=Order.Status.choices)
    note = models.TextField(blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        ordering = ("created_at",)


class Notification(TimestampedModel):
    class Channel(models.TextChoices):
        EMAIL = "email", "Email"
        WHATSAPP = "whatsapp", "WhatsApp"
        WEBHOOK = "webhook", "Webhook"

    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="notifications")
    order = models.ForeignKey(Order, null=True, blank=True, on_delete=models.CASCADE, related_name="notifications")
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    channel = models.CharField(max_length=32, choices=Channel.choices, default=Channel.EMAIL)
    subject = models.CharField(max_length=160)
    body = models.TextField()
    sent_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=32, default="pending")
