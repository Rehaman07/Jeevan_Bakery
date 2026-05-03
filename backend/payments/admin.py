from django.contrib import admin

from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("order", "provider", "status", "amount", "currency", "provider_order_id", "created_at")
    list_filter = ("provider", "status", "currency")
    search_fields = ("provider_order_id", "provider_payment_id", "order__order_number")

