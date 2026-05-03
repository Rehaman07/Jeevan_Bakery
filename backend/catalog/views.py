from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from bakeries.models import Bakery
from bakeries.permissions import MENU_WRITE_ROLES, bakery_ids_for_user, has_bakery_role

from .models import Category, Discount, MenuItem
from .permissions import PublicReadStaffWritePermission, STAFF_WRITE_ROLES
from .serializers import BakeryMenuSerializer, CategorySerializer, DiscountSerializer, MenuItemSerializer


class BakeryFilterMixin:
    bakery_query_params = ("bakery", "bakery_id", "bakery_slug")

    def get_requested_bakery(self):
        value = next((self.request.query_params.get(param) for param in self.bakery_query_params if self.request.query_params.get(param)), None)
        if value:
            lookup = Q(slug=value)
            if str(value).isdigit():
                lookup |= Q(id=value)
            return get_object_or_404(Bakery, lookup, is_active=True)

        user = self.request.user
        if user.is_authenticated:
            if getattr(user, "active_bakery_id", None):
                return user.active_bakery
            membership = user.staff_memberships.filter(is_active=True).select_related("bakery").order_by("id").first()
            if membership:
                return membership.bakery

        return None

    def require_bakery(self):
        bakery = self.get_requested_bakery()
        if not bakery:
            return None, Response(
                {"detail": "Provide a bakery filter using ?bakery=<id-or-slug>."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return bakery, None

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["bakery"] = self.get_requested_bakery()
        return context


class BakeryMenuView(BakeryFilterMixin, APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        bakery, error = self.require_bakery()
        if error:
            return error

        categories = bakery.categories.filter(is_active=True)
        discounts = bakery.discounts.filter(is_active=True)
        items = (
            bakery.menu_items.filter(is_active=True, is_available=True)
            .select_related("category", "bakery")
            .prefetch_related("discounts")
        )
        serializer = BakeryMenuSerializer(
            {"categories": categories, "items": items, "discounts": discounts},
            context={"request": request, "bakery": bakery},
        )
        return Response(serializer.data)


class BakeryScopedViewSet(BakeryFilterMixin, viewsets.ModelViewSet):
    permission_classes = [PublicReadStaffWritePermission]
    model = None

    def list(self, request, *args, **kwargs):
        if request.user.is_authenticated and request.user.is_platform_admin() and not self.get_requested_bakery():
            return super().list(request, *args, **kwargs)
        bakery, error = self.require_bakery()
        if error:
            return error
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        bakery = self.get_requested_bakery()
        if not bakery:
            if self.request.user.is_authenticated and self.request.user.is_platform_admin():
                return self.model.objects.all()
            bakery_ids = bakery_ids_for_user(self.request.user, MENU_WRITE_ROLES)
            if bakery_ids is None:
                return self.model.objects.all()
            return self.model.objects.filter(bakery_id__in=bakery_ids)

        queryset = self.model.objects.filter(bakery=bakery)
        if self.request.method in permissions.SAFE_METHODS:
            queryset = queryset.filter(is_active=True)
        return queryset

    def perform_create(self, serializer):
        bakery, error = self.require_bakery()
        if error:
            self.permission_denied(self.request, "Provide a bakery filter using ?bakery=<id-or-slug>.")
        if not has_bakery_role(self.request.user, bakery, MENU_WRITE_ROLES):
            self.permission_denied(self.request, "You cannot manage this bakery menu.")
        serializer.save(bakery=bakery)

    def perform_update(self, serializer):
        if not has_bakery_role(self.request.user, serializer.instance.bakery, MENU_WRITE_ROLES):
            self.permission_denied(self.request, "You cannot manage this bakery menu.")
        serializer.save()

    def perform_destroy(self, instance):
        if not has_bakery_role(self.request.user, instance.bakery, MENU_WRITE_ROLES):
            self.permission_denied(self.request, "You cannot manage this bakery menu.")
        instance.delete()


class CategoryViewSet(BakeryScopedViewSet):
    serializer_class = CategorySerializer
    model = Category

    def get_queryset(self):
        return super().get_queryset().order_by("sort_order", "name")


class MenuItemViewSet(BakeryScopedViewSet):
    serializer_class = MenuItemSerializer
    model = MenuItem

    def get_queryset(self):
        queryset = super().get_queryset().select_related("category", "bakery").prefetch_related("discounts")
        if self.request.method in permissions.SAFE_METHODS:
            queryset = queryset.filter(is_available=True)

        category = self.request.query_params.get("category")
        if category:
            queryset = queryset.filter(Q(category_id=category) | Q(category__slug=category))

        return queryset


class DiscountViewSet(BakeryScopedViewSet):
    serializer_class = DiscountSerializer
    model = Discount

    def get_queryset(self):
        return super().get_queryset().order_by("name")
