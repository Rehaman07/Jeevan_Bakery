import hashlib
import hmac
import json
from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from bakeries.models import Bakery, StaffMembership
from orders.models import Order

from .models import Payment


User = get_user_model()


def create_payment_order_fixture():
    owner = User.objects.create_user(username="payment-owner", password="pass12345", role=User.Role.OWNER)
    bakery = Bakery.objects.create(name="Payment Bakery", slug="payment-bakery", owner=owner)
    StaffMembership.objects.create(bakery=bakery, user=owner, role=StaffMembership.Role.OWNER)
    order = Order.objects.create(
        bakery=bakery,
        status=Order.Status.PENDING_PAYMENT,
        customer_name="Asha",
        customer_phone="9000000000",
        grand_total=Decimal("450.00"),
    )
    return bakery, order


@override_settings(RAZORPAY_KEY_ID="rzp_test_key", RAZORPAY_KEY_SECRET="secret", RAZORPAY_WEBHOOK_SECRET="webhook_secret")
class PaymentApiTests(APITestCase):
    @patch("payments.services.create_razorpay_order")
    def test_create_razorpay_order_creates_payment(self, mock_create):
        _, order = create_payment_order_fixture()
        mock_create.return_value = {"id": "order_123", "amount": 45000, "currency": "INR"}

        response = self.client.post(
            reverse("razorpay-create-order"),
            {"order_id": order.id},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["provider_order"]["id"], "order_123")
        self.assertTrue(Payment.objects.filter(order=order, provider_order_id="order_123").exists())

    def test_verify_razorpay_payment_rejects_invalid_signature(self):
        _, order = create_payment_order_fixture()
        Payment.objects.create(
            bakery=order.bakery,
            order=order,
            provider=Payment.Provider.RAZORPAY,
            amount=order.grand_total,
            provider_order_id="order_123",
        )

        response = self.client.post(
            reverse("razorpay-verify"),
            {
                "razorpay_order_id": "order_123",
                "razorpay_payment_id": "pay_123",
                "razorpay_signature": "bad-signature",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Payment.objects.get(provider_order_id="order_123").status, Payment.Status.FAILED)

    def test_verify_razorpay_payment_marks_order_placed(self):
        _, order = create_payment_order_fixture()
        Payment.objects.create(
            bakery=order.bakery,
            order=order,
            provider=Payment.Provider.RAZORPAY,
            amount=order.grand_total,
            provider_order_id="order_123",
        )
        signature = hmac.new(b"secret", b"order_123|pay_123", hashlib.sha256).hexdigest()

        response = self.client.post(
            reverse("razorpay-verify-payment"),
            {
                "razorpay_order_id": "order_123",
                "razorpay_payment_id": "pay_123",
                "razorpay_signature": signature,
            },
            format="json",
        )

        order.refresh_from_db()
        payment = Payment.objects.get(provider_order_id="order_123")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(payment.status, Payment.Status.AUTHORIZED)
        self.assertEqual(order.payment_status, Order.PaymentStatus.AUTHORIZED)
        self.assertEqual(order.status, Order.Status.PLACED)


@override_settings(RAZORPAY_KEY_ID="rzp_test_key", RAZORPAY_KEY_SECRET="secret", RAZORPAY_WEBHOOK_SECRET="webhook_secret")
class RazorpayWebhookTests(APITestCase):
    def sign(self, raw_body):
        return hmac.new(b"webhook_secret", raw_body, hashlib.sha256).hexdigest()

    def test_payment_captured_webhook_marks_order_paid_and_placed(self):
        _, order = create_payment_order_fixture()
        payment = Payment.objects.create(
            bakery=order.bakery,
            order=order,
            provider=Payment.Provider.RAZORPAY,
            amount=order.grand_total,
            provider_order_id="order_123",
        )
        payload = {
            "event": "payment.captured",
            "payload": {"payment": {"entity": {"id": "pay_123", "order_id": "order_123"}}},
        }
        raw_body = json.dumps(payload).encode("utf-8")

        response = self.client.post(
            reverse("razorpay-webhook"),
            data=raw_body,
            content_type="application/json",
            HTTP_X_RAZORPAY_SIGNATURE=self.sign(raw_body),
        )

        self.assertEqual(response.status_code, 200)
        payment.refresh_from_db()
        order.refresh_from_db()
        self.assertEqual(payment.status, Payment.Status.CAPTURED)
        self.assertEqual(payment.provider_payment_id, "pay_123")
        self.assertEqual(order.payment_status, Order.PaymentStatus.PAID)
        self.assertEqual(order.status, Order.Status.PLACED)

    def test_webhook_rejects_invalid_signature(self):
        raw_body = json.dumps({"event": "payment.captured"}).encode("utf-8")

        response = self.client.post(
            reverse("razorpay-webhook"),
            data=raw_body,
            content_type="application/json",
            HTTP_X_RAZORPAY_SIGNATURE="invalid",
        )

        self.assertEqual(response.status_code, 400)
