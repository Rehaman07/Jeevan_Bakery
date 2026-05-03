import { useEffect, useMemo, useState } from 'react';
import { connectOrderSocket } from '../services/orderSocket';

const getInitialStatus = (order) => (
  order?.status || order?.order_status || order?.orderStatus || 'confirmed'
);

const useOrderTracking = (order) => {
  const orderId = order?.id;
  const [lastUpdate, setLastUpdate] = useState(null);
  const [socketState, setSocketState] = useState({
    orderId: null,
    connectionState: 'idle',
    error: '',
  });

  useEffect(() => {
    if (!orderId) {
      return undefined;
    }

    const connection = connectOrderSocket({
      order,
      onOpen: () => {
        setSocketState({ orderId, connectionState: 'connected', error: '' });
      },
      onStatusUpdate: (update) => {
        setLastUpdate({ ...update, orderId: update.orderId ?? orderId });
      },
      onClose: () => {
        setSocketState({ orderId, connectionState: 'closed', error: '' });
      },
      onError: (socketError) => {
        setSocketState({ orderId, connectionState: 'error', error: socketError.message });
      },
    });

    return () => {
      connection.close();
    };
  }, [order, orderId]);

  const currentLastUpdate = lastUpdate?.orderId === orderId ? lastUpdate : null;
  const connectionState = orderId && socketState.orderId === orderId
    ? socketState.connectionState
    : orderId ? 'connecting' : 'idle';
  const error = socketState.orderId === orderId ? socketState.error : '';
  const status = currentLastUpdate?.status || getInitialStatus(order);

  return useMemo(() => ({
    status,
    lastUpdate: currentLastUpdate,
    connectionState,
    error,
    isConnected: connectionState === 'connected',
  }), [connectionState, currentLastUpdate, error, status]);
};

export default useOrderTracking;
