from rest_framework import permissions

from .models import Bakery, StaffMembership


OWNER_MANAGER_ROLES = (StaffMembership.Role.OWNER, StaffMembership.Role.MANAGER)
MENU_WRITE_ROLES = (StaffMembership.Role.OWNER, StaffMembership.Role.MANAGER)
ORDER_EDIT_ROLES = (StaffMembership.Role.OWNER, StaffMembership.Role.MANAGER, StaffMembership.Role.CASHIER)
ORDER_STATUS_ROLES = (
    StaffMembership.Role.OWNER,
    StaffMembership.Role.MANAGER,
    StaffMembership.Role.KITCHEN,
    StaffMembership.Role.DELIVERY,
    StaffMembership.Role.CASHIER,
)


def is_platform_admin(user):
    return bool(user and user.is_authenticated and user.is_platform_admin())


def get_object_bakery(obj):
    if isinstance(obj, Bakery):
        return obj
    return getattr(obj, "bakery", None)


def has_bakery_role(user, bakery, allowed_roles=None):
    if not user or not user.is_authenticated or not bakery:
        return False
    if is_platform_admin(user):
        return True
    queryset = StaffMembership.objects.filter(user=user, bakery=bakery, is_active=True)
    if allowed_roles:
        queryset = queryset.filter(role__in=allowed_roles)
    return queryset.exists()


def bakery_ids_for_user(user, allowed_roles=None):
    if not user or not user.is_authenticated:
        return []
    if is_platform_admin(user):
        return None
    queryset = StaffMembership.objects.filter(user=user, is_active=True)
    if allowed_roles:
        queryset = queryset.filter(role__in=allowed_roles)
    return list(queryset.values_list("bakery_id", flat=True))


class IsPlatformAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return is_platform_admin(request.user)


class IsBakeryStaff(permissions.BasePermission):
    allowed_roles = None

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        return has_bakery_role(request.user, get_object_bakery(obj), self.allowed_roles)


class IsBakeryOwnerOrManager(IsBakeryStaff):
    allowed_roles = OWNER_MANAGER_ROLES


class BakeryScopedPermission(permissions.BasePermission):
    read_roles = None
    write_roles = OWNER_MANAGER_ROLES

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return has_bakery_role(request.user, get_object_bakery(obj), self.write_roles)


class PublicReadBakeryWritePermission(BakeryScopedPermission):
    pass


class MenuAdminPermission(BakeryScopedPermission):
    write_roles = MENU_WRITE_ROLES


class OrderAdminPermission(BakeryScopedPermission):
    write_roles = ORDER_STATUS_ROLES
