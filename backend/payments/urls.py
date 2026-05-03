from django.urls import path

from .views import RazorpayCreateOrderView, RazorpayVerifyPaymentView, RazorpayVerifyView, RazorpayWebhookView

urlpatterns = [
    path("payments/razorpay/create-order", RazorpayCreateOrderView.as_view(), name="razorpay-create-order"),
    path("payments/razorpay/verify", RazorpayVerifyView.as_view(), name="razorpay-verify"),
    path("payments/razorpay/verify-payment", RazorpayVerifyPaymentView.as_view(), name="razorpay-verify-payment"),
    path("payments/razorpay/webhook", RazorpayWebhookView.as_view(), name="razorpay-payment-webhook"),
    path("webhooks/razorpay", RazorpayWebhookView.as_view(), name="razorpay-webhook"),
]
