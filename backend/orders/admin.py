from django.contrib import admin

from .models import Address, Cart, CartItem, Notification, Order, OrderItem, OrderStatusEvent


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("menu_item_name", "unit_price", "discount_amount", "quantity", "line_total")


class OrderStatusEventInline(admin.TabularInline):
    model = OrderStatusEvent
    extra = 0
    readonly_fields = ("created_at",)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "bakery", "customer_name", "status", "payment_status", "grand_total", "created_at")
    list_filter = ("status", "payment_status", "delivery_type", "bakery")
    search_fields = ("order_number", "customer_name", "customer_phone")
    inlines = [OrderItemInline, OrderStatusEventInline]


admin.site.register(Address)
admin.site.register(Cart)
admin.site.register(CartItem)
admin.site.register(Notification)

