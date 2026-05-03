import { useCallback, useEffect, useState } from 'react';
import { getFriendlyErrorMessage } from '../api/client';
import { fetchProducts } from '../api/products';

const productCache = {
  data: null,
  error: null,
  promise: null,
};

const useProducts = ({ enabled = true } = {}) => {
  const [products, setProducts] = useState(() => productCache.data || []);
  const [isLoading, setIsLoading] = useState(() => !productCache.data && !productCache.error);
  const [error, setError] = useState(() => productCache.error);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    productCache.promise = null;
    productCache.error = null;
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const controller = new AbortController();

    const loadProducts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const apiProducts = reloadKey === 0 && productCache.data
          ? productCache.data
          : await (productCache.promise || fetchProducts({ signal: controller.signal }));

        productCache.promise = null;
        productCache.data = apiProducts;
        productCache.error = null;
        setProducts(apiProducts);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          const friendlyError = getFriendlyErrorMessage(
            requestError,
            'Unable to load the live menu right now.',
          );
          productCache.promise = null;
          productCache.error = friendlyError;
          setProducts([]);
          setError(friendlyError);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    if (!productCache.promise && (!productCache.data || reloadKey > 0)) {
      productCache.promise = fetchProducts();
    }

    loadProducts();

    return () => {
      controller.abort();
    };
  }, [enabled, reloadKey]);

  return { products, isLoading, error, retry };
};

export default useProducts;
