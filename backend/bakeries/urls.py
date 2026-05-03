from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BakeryAdminViewSet, BakeryDetailView, BakeryListView, BranchAdminViewSet, StaffMembershipAdminViewSet

router = DefaultRouter(trailing_slash=False)
router.register("admin/bakeries", BakeryAdminViewSet, basename="admin-bakeries")
router.register("admin/branches", BranchAdminViewSet, basename="admin-branches")
router.register("admin/staff", StaffMembershipAdminViewSet, basename="admin-staff")

urlpatterns = [
    path("bakeries", BakeryListView.as_view(), name="bakery-list"),
    path("bakeries/<slug:slug>", BakeryDetailView.as_view(), name="bakery-detail"),
    path("", include(router.urls)),
]
