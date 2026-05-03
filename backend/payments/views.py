import json

from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import Order

from .models import Payment
from .razorpay import RazorpayConfigError, RazorpayRequestError
from .serializers import PaymentSerializer, RazorpayCreateOrderSerializer, RazorpayVerifySerializer
from .services import PaymentServiceError, create_razorpay_payment_order, handle_razorpay_webhook, verify_razorpay_payment


class RazorpayCreateOrderView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RazorpayCreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = get_object_or_404(Order, pk=serializer.validated_data["order_id"])
        try:
            result = create_razorpay_payment_order(order, request.user)
        except PaymentServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        except RazorpayConfigError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        except RazorpayRequestError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)

        return Response(
            {
                "payment": PaymentSerializer(result["payment"]).data,
                "payment_id": result["payment"].id,
                "razorpay_key_id": result["razorpay_key_id"],
                "provider_order": result["provider_order"],
            },
            status=status.HTTP_201_CREATED,
        )


class RazorpayVerifyPaymentView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RazorpayVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            payment = verify_razorpay_payment(
                provider_order_id=data["razorpay_order_id"],
                provider_payment_id=data["razorpay_payment_id"],
                signature=data["razorpay_signature"],
                user=request.user,
            )
        except Payment.DoesNotExist:
            return Response({"detail": "Payment not found."}, status=status.HTTP_404_NOT_FOUND)
        except (PaymentServiceError, RazorpayConfigError) as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"status": "verified", "payment": PaymentSerializer(payment).data})


class RazorpayWebhookView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        signature = request.headers.get("X-Razorpay-Signature", "")
        try:
            payment = handle_razorpay_webhook(request.body, signature)
        except RazorpayConfigError as exc:
            return HttpResponse(str(exc), status=503)
        except PaymentServiceError as exc:
            return HttpResponse(str(exc), status=400)
        except json.JSONDecodeError:
            return HttpResponse("invalid json", status=400)

        if not payment:
            return HttpResponse("payment not found", status=202)
        return HttpResponse("ok")


RazorpayVerifyView = RazorpayVerifyPaymentView
