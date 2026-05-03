from django.contrib import admin

from .models import Bakery, Branch, StaffMembership


@admin.register(Bakery)
class BakeryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "owner", "status", "is_active", "created_at")
    list_filter = ("status", "is_active")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name", "slug", "owner__username")


@admin.register(Branch)
class BranchAdmin(admin.ModelAdmin):
    list_display = ("name", "bakery", "phone", "is_active")
    list_filter = ("is_active",)


@admin.register(StaffMembership)
class StaffMembershipAdmin(admin.ModelAdmin):
    list_display = ("user", "bakery", "role", "is_active")
    list_filter = ("role", "is_active")
