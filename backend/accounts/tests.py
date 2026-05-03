from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from bakeries.models import Bakery, Branch, StaffMembership

from .models import User


class AuthApiTests(APITestCase):
    def test_customer_can_register_login_and_read_me(self):
        response = self.client.post(
            reverse("register"),
            {
                "username": "customer",
                "password": "StrongPass123",
                "email": "customer@example.com",
                "phone": "9999999999",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)
        self.assertEqual(response.data["user"]["role"], User.Role.CUSTOMER)

        login = self.client.post(
            reverse("login"),
            {"username": "customer", "password": "StrongPass123"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        me = self.client.get(reverse("me"))
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data["username"], "customer")

    def test_owner_registration_creates_bakery_branch_and_membership(self):
        response = self.client.post(
            reverse("register"),
            {
                "username": "owner",
                "password": "StrongPass123",
                "role": User.Role.OWNER,
                "bakery_name": "Owner Bakery",
                "bakery_slug": "owner-bakery",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        bakery = Bakery.objects.get(slug="owner-bakery")
        self.assertEqual(bakery.owner.username, "owner")
        self.assertTrue(Branch.objects.filter(bakery=bakery, name="Main Branch").exists())
        self.assertTrue(
            StaffMembership.objects.filter(
                bakery=bakery,
                user__username="owner",
                role=StaffMembership.Role.OWNER,
            ).exists()
        )

    def test_public_cannot_register_staff_roles_directly(self):
        response = self.client.post(
            reverse("register"),
            {
                "username": "manager",
                "password": "StrongPass123",
                "role": User.Role.MANAGER,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
