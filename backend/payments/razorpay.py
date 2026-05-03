import base64
import hashlib
import hmac

import requests
from django.conf import settings


RAZORPAY_API = "https://api.razorpay.com/v1"


class RazorpayConfigError(RuntimeError):
    pass


class RazorpayRequestError(RuntimeError):
    pass


def _auth_header():
    if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
        raise RazorpayConfigError("Razorpay credentials are not configured.")
    token = base64.b64encode(f"{settings.RAZORPAY_KEY_ID}:{settings.RAZORPAY_KEY_SECRET}".encode()).decode()
    return {"Authorization": f"Basic {token}"}


def create_razorpay_order(order):
    payload = {
        "amount": int(order.grand_total * 100),
        "currency": "INR",
        "receipt": order.order_number,
        "notes": {"order_id": str(order.id), "bakery_id": str(order.bakery_id)},
    }
    try:
        response = requests.post(f"{RAZORPAY_API}/orders", json=payload, headers=_auth_header(), timeout=20)
        response.raise_for_status()
    except requests.RequestException as exc:
        raise RazorpayRequestError("Unable to create Razorpay order.") from exc
    return response.json()


def fetch_razorpay_order(provider_order_id):
    try:
        response = requests.get(f"{RAZORPAY_API}/orders/{provider_order_id}", headers=_auth_header(), timeout=20)
        response.raise_for_status()
    except requests.RequestException as exc:
        raise RazorpayRequestError("Unable to fetch Razorpay order.") from exc
    return response.json()


def fetch_razorpay_payments(provider_order_id):
    try:
        response = requests.get(
            f"{RAZORPAY_API}/orders/{provider_order_id}/payments",
            headers=_auth_header(),
            timeout=20,
        )
        response.raise_for_status()
    except requests.RequestException as exc:
        raise RazorpayRequestError("Unable to fetch Razorpay payments.") from exc
    return response.json()


def verify_checkout_signature(provider_order_id, provider_payment_id, signature):
    if not settings.RAZORPAY_KEY_SECRET:
        raise RazorpayConfigError("Razorpay key secret is not configured.")
    message = f"{provider_order_id}|{provider_payment_id}".encode()
    digest = hmac.new(settings.RAZORPAY_KEY_SECRET.encode(), message, hashlib.sha256).hexdigest()
    return hmac.compare_digest(digest, signature)


def verify_webhook_signature(raw_body, signature):
    if not settings.RAZORPAY_WEBHOOK_SECRET:
        raise RazorpayConfigError("Razorpay webhook secret is not configured.")
    digest = hmac.new(settings.RAZORPAY_WEBHOOK_SECRET.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(digest, signature)
