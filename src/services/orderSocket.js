import { getAccessToken, getApiOrigin } from '../api/client';

const getDefaultWsBaseUrl = () => {
  const apiOrigin = getApiOrigin();
  const wsProtocol = apiOrigin.startsWith('https') ? 'wss' : 'ws';
  return apiOrigin.replace(/^https?/, wsProtocol).replace(/\/$/, '');
};

const normalizeOrderStatusMessage = (message) => {
  const payload = message?.data && typeof message.data === 'object' ? message.data : message;

  return {
    orderId: payload.order_id ?? payload.orderId ?? payload.id ?? null,
    orderNumber: payload.order_number ?? payload.orderNumber ?? '',
    status: payload.status ?? payload.order_status ?? payload.orderStatus ?? '',
    message: payload.message ?? payload.detail ?? '',
    updatedAt: payload.updated_at ?? payload.updatedAt ?? new Date().toISOString(),
    raw: message,
  };
};

const buildOrderSocketUrl = (order) => {
  const configuredBaseUrl = import.meta.env.VITE_WS_BASE_URL?.replace(/\/$/, '');
  const baseUrl = configuredBaseUrl || getDefaultWsBaseUrl();
  const token = getAccessToken();
  const url = new URL(`${baseUrl}/ws/orders/${order.id}/tracking/`);

  if (token) {
    url.searchParams.set('token', token);
  } else if (order.customer_phone) {
    url.searchParams.set('phone', order.customer_phone);
  }

  return url.toString();
};

export const connectOrderSocket = ({
  order,
  onStatusUpdate,
  onOpen,
  onClose,
  onError,
}) => {
  if (!order?.id) {
    throw new Error('Order is required for live tracking.');
  }

  const socket = new WebSocket(buildOrderSocketUrl(order));

  socket.addEventListener('open', () => {
    onOpen?.();
  });

  socket.addEventListener('message', (event) => {
    try {
      const message = JSON.parse(event.data);
      onStatusUpdate?.(normalizeOrderStatusMessage(message));
    } catch {
      onError?.(new Error('Received an unreadable order status update.'));
    }
  });

  socket.addEventListener('close', (event) => {
    onClose?.(event);
  });

  socket.addEventListener('error', () => {
    onError?.(new Error('Unable to connect to live order tracking.'));
  });

  return {
    close: () => socket.close(),
    socket,
  };
};
