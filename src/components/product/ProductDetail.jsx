import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, ShoppingBag, Minus, Plus, Users } from 'lucide-react';
import Badge from '../ui/Badge';
import useCartStore from '../../store/cartStore';

const ProductDetail = ({ product, products = [], isOpen, onClose }) => {
  const [quantityState, setQuantityState] = useState({ productId: null, quantity: 1 });
  const [isAdding, setIsAdding] = useState(false);
  const resetTimerRef = useRef(null);
  const addItem = useCartStore((state) => state.addItem);

  const productId = product?.id ?? null;
  const quantity = quantityState.productId === productId ? quantityState.quantity : 1;
  const setCurrentQuantity = useCallback((nextQuantity) => {
    if (!productId) return;
    setQuantityState({ productId, quantity: nextQuantity });
  }, [productId]);

  const discountedPrice = Math.round(product?.finalPrice ?? (
    product?.discount ? product.price * (1 - product.discount / 100) : product?.price || 0
  ));

  const relatedProducts = useMemo(() => (
    product
      ? products
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 3)
      : []
  ), [product, products]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => () => {
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
  }, []);

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    setIsAdding(true);
    addItem(product, quantity);
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setIsAdding(false);
    }, 800);
  }, [addItem, product, quantity]);

  if (!product) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className="relative pointer-events-auto w-full max-w-[960px] max-h-[calc(100vh-1.5rem)] sm:max-h-[calc(100vh-3rem)] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
            >
            {/* Close Button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center text-dark hover:bg-cream transition-colors shadow-lg"
              aria-label="Close product detail"
            >
              <X size={18} />
            </motion.button>

            <div className="max-h-[calc(100vh-1.5rem)] overflow-y-auto sm:max-h-[calc(100vh-3rem)] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
              {/* Image */}
              <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[560px] bg-cream">
                <motion.img
                  initial={{ scale: 1.08 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  src={product.image}
                  alt={product.name}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />

                {/* Badges */}
                <div className="absolute bottom-4 left-4 right-16 flex flex-wrap gap-2">
                  {product.isNew && <Badge variant="new">New</Badge>}
                  {product.discount > 0 && (
                    <Badge variant="discount">{product.discount}% Off</Badge>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="flex min-h-0 flex-col p-5 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8">
                {/* Category & Rating */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 pr-10">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                    {product.category}
                  </span>
                  <div className="flex items-center gap-1 rounded-full bg-cream px-3 py-1">
                    <Star size={14} className="text-gold fill-gold" />
                    <span className="text-sm font-bold text-dark">
                      {product.rating}
                    </span>
                    <span className="text-xs text-dark-light/55">(120+ ratings)</span>
                  </div>
                </div>

                {/* Name */}
                <h2 className="font-heading text-2xl md:text-3xl font-bold text-dark mb-3">
                  {product.name}
                </h2>

                {/* Description */}
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  {product.description}
                </p>

                {/* Serves */}
                {product.serves && (
                  <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-cream px-3 py-1.5 text-sm text-dark-light">
                    <Users size={14} />
                    <span>Serves {product.serves}</span>
                  </div>
                )}

                {/* Price & Quantity */}
                <div className="premium-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-dark">
                        Rs {discountedPrice}
                      </span>
                      {product.discount > 0 && (
                        <span className="text-sm text-dark-light/45 line-through">
                          Rs {product.price}
                        </span>
                      )}
                    </div>
                    {product.discount > 0 && (
                      <span className="text-xs text-emerald-500 font-semibold">
                        You save Rs {product.price - discountedPrice}
                      </span>
                    )}
                  </div>

                  {/* Quantity Selector */}
                  <div className="flex w-fit items-center gap-3 rounded-xl bg-white px-2 py-1 shadow-sm ring-1 ring-primary/10">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setCurrentQuantity(Math.max(1, quantity - 1))}
                      className="w-9 h-9 rounded-lg bg-cream flex items-center justify-center text-dark hover:bg-primary hover:text-white transition-colors shadow-sm"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={16} />
                    </motion.button>
                    <span className="w-8 text-center font-bold text-dark text-lg">
                      {quantity}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setCurrentQuantity(quantity + 1)}
                      className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition-colors shadow-sm"
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} />
                    </motion.button>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ y: -2 }}
                  onClick={handleAddToCart}
                  disabled={isAdding}
                  className={`sticky bottom-0 z-10 w-full py-4 rounded-2xl font-semibold text-base flex items-center justify-center gap-2 mt-4 transition-all duration-300 ${
                    isAdding
                      ? 'product-action-button-success'
                      : 'product-action-button'
                  }`}
                >
                  <ShoppingBag size={18} />
                  {isAdding
                    ? 'Added to Cart!'
                    : `Add to Cart - Rs ${discountedPrice * quantity}`}
                </motion.button>

                {/* Related Items */}
                {relatedProducts.length > 0 && (
                  <div className="mt-6 border-t border-primary/10 pt-5">
                    <h3 className="font-heading text-lg font-bold text-dark mb-4">
                      You May Also Like
                    </h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {relatedProducts.map((related) => (
                        <div
                          key={related.id}
                          className="min-w-0 rounded-xl bg-cream p-2"
                        >
                          <img
                            src={related.image}
                            alt={related.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-20 object-cover rounded-lg mb-2"
                          />
                          <p className="text-xs font-semibold text-dark line-clamp-1">
                            {related.name}
                          </p>
                          <p className="text-xs text-primary font-bold">
                            Rs {related.discount
                              ? Math.round(related.price * (1 - related.discount / 100))
                              : related.price}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProductDetail;
