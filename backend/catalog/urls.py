from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BakeryMenuView, CategoryViewSet, DiscountViewSet, MenuItemViewSet

router = DefaultRouter(trailing_slash=False)
router.register("categories", CategoryViewSet, basename="categories")
router.register("menu-items", MenuItemViewSet, basename="menu-items")
router.register("discounts", DiscountViewSet, basename="discounts")

urlpatterns = [
    path("menu", BakeryMenuView.as_view(), name="menu"),
    path("", include(router.urls)),
]
