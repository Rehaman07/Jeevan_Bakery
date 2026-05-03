from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from bakeries.models import Bakery, StaffMembership
from catalog.models import Category, Discount, MenuItem

from .models import Notification, Order, OrderItem
from .services import update_order_status


User = get_user_model()


def create_order_fixture(slug="orders-bakery"):
    owner = User.objects.create_user(username=f"{slug}-owner", password="pass12345", role=User.Role.OWNER)
    bakery = Bakery.objects.create(name=slug, slug=slug, owner=owner)
    StaffMembership.objects.create(bakery=bakery, user=owner, role=StaffMembership.Role.OWNER)
    category = Category.objects.create(bakery=bakery, name="Cakes", slug="cakes")
    discount = Discount.objects.create(
        bakery=bakery,
        name="Ten Percent",
        discount_type=Discount.DiscountType.PERCENT,
        value=Decimal("10.00"),
    )
    item = MenuItem.objects.create(
        bakery=bakery,
        category=category,
        name="Cake",
        slug="cake",
        price=Decimal("500.00"),
    )
    item.discounts.add(discount)
    return bakery, owner, item


class OrderModelTests(APITestCase):
    def test_order_item_stores_immutable_price_snapshot(self):
        bakery, _, item = create_order_fixture()
        order = Order.objects.create(
            bakery=bakery,
            status=Order.Status.PLACED,
            customer_name="Asha",
            customer_phone="9000000000",
        )
        OrderItem.from_menu_item(order, item, 2)
        order.recalculate_totals()

        item.name = "Changed Cake"
        item.price = Decimal("900.00")
        item.save()
        order_item = order.items.get()

        self.assertEqual(order_item.menu_item_name, "Cake")
        self.assertEqual(order_item.unit_price, Decimal("500.00"))
        self.assertEqual(order_item.discount_amount, Decimal("50.00"))
        self.assertEqual(order.grand_total, Decimal("900.00"))


class OrderApiTests(APITestCase):
    def test_public_can_place_cod_order_with_server_calculated_total(self):
        bakery, _, item = create_order_fixture()

        response = self.client.post(
            reverse("order-list-create"),
            {
                "bakery_slug": bakery.slug,
                "delivery_type": Order.DeliveryType.PICKUP,
                "payment_method": "cod",
                "customer_name": "Asha",
                "customer_phone": "9000000000",
                "items": [{"menu_item": item.id, "quantity": 2}],
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["status"], Order.Status.PLACED)
        self.assertEqual(Decimal(response.data["grand_total"]), Decimal("900.00"))

    def test_staff_cannot_update_another_bakery_order_status(self):
        bakery, _, item = create_order_fixture()
        other_bakery, other_owner, _ = create_order_fixture("other-orders-bakery")
        order = Order.objects.create(
            bakery=bakery,
            status=Order.Status.PLACED,
            customer_name="Asha",
            customer_phone="9000000000",
        )
        OrderItem.from_menu_item(order, item, 1)
        order.recalculate_totals()

        self.client.force_authenticate(other_owner)
        response = self.client.post(
            reverse("order-status-update", kwargs={"pk": order.id}),
            {"status": Order.Status.ACCEPTED},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(other_bakery.orders.count(), 0)

    def test_order_status_update_creates_notification(self):
        bakery, owner, _ = create_order_fixture()
        customer = User.objects.create_user(username="customer", password="pass12345")
        order = Order.objects.create(
            bakery=bakery,
            customer=customer,
            status=Order.Status.PLACED,
            customer_name="Asha",
            customer_phone="9000000000",
        )

        update_order_status(order, Order.Status.ACCEPTED, "Accepted by bakery.", owner)

        self.assertTrue(Notification.objects.filter(order=order, recipient=customer).exists())
