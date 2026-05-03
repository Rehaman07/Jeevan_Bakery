from rest_framework import serializers

from .models import Bakery, Branch, StaffMembership


class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = (
            "id",
            "bakery",
            "name",
            "address_line1",
            "address_line2",
            "city",
            "state",
            "postal_code",
            "phone",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("bakery", "created_at", "updated_at")


class BakerySerializer(serializers.ModelSerializer):
    branches = BranchSerializer(many=True, read_only=True)

    class Meta:
        model = Bakery
        fields = ("id", "name", "slug", "logo", "phone", "email", "status", "is_active", "branches", "created_at", "updated_at")
        read_only_fields = ("created_at", "updated_at")


class StaffMembershipSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = StaffMembership
        fields = ("id", "user", "username", "bakery", "role", "is_active", "created_at", "updated_at")
        read_only_fields = ("bakery", "created_at", "updated_at")
