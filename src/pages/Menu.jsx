import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Sparkles } from 'lucide-react';
import CategoryFilter from '../components/menu/CategoryFilter';
import SearchBar from '../components/menu/SearchBar';
import ProductCard from '../components/menu/ProductCard';
import ProductDetail from '../components/product/ProductDetail';
import SkeletonCard from '../components/ui/SkeletonCard';
import useProducts from '../hooks/useProducts';

const Menu = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { products, isLoading, error, retry } = useProducts();
  const [showInitialSkeleton, setShowInitialSkeleton] = useState(true);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => setShowInitialSkeleton(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const categories = useMemo(() => {
    return [...new Set(products.map((product) => product.category).filter(Boolean))];
  }, [products]);
  const selectedCategory =
    activeCategory === 'all' || categories.includes(activeCategory) ? activeCategory : 'all';

  const filteredProducts = useMemo(() => {
    const normalizedSearch = deferredSearchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch);
      return matchesCategory && matchesSearch;
    });
  }, [deferredSearchQuery, products, selectedCategory]);

  const closeProductDetail = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  return (
    <main className="min-h-screen bg-cream pt-24 md:pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/75 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-primary shadow-sm shadow-primary/5">
              <Sparkles size={13} />
              Fresh today
            </div>
            <h1 className="font-heading text-4xl font-bold leading-tight text-dark md:text-5xl">
              Bakery <span className="gradient-text">Menu</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-dark-light/70 md:text-base">
              Browse freshly prepared cakes, snacks, and fast-food favorites with live pricing.
            </p>
          </div>
          {!error && !isLoading && (
            <div className="rounded-2xl border border-primary/10 bg-white/75 px-4 py-3 shadow-sm shadow-primary/5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-dark-light/45">
                Available now
              </p>
              <p className="mt-1 text-2xl font-bold text-dark">{products.length}</p>
            </div>
          )}
        </motion.div>

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 space-y-4 rounded-3xl border border-primary/10 bg-white/65 p-3 shadow-lg shadow-primary/5 backdrop-blur md:p-4"
        >
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          <CategoryFilter
            categories={categories}
            activeCategory={selectedCategory}
            onCategoryChange={setActiveCategory}
          />
        </motion.div>

        {/* Results Count */}
        {!error && !isLoading && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm font-medium text-dark-light/65">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'} found
            </p>
          </div>
        )}

        {/* Products Grid */}
        {isLoading || showInitialSkeleton ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-secondary/15 bg-white p-8 text-center shadow-xl shadow-primary/5"
          >
            <h3 className="font-heading text-xl font-bold text-dark mb-2">
              Live menu unavailable
            </h3>
            <p className="text-sm text-dark-light/60 max-w-md mx-auto">
              {error}
            </p>
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={retry}
              disabled={isLoading}
              className="product-action-button mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-70"
            >
              <RefreshCw size={16} className={`text-white ${isLoading ? 'animate-spin' : ''}`} />
              <span className="text-white">{isLoading ? 'Refreshing...' : 'Retry'}</span>
            </motion.button>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredProducts.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4"
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onViewDetail={setSelectedProduct}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-3xl border border-primary/10 bg-white/70 py-16 text-center shadow-lg shadow-primary/5"
              >
                <p className="text-5xl mb-4" aria-hidden="true">Search</p>
                <h3 className="font-heading text-xl font-bold text-dark mb-2">
                  No items found
                </h3>
                <p className="text-sm text-dark-light/55">
                  Try adjusting your search or filter to find what you're looking for
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Product Detail Modal */}
      <ProductDetail
        product={selectedProduct}
        products={products}
        isOpen={!!selectedProduct}
        onClose={closeProductDetail}
      />
    </main>
  );
};

export default Menu;
