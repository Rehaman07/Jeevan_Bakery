from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from bakeries.permissions import ORDER_EDIT_ROLES, ORDER_STATUS_ROLES, has_bakery_role

from .models import Order
from .serializers import OrderAddItemSerializer, OrderCreateSerializer, OrderSerializer
from .services import OrderServiceError, add_item_to_order, get_menu_item_for_order, update_order_status


class OrderAccessMixin:
    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.is_platform_admin():
            return Order.objects.all()
        if user.is_authenticated:
            staff_bakeries = user.staff_memberships.filter(is_active=True).values_list("bakery_id", flat=True)
            return Order.objects.filter(customer=user) | Order.objects.filter(bakery_id__in=staff_bakeries)
        return Order.objects.none()


class OrderListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.AllowAny]

    def get_serializer_class(self):
        return OrderCreateSerializer if self.request.method == "POST" else OrderSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.is_platform_admin():
            return Order.objects.all().prefetch_related("items", "status_events")
        if user.is_authenticated:
            staff_bakeries = user.staff_memberships.filter(is_active=True).values_list("bakery_id", flat=True)
            return (Order.objects.filter(customer=user) | Order.objects.filter(bakery_id__in=staff_bakeries)).prefetch_related("items", "status_events")
        return Order.objects.none()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailView(OrderAccessMixin, generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer


class OrderTrackingView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        order = get_object_or_404(Order.objects.prefetch_related("items", "status_events"), pk=pk)
        return Response(OrderSerializer(order).data)


class OrderAddItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        if order.customer_id != request.user.id and not has_bakery_role(
            request.user,
            order.bakery,
            ORDER_EDIT_ROLES,
        ):
            return Response({"detail": "You cannot edit this order."}, status=status.HTTP_403_FORBIDDEN)

        serializer = OrderAddItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            menu_item = get_menu_item_for_order(order.bakery, serializer.validated_data["menu_item"])
            add_item_to_order(order, menu_item, serializer.validated_data["quantity"])
        except OrderServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(OrderSerializer(order).data)


class OrderStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        if not has_bakery_role(request.user, order.bakery, ORDER_STATUS_ROLES):
            return Response({"detail": "You cannot update this order."}, status=status.HTTP_403_FORBIDDEN)
        new_status = request.data.get("status")
        try:
            update_order_status(order, new_status, request.data.get("note", ""), request.user)
        except OrderServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(OrderSerializer(order).data)
