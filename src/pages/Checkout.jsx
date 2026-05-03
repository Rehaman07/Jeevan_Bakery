import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Check, Loader2, PartyPopper, MessageCircle, ShieldCheck, Sparkles, Wifi } from 'lucide-react';
import useCartStore from '../store/cartStore';
import useWhatsApp from '../hooks/useWhatsApp';
import useOrders from '../hooks/useOrders';
import useOrderTracking from '../hooks/useOrderTracking';
import { useToast } from '../context/toast';
import CheckoutForm from '../components/checkout/CheckoutForm';
import DeliveryToggle from '../components/checkout/DeliveryToggle';
import PaymentMethod from '../components/checkout/PaymentMethod';
import OrderSummary from '../components/checkout/OrderSummary';
import { useAuth } from '../context/AuthContext';

const formatOrderStatus = (status) => {
  if (!status) return 'Confirmed';

  return status
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getTrackingLabel = (connectionState) => {
  if (connectionState === 'connected') return 'Live tracking connected';
  if (connectionState === 'connecting') return 'Connecting live tracking...';
  if (connectionState === 'error') return 'Live tracking unavailable';
  if (connectionState === 'closed') return 'Live tracking disconnected';
  return 'Live tracking pending';
};

const getUserDisplayName = (user) => {
  if (!user) return '';
  return user.full_name || [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || '';
};

const Checkout = () => {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const validateBeforeCheckout = useCartStore((state) => state.validateBeforeCheckout);
  const validationError = useCartStore((state) => state.validationError);
  const priceChanges = useCartStore((state) => state.priceChanges);
  const unavailableItems = useCartStore((state) => state.unavailableItems);
  const { sendToWhatsApp } = useWhatsApp();
  const { user } = useAuth();
  const { showError, showInfo, showSuccess } = useToast();

  const [formData, setFormData] = useState({
    name: getUserDisplayName(user),
    phone: user?.phone || '',
    email: user?.email || '',
    address: '',
  });
  const [deliveryType, setDeliveryType] = useState('delivery');
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const {
    orderPlaced,
    placedOrder,
    verifiedPayment,
    orderError,
    isSubmitting,
    submitLabel,
    placeOrder,
  } = useOrders({
    formData,
    deliveryType,
    paymentMethod,
    cartItems: items,
    validateBeforeCheckout,
    clearCart,
    notifyInfo: showInfo,
    notifyError: showError,
    notifySuccess: showSuccess,
  });
  const orderTracking = useOrderTracking(orderPlaced ? placedOrder : null);
  const canPlaceOrder = Boolean(formData.name && formData.phone && (deliveryType !== 'delivery' || formData.address));

  // Redirect if cart empty and order not placed
  if (items.length === 0 && !orderPlaced) {
    return (
      <main className="min-h-screen bg-cream pt-24 md:pt-28 pb-16">
        <div className="max-w-lg mx-auto px-4 text-center py-16">
          <p className="text-5xl mb-4" aria-hidden="true">Cart</p>
          <h2 className="font-heading text-2xl font-bold text-dark mb-2">
            Your cart is empty
          </h2>
          <p className="text-sm text-dark-light/60 mb-6">
            Add some items before checking out
          </p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/menu')}
            className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-dark transition-colors"
          >
            Browse Menu
          </motion.button>
        </div>
      </main>
    );
  }

  const handleWhatsAppOrder = () => {
    if (!formData.name || !formData.phone) {
      showInfo('Please fill in your name and phone number before sending the order.', 'Missing details');
      return;
    }
    sendToWhatsApp({ ...formData, deliveryType });
  };

  // Success Screen
  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-cream pt-24 md:pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto max-w-lg px-4 py-16 text-center"
        >
          <div className="relative mx-auto mb-7 h-28 w-28">
            <motion.div
              initial={{ opacity: 0, scale: 0.65 }}
              animate={{ opacity: [0.45, 0], scale: [0.8, 1.35] }}
              transition={{ delay: 0.15, duration: 1.1, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full bg-emerald-500/30"
            />
            <motion.div
              initial={{ scale: 0, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 210, damping: 16 }}
              className="absolute inset-2 flex items-center justify-center rounded-full bg-emerald-500 shadow-xl shadow-emerald-500/30"
            >
              <Check size={42} className="text-white" />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <PartyPopper size={24} className="text-gold" />
              <h2 className="font-heading text-3xl font-bold text-dark">
                Order Placed!
              </h2>
              <PartyPopper size={24} className="text-gold" />
            </div>
            <p className="text-dark-light/70 mb-8 max-w-sm mx-auto">
              {placedOrder?.order_number
                ? `Order ${placedOrder.order_number} is confirmed. `
                : ''}
              {verifiedPayment ? 'Payment has been verified securely. ' : ''}
              Thank you for your order! We'll start preparing it right away.
              You'll receive a confirmation shortly.
            </p>

            <div className="mb-8 rounded-3xl border border-primary/10 bg-white px-5 py-4 text-left shadow-xl shadow-primary/5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                    Order Status
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-dark">
                    {formatOrderStatus(orderTracking.status)}
                  </p>
                </div>
                <div className={`relative flex h-11 w-11 items-center justify-center rounded-xl ${
                  orderTracking.isConnected ? 'bg-emerald-500/10 text-emerald-600' : 'bg-gold/15 text-primary'
                }`}
                >
                  {orderTracking.isConnected && (
                    <span className="live-status-dot absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-500" />
                  )}
                  <Wifi size={20} />
                </div>
              </div>
              <p className="mt-3 text-sm text-dark-light/60">
                {orderTracking.error || orderTracking.lastUpdate?.message || getTrackingLabel(orderTracking.connectionState)}
              </p>
              {orderTracking.lastUpdate?.updatedAt && (
                <p className="mt-2 text-xs text-dark-light/45">
                  Updated {new Date(orderTracking.lastUpdate.updatedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/menu')}
                className="product-action-button w-full px-6 py-3.5 rounded-2xl font-bold transition-shadow hover:shadow-xl"
              >
                <span className="text-white">Order More</span>
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/')}
                className="w-full bg-white px-6 py-3 rounded-2xl font-bold text-dark hover:bg-cream-dark transition-colors border border-primary/20 shadow-sm"
              >
                Back to Home
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </main>
    );
  }

  return (
      <main className="min-h-screen bg-cream pt-24 pb-28 md:pt-28 lg:pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-sm font-medium text-dark-light/65 transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} />
          Back
        </motion.button>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="premium-panel mb-8 rounded-3xl p-5 md:p-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                <Sparkles size={14} />
                Guided checkout
              </p>
              <h1 className="font-heading text-4xl font-bold leading-tight text-dark md:text-5xl">
                Complete your order
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-dark-light/65">
                We validate your cart against the live menu before payment, then confirm instantly.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-2 rounded-3xl bg-white p-2 shadow-lg shadow-primary/5 border border-primary/10">
                {['Order type', 'Details', 'Payment'].map((step, index) => (
                  <div key={step} className="flex items-center gap-2 rounded-2xl px-2 py-2">
                    <span className="checkout-step-dot flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="hidden text-xs font-semibold text-dark-light sm:inline">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-cream/80 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-dark-light/45">
                Items
              </p>
              <p className="mt-1 text-2xl font-bold text-dark">{items.length}</p>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
          {/* Left: Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6 lg:col-span-3"
          >
            <DeliveryToggle
              deliveryType={deliveryType}
              onChange={setDeliveryType}
            />

            <CheckoutForm
              formData={formData}
              onChange={setFormData}
              deliveryType={deliveryType}
            />

            <PaymentMethod
              paymentMethod={paymentMethod}
              onChange={setPaymentMethod}
            />
          </motion.div>

          {/* Right: Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4 lg:sticky lg:top-28 lg:col-span-2 lg:self-start"
          >
            <OrderSummary />

            <AnimatePresence>
              {orderError && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  className="rounded-2xl border border-secondary/20 bg-secondary/10 px-4 py-3 text-sm font-medium text-secondary"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle size={17} className="mt-0.5 flex-shrink-0" />
                    <span>{orderError}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {validationError && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  className="rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-dark-light"
                >
                  <p className="font-semibold text-dark">{validationError}</p>
                  {priceChanges.length > 0 && (
                    <p className="mt-1">
                      Updated: {priceChanges.map((item) => item.name).join(', ')}
                    </p>
                  )}
                  {unavailableItems.length > 0 && (
                    <p className="mt-1">
                      Unavailable: {unavailableItems.join(', ')}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="sticky bottom-3 z-20 space-y-2 rounded-3xl border border-primary/10 bg-white/90 p-3 shadow-2xl shadow-dark/10 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={placeOrder}
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E4553F] to-[#B93628] py-4 text-base font-bold text-white shadow-lg shadow-[#E4553F]/30 transition-shadow hover:shadow-xl hover:shadow-[#E4553F]/40 disabled:cursor-not-allowed disabled:opacity-70"
                id="place-order-btn"
              >
                {isSubmitting ? (
                  <Loader2 size={18} strokeWidth={2.6} className="animate-spin text-white" />
                ) : canPlaceOrder ? (
                  <Check size={18} strokeWidth={2.6} className="text-white" />
                ) : (
                  <ShieldCheck size={18} strokeWidth={2.6} className="text-white" />
                )}
                <span className="text-white">{submitLabel}</span>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleWhatsAppOrder}
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#047857] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#047857]/25 transition-colors hover:bg-[#065F46] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <MessageCircle size={17} strokeWidth={2.5} className="text-white" />
                <span className="text-white">Order via WhatsApp</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
