from rest_framework import permissions

from bakeries.permissions import MENU_WRITE_ROLES, has_bakery_role


STAFF_WRITE_ROLES = MENU_WRITE_ROLES


class PublicReadStaffWritePermission(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return has_bakery_role(request.user, obj.bakery, STAFF_WRITE_ROLES)
