from decimal import Decimal

from django.db import models
from django.utils import timezone


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Category(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="categories")
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140)
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        unique_together = ("bakery", "slug")
        ordering = ("sort_order", "name")

    def __str__(self):
        return self.name


class Discount(TimestampedModel):
    class DiscountType(models.TextChoices):
        PERCENT = "percent", "Percent"
        FLAT = "flat", "Flat"

    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="discounts")
    name = models.CharField(max_length=120)
    tag = models.CharField(max_length=80, blank=True)
    discount_type = models.CharField(max_length=16, choices=DiscountType.choices)
    value = models.DecimalField(max_digits=10, decimal_places=2)
    starts_at = models.DateTimeField(null=True, blank=True)
    ends_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def is_live(self):
        now = timezone.now()
        starts_ok = self.starts_at is None or self.starts_at <= now
        ends_ok = self.ends_at is None or self.ends_at >= now
        return self.is_active and starts_ok and ends_ok

    def apply(self, price):
        if not self.is_live():
            return Decimal("0.00")
        if self.discount_type == self.DiscountType.PERCENT:
            return (price * self.value / Decimal("100")).quantize(Decimal("0.01"))
        return min(price, self.value).quantize(Decimal("0.01"))

    def __str__(self):
        return self.name


class MenuItem(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="menu_items")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="menu_items")
    discounts = models.ManyToManyField(Discount, blank=True, related_name="menu_items")
    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(upload_to="menu-items/", blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=0)
    is_popular = models.BooleanField(default=False)
    is_new = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    stock_quantity = models.IntegerField(null=True, blank=True)
    serves = models.CharField(max_length=40, blank=True)

    class Meta:
        unique_together = ("bakery", "slug")
        ordering = ("category__sort_order", "name")

    def current_discount_amount(self):
        discounts = list(self.discounts.all())
        if not discounts:
            return Decimal("0.00")
        return max((discount.apply(self.price) for discount in discounts), default=Decimal("0.00"))

    def current_price(self):
        return (self.price - self.current_discount_amount()).quantize(Decimal("0.01"))

    def __str__(self):
        return self.name


class MenuItemImage(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="menu_item_images")
    menu_item = models.ForeignKey(MenuItem, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="menu-items/gallery/")
    alt_text = models.CharField(max_length=160, blank=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("sort_order", "id")
