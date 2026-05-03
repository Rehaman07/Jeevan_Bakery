from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from bakeries.models import Bakery, StaffMembership

from .models import Category, Discount, MenuItem


User = get_user_model()


def create_bakery(slug="test-bakery", owner=None):
    owner = owner or User.objects.create_user(username=f"{slug}-owner", password="pass12345", role=User.Role.OWNER)
    bakery = Bakery.objects.create(name=slug.replace("-", " ").title(), slug=slug, owner=owner)
    StaffMembership.objects.create(bakery=bakery, user=owner, role=StaffMembership.Role.OWNER)
    return bakery


class CatalogModelTests(APITestCase):
    def test_menu_item_uses_best_live_discount(self):
        bakery = create_bakery()
        category = Category.objects.create(bakery=bakery, name="Cakes", slug="cakes")
        percent = Discount.objects.create(
            bakery=bakery,
            name="Ten Percent",
            tag="10% Off",
            discount_type=Discount.DiscountType.PERCENT,
            value=Decimal("10.00"),
        )
        flat = Discount.objects.create(
            bakery=bakery,
            name="Flat Fifty",
            tag="Rs 50 Off",
            discount_type=Discount.DiscountType.FLAT,
            value=Decimal("50.00"),
        )
        item = MenuItem.objects.create(
            bakery=bakery,
            category=category,
            name="Chocolate Cake",
            slug="chocolate-cake",
            price=Decimal("400.00"),
        )
        item.discounts.set([percent, flat])

        self.assertEqual(item.current_discount_amount(), Decimal("50.00"))
        self.assertEqual(item.current_price(), Decimal("350.00"))


class MenuApiTests(APITestCase):
    def setUp(self):
        self.bakery = create_bakery()
        self.category = Category.objects.create(bakery=self.bakery, name="Snacks", slug="snacks")
        self.item = MenuItem.objects.create(
            bakery=self.bakery,
            category=self.category,
            name="Samosa",
            slug="samosa",
            price=Decimal("30.00"),
        )

    def test_public_menu_returns_bakery_items(self):
        response = self.client.get(reverse("menu"), {"bakery": self.bakery.slug})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["items"][0]["name"], "Samosa")
        self.assertEqual(response.data["categories"][0]["slug"], "snacks")

    def test_owner_can_create_menu_item_for_own_bakery(self):
        self.client.force_authenticate(self.bakery.owner)
        response = self.client.post(
            f"{reverse('menu-items-list')}?bakery={self.bakery.slug}",
            {
                "category": self.category.id,
                "name": "Tea",
                "slug": "tea",
                "price": "15.00",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(MenuItem.objects.filter(bakery=self.bakery, slug="tea").exists())

    def test_staff_cannot_manage_another_bakery_menu(self):
        other_bakery = create_bakery("other-bakery")
        other_category = Category.objects.create(bakery=other_bakery, name="Cakes", slug="cakes")
        self.client.force_authenticate(self.bakery.owner)

        response = self.client.post(
            f"{reverse('menu-items-list')}?bakery={other_bakery.slug}",
            {
                "category": other_category.id,
                "name": "Blocked",
                "slug": "blocked",
                "price": "99.00",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_platform_admin_can_list_all_menu_items_without_bakery_filter(self):
        admin = User.objects.create_superuser(username="platform", password="pass12345")
        self.client.force_authenticate(admin)

        response = self.client.get(reverse("menu-items-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)
