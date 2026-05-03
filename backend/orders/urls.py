from django.urls import path

from .views import OrderAddItemView, OrderDetailView, OrderListCreateView, OrderStatusUpdateView, OrderTrackingView

urlpatterns = [
    path("orders", OrderListCreateView.as_view(), name="order-list-create"),
    path("orders/<int:pk>", OrderDetailView.as_view(), name="order-detail"),
    path("orders/<int:pk>/items", OrderAddItemView.as_view(), name="order-add-item"),
    path("orders/<int:pk>/tracking", OrderTrackingView.as_view(), name="order-tracking"),
    path("admin/orders/<int:pk>/status", OrderStatusUpdateView.as_view(), name="order-status-update"),
]
