from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import CustomerProfile, User


@admin.register(User)
class BakeryUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("SaaS", {"fields": ("phone", "role", "active_bakery")}),)
    add_fieldsets = UserAdmin.add_fieldsets + (("SaaS", {"fields": ("email", "phone", "role", "active_bakery")}),)
    list_display = ("username", "email", "phone", "role", "active_bakery", "is_staff")


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "bakery", "marketing_opt_in", "created_at")
    list_filter = ("bakery", "marketing_opt_in")
    search_fields = ("user__username", "user__email", "user__phone")
