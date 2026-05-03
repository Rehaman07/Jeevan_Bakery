from rest_framework import permissions, viewsets
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.response import Response

from .models import Bakery, Branch, StaffMembership
from .permissions import OWNER_MANAGER_ROLES, bakery_ids_for_user, has_bakery_role
from .serializers import BakerySerializer, BranchSerializer, StaffMembershipSerializer


class BakeryListView(ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = BakerySerializer
    queryset = Bakery.objects.filter(is_active=True).prefetch_related("branches")


class BakeryDetailView(RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = BakerySerializer
    lookup_field = "slug"
    queryset = Bakery.objects.filter(is_active=True).prefetch_related("branches")


class SaaSAdminScopedViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    bakery_roles = OWNER_MANAGER_ROLES
    model = None

    def get_user_bakery_ids(self):
        return bakery_ids_for_user(self.request.user, self.bakery_roles)

    def get_queryset(self):
        queryset = self.model.objects.all()
        bakery_ids = self.get_user_bakery_ids()
        if bakery_ids is None:
            return queryset
        if hasattr(self.model, "bakery"):
            return queryset.filter(bakery_id__in=bakery_ids)
        return queryset.filter(id__in=bakery_ids)

    def get_target_bakery(self):
        bakery_id = self.request.data.get("bakery") or self.request.query_params.get("bakery")
        if not bakery_id and getattr(self.request.user, "active_bakery_id", None):
            bakery_id = self.request.user.active_bakery_id
        if not bakery_id:
            membership = self.request.user.staff_memberships.filter(is_active=True).first()
            bakery_id = membership.bakery_id if membership else None
        return Bakery.objects.filter(id=bakery_id).first()

    def assert_can_manage_bakery(self, bakery):
        if not has_bakery_role(self.request.user, bakery, self.bakery_roles):
            self.permission_denied(self.request, "You cannot manage this bakery.")

    def perform_create(self, serializer):
        bakery = self.get_target_bakery()
        self.assert_can_manage_bakery(bakery)
        serializer.save(bakery=bakery)

    def perform_update(self, serializer):
        bakery = getattr(serializer.instance, "bakery", serializer.instance)
        self.assert_can_manage_bakery(bakery)
        serializer.save()

    def perform_destroy(self, instance):
        bakery = getattr(instance, "bakery", instance)
        self.assert_can_manage_bakery(bakery)
        instance.delete()


class BakeryAdminViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BakerySerializer

    def get_queryset(self):
        if self.request.user.is_platform_admin():
            return Bakery.objects.all().prefetch_related("branches")
        bakery_ids = bakery_ids_for_user(self.request.user, OWNER_MANAGER_ROLES)
        return Bakery.objects.filter(id__in=bakery_ids).prefetch_related("branches")

    def perform_create(self, serializer):
        if not self.request.user.is_platform_admin():
            self.permission_denied(self.request, "Only platform admins can create bakeries here.")
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        if not has_bakery_role(self.request.user, serializer.instance, OWNER_MANAGER_ROLES):
            self.permission_denied(self.request, "You cannot manage this bakery.")
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        bakery = self.get_object()
        if not request.user.is_platform_admin():
            return Response({"detail": "Only platform admins can delete bakeries."}, status=403)
        bakery.delete()
        return Response(status=204)


class BranchAdminViewSet(SaaSAdminScopedViewSet):
    serializer_class = BranchSerializer
    model = Branch


class StaffMembershipAdminViewSet(SaaSAdminScopedViewSet):
    serializer_class = StaffMembershipSerializer
    model = StaffMembership
