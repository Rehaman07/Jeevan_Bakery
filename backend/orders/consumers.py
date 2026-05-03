import json
from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer

from bakeries.models import StaffMembership

from .models import Order
from .serializers import OrderSerializer


def order_tracking_group(order_id):
    return f"order_tracking_{order_id}"


class OrderTrackingConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.order_id = self.scope["url_route"]["kwargs"]["order_id"]
        self.group_name = order_tracking_group(self.order_id)

        allowed, payload = await self._authorize_and_snapshot()
        if not allowed:
            await self.close(code=4403)
            return

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        await self.send_json(
            {
                "type": "order.snapshot",
                "message": "Connected to live order tracking.",
                "order": payload,
            }
        )

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def order_status_changed(self, event):
        await self.send_json(event["payload"])

    async def send_json(self, payload):
        await self.send(text_data=json.dumps(payload, default=str))

    @database_sync_to_async
    def _authorize_and_snapshot(self):
        order = (
            Order.objects.select_related("bakery", "customer")
            .prefetch_related("items", "status_events")
            .filter(pk=self.order_id)
            .first()
        )
        if not order:
            return False, None

        user = self.scope.get("user")
        if user and user.is_authenticated:
            if user.is_platform_admin() or order.customer_id == user.id:
                return True, OrderSerializer(order).data
            if StaffMembership.objects.filter(user=user, bakery=order.bakery, is_active=True).exists():
                return True, OrderSerializer(order).data

        query = parse_qs(self.scope.get("query_string", b"").decode())
        supplied_phone = (query.get("phone") or [""])[0].strip()
        if supplied_phone and supplied_phone == order.customer_phone:
            return True, OrderSerializer(order).data

        return False, None
