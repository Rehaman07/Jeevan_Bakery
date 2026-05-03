import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Tag } from 'lucide-react';
import QuantitySelector from '../ui/QuantitySelector';
import useCartStore from '../../store/cartStore';

const CartItem = ({ item }) => {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const displayPrice = Math.round(item.finalPrice);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
      whileHover={{ y: -1 }}
      transition={{ duration: 0.25 }}
      className="flex gap-3 rounded-2xl border border-primary/10 bg-white p-3 shadow-sm shadow-primary/5"
    >
      {/* Image */}
      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-cream">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Details */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-dark line-clamp-1">
              {item.name}
            </h4>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-sm font-bold text-primary">
                Rs {displayPrice}
              </span>
              <AnimatePresence>
                {item.discountAmount > 0 && (
                  <motion.span
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700"
                  >
                    <Tag size={10} />
                    Rs {Math.round(item.unitPrice)}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Remove */}
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={() => removeItem(item.id)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-dark-light/45 hover:text-secondary hover:bg-secondary/10 transition-colors flex-shrink-0"
            aria-label={`Remove ${item.name}`}
          >
            <Trash2 size={14} />
          </motion.button>
        </div>

        {/* Quantity & Total */}
        <div className="flex items-center justify-between mt-2">
          <QuantitySelector
            quantity={item.quantity}
            onIncrease={() => updateQuantity(item.id, item.quantity + 1)}
            onDecrease={() => updateQuantity(item.id, item.quantity - 1)}
            size="sm"
          />
          <motion.span
            key={`${item.id}-${item.quantity}-${displayPrice}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-bold text-dark"
          >
            Rs {displayPrice * item.quantity}
          </motion.span>
        </div>
      </div>
    </motion.div>
  );
};

export default CartItem;
