from django.contrib.auth.models import AbstractUser
from django.db import models


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class User(AbstractUser, TimestampedModel):
    class Role(models.TextChoices):
        CUSTOMER = "customer", "Customer"
        OWNER = "owner", "Owner"
        MANAGER = "manager", "Manager"
        KITCHEN = "kitchen", "Kitchen"
        DELIVERY = "delivery", "Delivery"
        CASHIER = "cashier", "Cashier"

    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    role = models.CharField(max_length=32, choices=Role.choices, default=Role.CUSTOMER)
    active_bakery = models.ForeignKey(
        "bakeries.Bakery",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="active_users",
    )

    def is_platform_admin(self):
        return self.is_superuser

    def is_customer(self):
        return self.role == self.Role.CUSTOMER

    def is_staff_role(self):
        return self.role in {
            self.Role.OWNER,
            self.Role.MANAGER,
            self.Role.KITCHEN,
            self.Role.DELIVERY,
            self.Role.CASHIER,
        }


class CustomerProfile(TimestampedModel):
    bakery = models.ForeignKey("bakeries.Bakery", on_delete=models.CASCADE, related_name="customer_profiles")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="customer_profiles")
    marketing_opt_in = models.BooleanField(default=False)
    notes = models.TextField(blank=True)

    class Meta:
        unique_together = ("bakery", "user")

    def __str__(self):
        return f"{self.user.get_username()} - {self.bakery.name}"
