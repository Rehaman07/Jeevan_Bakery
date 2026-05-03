from django.contrib import admin

from .models import Category, Discount, MenuItem, MenuItemImage


class MenuItemImageInline(admin.TabularInline):
    model = MenuItemImage
    extra = 0
    readonly_fields = ("bakery",)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "bakery", "sort_order", "is_active")
    list_filter = ("is_active", "bakery")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ("name", "bakery", "category", "price", "is_available", "is_active")
    list_filter = ("bakery", "category", "is_available", "is_active")
    search_fields = ("name", "description")
    filter_horizontal = ("discounts",)
    inlines = [MenuItemImageInline]

    def save_formset(self, request, form, formset, change):
        instances = formset.save(commit=False)
        for instance in instances:
            if isinstance(instance, MenuItemImage):
                instance.bakery = instance.menu_item.bakery
            instance.save()
        formset.save_m2m()


@admin.register(Discount)
class DiscountAdmin(admin.ModelAdmin):
    list_display = ("name", "bakery", "discount_type", "value", "starts_at", "ends_at", "is_active")
    list_filter = ("discount_type", "is_active", "bakery")
