import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../menu/ProductCard';
import ProductDetail from '../product/ProductDetail';
import useProducts from '../../hooks/useProducts';
import SkeletonCard from '../ui/SkeletonCard';

const PopularItems = () => {
  const sectionRef = useRef(null);
  const scrollRef = useRef(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [shouldLoadProducts, setShouldLoadProducts] = useState(false);
  const { products, isLoading, error, retry } = useProducts({ enabled: shouldLoadProducts });
  const popularProducts = useMemo(() => products.filter((p) => p.isPopular), [products]);

  useEffect(() => {
    if (shouldLoadProducts) return undefined;

    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setShouldLoadProducts(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadProducts(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px' },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [shouldLoadProducts]);

  const scroll = useCallback((direction) => {
    if (scrollRef.current) {
      const scrollAmount = 320;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  }, []);

  return (
    <section ref={sectionRef} className="py-16 md:py-24 bg-cream overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-primary font-semibold text-sm tracking-wider uppercase">
              Most Loved
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-dark mt-1">
              Popular Items
            </h2>
            <p className="text-dark-light/70 mt-2 text-sm md:text-base max-w-md">
              Our customers' favorites — the dishes that keep them coming back for more
            </p>
          </motion.div>

          <div className="hidden md:flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => scroll('left')}
              className="w-10 h-10 rounded-full bg-white shadow-md shadow-primary/10 flex items-center justify-center text-dark hover:bg-primary hover:text-white transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft size={20} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => scroll('right')}
              className="w-10 h-10 rounded-full bg-white shadow-md shadow-primary/10 flex items-center justify-center text-dark hover:bg-primary hover:text-white transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight size={20} />
            </motion.button>
          </div>
        </div>

        {!shouldLoadProducts || isLoading ? (
          <div className="flex gap-5 overflow-hidden pb-4 -mx-4 px-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="min-w-[280px] max-w-[280px]">
                <SkeletonCard />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-secondary/15 bg-white p-6 text-center shadow-lg shadow-primary/5">
            <h3 className="font-heading text-lg font-bold text-dark mb-2">
              Popular items unavailable
            </h3>
            <p className="text-sm text-dark-light/60">
              {error}
            </p>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={retry}
              className="product-action-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
            >
              <RefreshCw size={15} className="text-white" />
              <span className="text-white">Retry</span>
            </motion.button>
          </div>
        ) : popularProducts.length > 0 ? (
          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto hide-scrollbar pb-4 -mx-4 px-4 snap-x snap-mandatory"
          >
            {popularProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="min-w-[280px] max-w-[280px] snap-start"
              >
                <ProductCard product={product} onViewDetail={setSelectedProduct} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-primary/10 bg-white p-6 text-center shadow-lg shadow-primary/5">
            <h3 className="font-heading text-lg font-bold text-dark mb-2">
              No popular items yet
            </h3>
            <p className="text-sm text-dark-light/60">
              Popular items will appear here once they are marked in the backend.
            </p>
          </div>
        )}

        {/* View All Link */}
        {!error && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-8 text-center"
          >
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all duration-200"
            >
              View Full Menu
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        )}
      </div>
      <ProductDetail
        product={selectedProduct}
        products={products}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
};

export default PopularItems;
