import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, PackageCheck, RefreshCw, ShoppingBag, Truck, Wifi } from 'lucide-react';
import useMyOrders from '../hooks/useMyOrders';
import useOrderTracking from '../hooks/useOrderTracking';

const STATUS_STEPS = [
  { id: 'accepted', label: 'Accepted' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'ready', label: 'Ready' },
  { id: 'out_for_delivery', label: 'On the way' },
];

const STATUS_INDEX = {
  accepted: 0,
  confirmed: 0,
  preparing: 1,
  ready: 2,
  out_for_delivery: 3,
  'out-for-delivery': 3,
};

const formatStatus = (status) => {
  if (!status) return 'Accepted';
  return status
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatDate = (value) => {
  if (!value) return 'Just now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Just now';

  return date.toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getOrderItems = (order) => (
  order.items || order.order_items || order.lines || []
);

const getOrderTotal = (order) => (
  order.total || order.total_amount || order.grand_total || order.amount || 0
);

const getOrderNumber = (order) => (
  order.order_number || order.orderNumber || `Order #${order.id}`
);

const getItemName = (item) => (
  item?.name || item?.menu_item_name || item?.product_name || item?.menu_item?.name || 'Bakery item'
);

const getItemImage = (item) => (
  item?.image || item?.menu_item_image || item?.menu_item?.image || ''
);

const formatAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount) : 0;
};

const OrderSkeleton = () => (
  <div className="premium-panel rounded-3xl p-5">
    <div className="flex gap-4">
      <div className="h-20 w-20 rounded-2xl skeleton-shimmer" />
      <div className="flex-1 space-y-3">
        <div className="h-5 w-44 rounded-full skeleton-shimmer" />
        <div className="h-4 w-64 max-w-full rounded-full skeleton-shimmer" />
        <div className="h-3 w-full rounded-full skeleton-shimmer" />
      </div>
    </div>
  </div>
);

const OrderStatusRail = ({ status }) => {
  const activeIndex = STATUS_INDEX[status] ?? 0;

  return (
    <div className="mt-5 grid grid-cols-4 gap-2">
      {STATUS_STEPS.map((step, index) => {
        const isDone = index <= activeIndex;
        return (
          <div key={step.id} className="min-w-0">
            <div className={`h-1.5 rounded-full ${isDone ? 'bg-primary' : 'bg-primary/10'}`} />
            <p className={`mt-2 truncate text-[11px] font-semibold ${isDone ? 'text-primary-dark' : 'text-dark-light/45'}`}>
              {step.label}
            </p>
          </div>
        );
      })}
    </div>
  );
};

const OrderCard = ({ order, index }) => {
  const tracking = useOrderTracking(order);
  const status = (tracking.status || 'accepted').toLowerCase();
  const items = getOrderItems(order);
  const primaryItem = items[0];
  const hiddenItemCount = Math.max(items.length - 1, 0);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="premium-panel rounded-3xl p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex gap-3 sm:flex-1">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-cream">
            {getItemImage(primaryItem) ? (
              <img
                src={getItemImage(primaryItem)}
                alt={getItemName(primaryItem)}
                className="h-full w-full object-cover"
              />
            ) : (
              <ShoppingBag size={28} className="text-primary/45" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-xl font-bold text-dark">
                {getOrderNumber(order)}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <PackageCheck size={13} />
                {formatStatus(status)}
              </span>
            </div>
            <p className="mt-1 line-clamp-1 text-sm font-semibold text-dark-light">
              {getItemName(primaryItem)}
              {hiddenItemCount > 0 ? ` + ${hiddenItemCount} more` : ''}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-dark-light/60">
              <span className="inline-flex items-center gap-1">
                <Clock size={13} />
                {formatDate(order.created_at || order.createdAt || order.ordered_at)}
              </span>
              <span>Rs {formatAmount(getOrderTotal(order))}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-3 py-2 sm:w-52">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
              Tracking
            </p>
            <p className="text-xs text-dark-light/60">
              {tracking.isConnected ? 'Live updates on' : 'Waiting for updates'}
            </p>
          </div>
          <div className={`relative flex h-10 w-10 items-center justify-center rounded-xl ${
            tracking.isConnected ? 'bg-emerald-500/10 text-emerald-600' : 'bg-gold/15 text-primary'
          }`}
          >
            {tracking.isConnected && (
              <span className="live-status-dot absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500" />
            )}
            <Wifi size={18} />
          </div>
        </div>
      </div>

      <OrderStatusRail status={status} />

      <div className="mt-5 flex flex-col gap-3 border-t border-primary/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-dark-light/65">
          {tracking.lastUpdate?.message || 'Your accepted order will move through each stage here.'}
        </p>
        <Link
          to="/menu"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/15 bg-white px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary hover:text-white"
        >
          Order again
          <ArrowRight size={15} />
        </Link>
      </div>
    </motion.article>
  );
};

const MyOrders = () => {
  const { acceptedOrders, isLoading, error, retry } = useMyOrders();

  return (
    <main className="min-h-screen bg-cream pt-24 pb-16 md:pt-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="space-y-4">
            <OrderSkeleton />
            <OrderSkeleton />
            <OrderSkeleton />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-secondary/15 bg-white p-8 text-center shadow-xl shadow-primary/5">
            <h2 className="font-heading text-2xl font-bold text-dark">
              Orders unavailable
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-dark-light/60">
              {error}
            </p>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={retry}
              className="product-action-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
            >
              <RefreshCw size={16} className="text-white" />
              <span className="text-white">Retry</span>
            </motion.button>
          </div>
        ) : acceptedOrders.length > 0 ? (
          <div className="space-y-4">
            {acceptedOrders.map((order, index) => (
              <OrderCard key={order.id || order.order_number} order={order} index={index} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-primary/10 bg-white p-8 text-center shadow-xl shadow-primary/5">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Truck size={28} />
            </div>
            <h2 className="font-heading text-2xl font-bold text-dark">
              No accepted orders yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-dark-light/60">
              Once the bakery accepts your order, it will appear here with live tracking.
            </p>
            <Link
              to="/menu"
              className="product-action-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
            >
              <span className="text-white">Browse Menu</span>
              <ArrowRight size={16} className="text-white" />
            </Link>
          </div>
        )}
      </div>
    </main>
  );
};

export default MyOrders;
