from django.shortcuts import get_object_or_404
from rest_framework import serializers

from bakeries.models import Bakery

from .models import Address, Order, OrderItem, OrderStatusEvent
from .services import OrderServiceError, create_order


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ("name", "phone", "address_line1", "address_line2", "city", "state", "postal_code", "landmark")


class OrderItemInputSerializer(serializers.Serializer):
    menu_item = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class OrderAddItemSerializer(serializers.Serializer):
    menu_item = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ("id", "menu_item", "menu_item_name", "unit_price", "discount_amount", "quantity", "line_total")


class OrderStatusEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusEvent
        fields = ("id", "status", "note", "created_at")


class OrderCreateSerializer(serializers.Serializer):
    class PaymentMethod:
        COD = "cod"
        RAZORPAY = "razorpay"

    bakery_slug = serializers.SlugField()
    delivery_type = serializers.ChoiceField(choices=Order.DeliveryType.choices, default=Order.DeliveryType.DELIVERY)
    payment_method = serializers.ChoiceField(
        choices=((PaymentMethod.COD, "Cash on Delivery"), (PaymentMethod.RAZORPAY, "Razorpay")),
        default=PaymentMethod.COD,
    )
    customer_name = serializers.CharField(max_length=120)
    customer_phone = serializers.CharField(max_length=20)
    customer_email = serializers.EmailField(required=False, allow_blank=True)
    address = AddressSerializer(required=False)
    items = OrderItemInputSerializer(many=True, allow_empty=False)
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        attrs["bakery"] = get_object_or_404(Bakery, slug=attrs["bakery_slug"], is_active=True)
        if attrs["delivery_type"] == Order.DeliveryType.DELIVERY and not attrs.get("address"):
            raise serializers.ValidationError({"address": "Delivery address is required."})
        return attrs

    def create(self, validated_data):
        request = self.context.get("request")
        user = request.user if request and request.user.is_authenticated else None
        try:
            return create_order(
                bakery=validated_data["bakery"],
                customer=user,
                customer_name=validated_data["customer_name"],
                customer_phone=validated_data["customer_phone"],
                customer_email=validated_data.get("customer_email", ""),
                delivery_type=validated_data["delivery_type"],
                payment_method=validated_data["payment_method"],
                items=validated_data["items"],
                address_data=validated_data.get("address"),
                notes=validated_data.get("notes", ""),
            )
        except OrderServiceError as exc:
            raise serializers.ValidationError({"items": str(exc)}) from exc


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_events = OrderStatusEventSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "bakery",
            "status",
            "payment_status",
            "delivery_type",
            "customer_name",
            "customer_phone",
            "customer_email",
            "subtotal",
            "discount_total",
            "delivery_fee",
            "tax_total",
            "grand_total",
            "notes",
            "items",
            "status_events",
            "created_at",
            "updated_at",
        )
