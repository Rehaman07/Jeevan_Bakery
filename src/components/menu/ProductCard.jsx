import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Star, Eye, Plus } from 'lucide-react';
import Badge from '../ui/Badge';
import useCartStore from '../../store/cartStore';

const ProductCard = ({ product, onViewDetail }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const resetTimerRef = useRef(null);
  const addItem = useCartStore((state) => state.addItem);

  const discountedPrice = useMemo(() => Math.round(product.finalPrice ?? (
    product.discount ? product.price * (1 - product.discount / 100) : product.price
  )), [product.discount, product.finalPrice, product.price]);

  useEffect(() => () => {
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
  }, []);

  const handleAddToCart = useCallback((e) => {
    e.stopPropagation();
    setIsAdding(true);
    addItem(product);
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setIsAdding(false);
    }, 600);
  }, [addItem, product]);

  const handleViewDetail = useCallback(() => {
    if (onViewDetail) {
      onViewDetail(product);
    }
  }, [onViewDetail, product]);

  const handleQuickView = useCallback((e) => {
    e.stopPropagation();
    handleViewDetail();
  }, [handleViewDetail]);

  return (
    <motion.article
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="premium-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-lg shadow-primary/5 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/15"
      onClick={handleViewDetail}
    >
      {/* Image */}
      <div className="relative w-full h-44 sm:h-48 overflow-hidden bg-cream">
        {!imageLoaded && (
          <div className="absolute inset-0 skeleton-shimmer" />
        )}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && <Badge variant="new">New</Badge>}
          {product.discount > 0 && (
            <Badge variant="discount">{product.discount}% Off</Badge>
          )}
        </div>

        {/* Quick View Button */}
        <motion.button
          initial={{ opacity: 0 }}
          whileHover={{ scale: 1.1 }}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 text-dark shadow-md"
          onClick={handleQuickView}
          aria-label="Quick view"
        >
          <Eye size={14} />
        </motion.button>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-1 flex-col p-3.5 sm:p-4">
        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <Star size={13} className="text-gold fill-gold" />
          <span className="text-xs font-semibold text-dark">
            {product.rating}
          </span>
          <span className="ml-1 truncate text-xs font-medium text-dark-light/55">{product.category}</span>
        </div>

        {/* Name */}
        <h3 className="font-heading text-base font-bold text-dark line-clamp-1 mb-1.5">
          {product.name}
        </h3>

        {/* Description */}
        <p className="mb-3 line-clamp-2 min-h-10 text-xs leading-relaxed text-dark-light/70">
          {product.description}
        </p>

        {/* Price & CTA */}
        <div className="mt-auto flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base sm:text-lg font-bold text-dark">
              Rs {discountedPrice}
            </span>
            {product.discount > 0 && (
              <span className="text-xs text-gray-400 line-through">
                Rs {product.price}
              </span>
            )}
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`relative flex min-w-[82px] items-center justify-center gap-1.5 overflow-hidden rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-300 ${
              isAdding
                ? 'product-card-add-button-success scale-105'
                : 'product-card-add-button'
            }`}
            id={`add-to-cart-${product.id}`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isAdding ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-1.5"
                >
                  <CheckCircle2 size={14} />
                  Added
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-1.5"
                >
                  <Plus size={14} />
                  Add
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};

export default memo(ProductCard);
