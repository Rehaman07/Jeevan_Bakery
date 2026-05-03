import { useCallback, useEffect, useMemo, useState } from 'react';
import { getFriendlyErrorMessage } from '../api/client';
import { fetchMyOrders } from '../api/orders';

const ACCEPTED_STATUSES = new Set([
  'accepted',
  'confirmed',
  'preparing',
  'ready',
  'out_for_delivery',
  'out-for-delivery',
]);

const getOrderStatus = (order) => (
  order?.status || order?.order_status || order?.orderStatus || ''
).toLowerCase();

const isAcceptedOrder = (order) => ACCEPTED_STATUSES.has(getOrderStatus(order));

const useMyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);

  const retry = useCallback(() => {
    setRefreshIndex((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadOrders = async () => {
      setIsLoading(true);
      setError('');

      try {
        const apiOrders = await fetchMyOrders({ signal: controller.signal });
        setOrders(apiOrders);
      } catch (ordersError) {
        if (ordersError.name !== 'AbortError') {
          setOrders([]);
          setError(getFriendlyErrorMessage(ordersError, 'Unable to load your orders right now.'));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      controller.abort();
    };
  }, [refreshIndex]);

  const acceptedOrders = useMemo(() => orders.filter(isAcceptedOrder), [orders]);

  return {
    acceptedOrders,
    allOrders: orders,
    isLoading,
    error,
    retry,
  };
};

export default useMyOrders;
