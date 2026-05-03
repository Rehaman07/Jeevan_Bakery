from django.contrib.auth import authenticate
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from bakeries.models import Bakery, Branch, StaffMembership

from .models import User


def tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    refresh["role"] = user.role
    refresh["username"] = user.username
    return {"refresh": str(refresh), "access": str(refresh.access_token)}


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "phone",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "active_bakery",
            "is_active",
            "date_joined",
        )
        read_only_fields = ("id", "is_active", "date_joined")


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=User.Role.choices, default=User.Role.CUSTOMER)
    bakery_name = serializers.CharField(required=False, allow_blank=True, max_length=160)
    bakery_slug = serializers.SlugField(required=False, allow_blank=True, max_length=180)

    class Meta:
        model = User
        fields = (
            "username",
            "password",
            "email",
            "phone",
            "first_name",
            "last_name",
            "role",
            "bakery_name",
            "bakery_slug",
        )

    def validate_role(self, role):
        request = self.context.get("request")
        publicly_allowed_roles = {User.Role.CUSTOMER, User.Role.OWNER}
        is_admin = request and request.user.is_authenticated and request.user.is_superuser
        if role not in publicly_allowed_roles and not is_admin:
            raise serializers.ValidationError("Only admins can register staff accounts directly.")
        return role

    def create(self, validated_data):
        bakery_name = validated_data.pop("bakery_name", "")
        bakery_slug = validated_data.pop("bakery_slug", "")
        password = validated_data.pop("password")
        role = validated_data.pop("role", User.Role.CUSTOMER)

        user = User(**validated_data, role=role)
        user.set_password(password)
        user.save()

        if role == User.Role.CUSTOMER:
            return user

        if role == User.Role.OWNER:
            if not bakery_name:
                bakery_name = f"{user.username}'s Bakery"
            if not bakery_slug:
                bakery_slug = Bakery.slug_from_name(bakery_name)
            bakery = Bakery.objects.create(name=bakery_name, slug=bakery_slug, owner=user)
            Branch.objects.create(bakery=bakery, name="Main Branch")
            StaffMembership.objects.create(user=user, bakery=bakery, role=StaffMembership.Role.OWNER)
            user.active_bakery = bakery
            user.save(update_fields=("active_bakery", "updated_at"))

        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs["username"], password=attrs["password"])
        if not user:
            raise serializers.ValidationError("Invalid username or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        return {"user": user, **tokens_for_user(user)}
