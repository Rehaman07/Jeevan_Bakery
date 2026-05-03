from rest_framework.permissions import BasePermission

from .models import User


class IsRole(BasePermission):
    allowed_roles = set()

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_superuser or request.user.role in self.allowed_roles)
        )


class IsCustomer(IsRole):
    allowed_roles = {User.Role.CUSTOMER}


class IsOwner(IsRole):
    allowed_roles = {User.Role.OWNER}


class IsManager(IsRole):
    allowed_roles = {User.Role.MANAGER}


class IsKitchen(IsRole):
    allowed_roles = {User.Role.KITCHEN}


class IsDelivery(IsRole):
    allowed_roles = {User.Role.DELIVERY}


class IsCashier(IsRole):
    allowed_roles = {User.Role.CASHIER}


class IsOwnerOrManager(IsRole):
    allowed_roles = {User.Role.OWNER, User.Role.MANAGER}


class IsBakeryStaff(IsRole):
    allowed_roles = {
        User.Role.OWNER,
        User.Role.MANAGER,
        User.Role.KITCHEN,
        User.Role.DELIVERY,
        User.Role.CASHIER,
    }
