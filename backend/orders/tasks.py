from datetime import timedelta

from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone

from catalog.models import Discount
from payments.models import Payment
from payments.razorpay import RazorpayConfigError, RazorpayRequestError, fetch_razorpay_order, fetch_razorpay_payments

from .models import Notification, Order
from .services import OrderServiceError, update_order_status


@shared_task(bind=True, autoretry_for=(RazorpayRequestError,), retry_backoff=True, retry_kwargs={"max_retries": 5})
def retry_payment_verification(self, payment_id=None):
    payments = Payment.objects.filter(
        provider=Payment.Provider.RAZORPAY,
        status__in=(Payment.Status.CREATED, Payment.Status.AUTHORIZED),
        provider_order_id__gt="",
    ).select_related("order", "bakery")

    if payment_id:
        payments = payments.filter(id=payment_id)

    checked = 0
    captured = 0
    failed = 0

    for payment in payments:
        checked += 1
        try:
            provider_order = fetch_razorpay_order(payment.provider_order_id)
            provider_payments = fetch_razorpay_payments(payment.provider_order_id)
        except RazorpayConfigError:
            break

        payment.raw_payload = {"order": provider_order, "payments": provider_payments}
        payment_entities = provider_payments.get("items", [])
        captured_payment = next((item for item in payment_entities if item.get("status") == "captured"), None)
        failed_payment = next((item for item in payment_entities if item.get("status") == "failed"), None)

        with transaction.atomic():
            if captured_payment or provider_order.get("status") == "paid":
                payment.status = Payment.Status.CAPTURED
                payment.provider_payment_id = (captured_payment or {}).get("id", payment.provider_payment_id)
                payment.order.payment_status = Order.PaymentStatus.PAID
                payment.order.save(update_fields=("payment_status", "updated_at"))
                try:
                    update_order_status(payment.order, Order.Status.PLACED, "Payment confirmed by retry task.")
                except OrderServiceError:
                    pass
                captured += 1
            elif failed_payment:
                payment.status = Payment.Status.FAILED
                payment.provider_payment_id = failed_payment.get("id", payment.provider_payment_id)
                payment.order.payment_status = Order.PaymentStatus.FAILED
                payment.order.save(update_fields=("payment_status", "updated_at"))
                failed += 1

            payment.save(update_fields=("status", "provider_payment_id", "raw_payload", "updated_at"))

    return {"checked": checked, "captured": captured, "failed": failed}


@shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=True, retry_kwargs={"max_retries": 3})
def send_notifications(self, notification_id=None):
    notifications = Notification.objects.filter(status="pending").select_related("recipient", "order", "bakery")
    if notification_id:
        notifications = notifications.filter(id=notification_id)

    sent = 0
    skipped = 0

    for notification in notifications:
        if notification.channel != Notification.Channel.EMAIL:
            notification.status = "skipped"
            notification.save(update_fields=("status", "updated_at"))
            skipped += 1
            continue

        recipient_email = notification.recipient.email if notification.recipient else ""
        if not recipient_email and notification.order:
            recipient_email = notification.order.customer_email

        if not recipient_email:
            notification.status = "skipped"
            notification.save(update_fields=("status", "updated_at"))
            skipped += 1
            continue

        send_mail(
            notification.subject,
            notification.body,
            settings.DEFAULT_FROM_EMAIL,
            [recipient_email],
            fail_silently=False,
        )
        notification.status = "sent"
        notification.sent_at = timezone.now()
        notification.save(update_fields=("status", "sent_at", "updated_at"))
        sent += 1

    return {"sent": sent, "skipped": skipped}


@shared_task
def send_order_reminders():
    cutoff = timezone.now() - timedelta(minutes=settings.ORDER_REMINDER_MINUTES)
    stale_orders = Order.objects.filter(
        status__in=(Order.Status.PLACED, Order.Status.ACCEPTED, Order.Status.PREPARING),
        updated_at__lte=cutoff,
    ).select_related("bakery", "customer")

    created = 0
    for order in stale_orders:
        exists = Notification.objects.filter(
            order=order,
            subject__icontains="Order reminder",
            created_at__gte=order.updated_at,
        ).exists()
        if exists:
            continue

        Notification.objects.create(
            bakery=order.bakery,
            order=order,
            recipient=order.customer,
            channel=Notification.Channel.EMAIL,
            subject=f"Order reminder: {order.order_number}",
            body=f"Order {order.order_number} has been in {order.get_status_display()} status for more than {settings.ORDER_REMINDER_MINUTES} minutes.",
        )
        created += 1

    if created:
        send_notifications.delay()

    return {"reminders_created": created}


@shared_task
def run_discount_scheduler():
    now = timezone.now()
    expired = Discount.objects.filter(is_active=True, ends_at__isnull=False, ends_at__lt=now).update(is_active=False)
    activated = Discount.objects.filter(
        is_active=False,
        starts_at__isnull=False,
        starts_at__lte=now,
    ).filter(ends_at__isnull=True).update(is_active=True)
    activated += Discount.objects.filter(
        is_active=False,
        starts_at__isnull=False,
        starts_at__lte=now,
        ends_at__gte=now,
    ).update(is_active=True)
    return {"discounts_activated": activated, "discounts_expired": expired}
