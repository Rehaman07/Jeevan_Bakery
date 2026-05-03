import { motion } from 'framer-motion';
import { Gift, ReceiptText } from 'lucide-react';
import useCartStore from '../../store/cartStore';

const OrderSummary = () => {
  const items = useCartStore((state) => state.items);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);

  const subtotal = getTotalPrice();
  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const total = subtotal + deliveryFee;

  return (
    <motion.aside
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-panel rounded-3xl p-4 sm:p-5 space-y-4 lg:sticky lg:top-28"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Review
          </p>
          <h3 className="font-heading text-xl font-bold text-dark">
            Order Summary
          </h3>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ReceiptText size={20} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-primary/10 overflow-hidden shadow-lg shadow-primary/5">
        {/* Items */}
        <div className="divide-y divide-primary/10">
          {items.map((item) => {
            const displayPrice = Math.round(item.finalPrice);

            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 px-4 py-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-dark line-clamp-1">
                    {item.name}
                  </p>
                  <p className="text-xs text-dark-light/55">
                    {item.quantity} x Rs {displayPrice}
                  </p>
                </div>
                <span className="text-sm font-semibold text-dark">
                  Rs {displayPrice * item.quantity}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Totals */}
        <div className="bg-cream/60 px-4 py-3 space-y-1.5 border-t border-primary/10">
          <div className="flex justify-between text-sm text-dark-light/65">
            <span>Subtotal</span>
            <span>Rs {Math.round(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-dark-light/65">
            <span>Delivery Fee</span>
            <span className={deliveryFee === 0 ? 'text-emerald-500 font-semibold' : ''}>
              {deliveryFee === 0 ? 'FREE' : `Rs ${deliveryFee}`}
            </span>
          </div>
          {deliveryFee > 0 ? (
            <div className="flex items-center gap-2 rounded-xl bg-gold/10 px-3 py-2 text-xs text-dark-light">
              <Gift size={14} className="text-gold" />
              <span>Add Rs {Math.round(500 - subtotal)} more for free delivery</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600">
              <Gift size={14} />
              <span>Free delivery unlocked</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold text-dark pt-2 border-t border-primary/15">
            <span>Total</span>
            <motion.span
              key={Math.round(total)}
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              className="text-primary"
            >
              Rs {Math.round(total)}
            </motion.span>
          </div>
        </div>
      </div>
    </motion.aside>
  );
};

export default OrderSummary;
