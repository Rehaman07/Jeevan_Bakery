import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, ArrowRight, Trash2, MessageCircle, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useCartStore from '../../store/cartStore';
import useWhatsApp from '../../hooks/useWhatsApp';
import { useToast } from '../../context/toast';
import CartItem from './CartItem';
import SkeletonCard from '../ui/SkeletonCard';

const CartDrawer = () => {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const navigate = useNavigate();
  const isCartOpen = useCartStore((state) => state.isCartOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const validateBeforeCheckout = useCartStore((state) => state.validateBeforeCheckout);
  const validationStatus = useCartStore((state) => state.validationStatus);
  const validationError = useCartStore((state) => state.validationError);
  const priceChanges = useCartStore((state) => state.priceChanges);
  const unavailableItems = useCartStore((state) => state.unavailableItems);
  const { sendToWhatsApp } = useWhatsApp();
  const { showError, showInfo } = useToast();
  const lastValidatedFingerprintRef = useRef('');

  const totalPrice = getTotalPrice();
  const totalItems = getTotalItems();
  const deliveryFee = totalPrice >= 500 ? 0 : 40;
  const finalTotal = totalPrice + deliveryFee;
  const freeDeliveryProgress = Math.min((totalPrice / 500) * 100, 100);
  const isValidating = validationStatus === 'validating' || isCheckingOut;
  const cartHasWarnings = validationStatus === 'invalid' || priceChanges.length > 0 || unavailableItems.length > 0;
  const cartFingerprint = useMemo(
    () => items.map((item) => `${item.menuItemId}:${item.quantity}:${item.finalPrice}`).join('|'),
    [items],
  );

  useEffect(() => {
    if (!isCartOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isCartOpen]);

  useEffect(() => {
    if (
      !isCartOpen ||
      items.length === 0 ||
      validationStatus === 'validating' ||
      lastValidatedFingerprintRef.current === cartFingerprint
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      lastValidatedFingerprintRef.current = cartFingerprint;
      validateBeforeCheckout().catch(() => {
        lastValidatedFingerprintRef.current = '';
      });
    }, 650);

    return () => {
      window.clearTimeout(timer);
    };
  }, [cartFingerprint, isCartOpen, items.length, validateBeforeCheckout, validationStatus]);

  const handleCheckout = async () => {
    setIsCheckingOut(true);

    try {
      const validation = await validateBeforeCheckout();
      if (!validation.isValid) {
        showInfo('We refreshed your cart with current menu availability. Please review it before checkout.', 'Cart updated');
        return;
      }

      closeCart();
      navigate('/checkout');
    } catch (error) {
      showError(error.message || 'Unable to validate your cart right now.', 'Cart check failed');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleWhatsAppOrder = () => {
    sendToWhatsApp();
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="fixed top-0 right-0 z-50 flex h-full w-full flex-col bg-white shadow-2xl sm:w-[420px]"
          >
            {/* Header */}
            <div className="premium-panel rounded-none border-x-0 border-t-0 px-5 py-4">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShoppingBag size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-xl font-bold text-dark">
                      Your Cart
                    </h2>
                    {totalItems > 0 && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                        {totalItems}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-dark-light/55">
                    {items.length > 0 ? 'Live checked before checkout' : 'Ready when cravings arrive'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {items.length > 0 && (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={clearCart}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-dark-light/45 transition-colors hover:bg-secondary/10 hover:text-secondary"
                      aria-label="Clear cart"
                      title="Clear all items"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  )}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={closeCart}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-dark-light/65 transition-colors hover:bg-cream"
                    aria-label="Close cart"
                  >
                    <X size={18} />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-cream/45 to-white px-4 py-4">
              <AnimatePresence>
                {isValidating && items.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="rounded-2xl border border-primary/15 bg-white px-4 py-3 shadow-sm shadow-primary/5"
                  >
                    <div className="flex items-center gap-3">
                      <Loader2 size={17} className="animate-spin text-primary" />
                      <div>
                        <p className="text-sm font-bold text-dark">Checking live menu</p>
                        <p className="text-xs text-dark-light/55">Prices and availability refresh automatically.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {isValidating ? (
                <>
                  <SkeletonCard variant="cart" />
                  <SkeletonCard variant="cart" />
                </>
              ) : null}

              <AnimatePresence>
                {items.length > 0 && !isValidating && !cartHasWarnings && validationStatus === 'valid' && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="flex items-center gap-2 rounded-2xl border border-emerald-500/15 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700"
                  >
                    <ShieldCheck size={17} />
                    Cart is fresh and ready.
                  </motion.div>
                )}

                {items.length > 0 && cartHasWarnings && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-dark-light"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle size={17} className="mt-0.5 flex-shrink-0 text-primary" />
                      <div>
                        <p className="font-bold text-dark">{validationError || 'Cart needs review'}</p>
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
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="popLayout">
                {isValidating ? null : items.length > 0 ? (
                  items.map((item) => (
                    <CartItem key={item.id} item={item} />
                  ))
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center h-full text-center py-16"
                  >
                    <div className="w-24 h-24 bg-cream rounded-full flex items-center justify-center mb-4">
                      <ShoppingBag size={36} className="text-primary/35" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-dark mb-1">
                      Your cart is empty
                    </h3>
                    <p className="text-sm text-dark-light/55 mb-6 max-w-[200px]">
                      Add some delicious items from our menu
                    </p>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        closeCart();
                        navigate('/menu');
                      }}
                      className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
                    >
                      Browse Menu
                      <ArrowRight size={14} />
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer — Price Summary */}
            {items.length > 0 && (
              <div className="space-y-4 border-t border-primary/10 bg-white px-5 py-4 shadow-[0_-16px_40px_rgba(43,24,18,0.06)]">
                {/* Price Breakdown */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-dark-light/65">
                    <span>Subtotal</span>
                    <span>Rs {Math.round(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-dark-light/65">
                    <span>Delivery Fee</span>
                    <span className={deliveryFee === 0 ? 'text-emerald-500 font-semibold' : ''}>
                      {deliveryFee === 0 ? 'FREE' : `Rs ${deliveryFee}`}
                    </span>
                  </div>
                  {deliveryFee > 0 && (
                    <div className="space-y-1.5">
                      <div className="h-1.5 overflow-hidden rounded-full bg-cream-dark/70">
                        <motion.div
                          initial={false}
                          animate={{ width: `${freeDeliveryProgress}%` }}
                          className="h-full rounded-full bg-emerald-500"
                        />
                      </div>
                      <p className="text-[11px] font-medium text-emerald-600">
                        Add Rs {Math.round(500 - totalPrice)} more for free delivery
                      </p>
                    </div>
                  )}
                  <div className="flex justify-between text-dark font-bold text-base pt-2 border-t border-primary/15">
                    <span>Total</span>
                    <span>Rs {Math.round(finalTotal)}</span>
                  </div>
                </div>

                {/* Buttons */}
                <div className="space-y-2">
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCheckout}
                    disabled={isCheckingOut || validationStatus === 'validating'}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E4553F] to-[#B93628] py-3.5 font-bold text-white shadow-lg shadow-[#E4553F]/30 transition-shadow hover:shadow-xl hover:shadow-[#E4553F]/40 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isCheckingOut || validationStatus === 'validating' ? (
                      <Loader2 size={16} strokeWidth={2.6} className="animate-spin text-white" />
                    ) : (
                      <ArrowRight size={16} strokeWidth={2.6} className="text-white" />
                    )}
                    <span className="text-white">
                      {isCheckingOut || validationStatus === 'validating' ? 'Checking Cart...' : 'Proceed to Checkout'}
                    </span>
                  </motion.button>

                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleWhatsAppOrder}
                    className="w-full py-3 rounded-2xl bg-[#047857] text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#047857]/25 hover:bg-[#065F46] transition-colors text-sm"
                  >
                    <MessageCircle size={16} strokeWidth={2.5} className="text-white" />
                    <span className="text-white">Order via WhatsApp</span>
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
