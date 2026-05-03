from rest_framework import serializers

from .models import Category, Discount, MenuItem


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "bakery", "name", "slug", "sort_order", "is_active", "created_at", "updated_at")
        read_only_fields = ("id", "bakery", "created_at", "updated_at")


class DiscountSerializer(serializers.ModelSerializer):
    is_live = serializers.BooleanField(read_only=True)

    class Meta:
        model = Discount
        fields = (
            "id",
            "bakery",
            "name",
            "tag",
            "discount_type",
            "value",
            "starts_at",
            "ends_at",
            "is_active",
            "is_live",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "bakery", "is_live", "created_at", "updated_at")


class MenuItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    discount_tags = serializers.SerializerMethodField()
    discount_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True, source="current_discount_amount")
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True, source="current_price")

    class Meta:
        model = MenuItem
        fields = (
            "id",
            "bakery",
            "category",
            "category_name",
            "name",
            "slug",
            "description",
            "price",
            "discounts",
            "discount_tags",
            "discount_amount",
            "final_price",
            "image",
            "rating",
            "is_popular",
            "is_new",
            "is_available",
            "is_active",
            "stock_quantity",
            "serves",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "bakery", "discount_amount", "final_price", "created_at", "updated_at")

    def get_discount_tags(self, obj):
        return [discount.tag or discount.name for discount in obj.discounts.all() if discount.is_live()]

    def validate(self, attrs):
        bakery = self.context.get("bakery") or getattr(self.instance, "bakery", None)
        category = attrs.get("category") or getattr(self.instance, "category", None)
        discounts = attrs.get("discounts")

        if bakery and category and category.bakery_id != bakery.id:
            raise serializers.ValidationError({"category": "Category must belong to the selected bakery."})

        if bakery and discounts is not None:
            invalid_discount = next((discount for discount in discounts if discount.bakery_id != bakery.id), None)
            if invalid_discount:
                raise serializers.ValidationError({"discounts": "All discounts must belong to the selected bakery."})

        return attrs


class BakeryMenuSerializer(serializers.Serializer):
    categories = CategorySerializer(many=True)
    items = MenuItemSerializer(many=True)
    discounts = DiscountSerializer(many=True)
