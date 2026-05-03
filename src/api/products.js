import { apiRequest, getApiOrigin } from './client';
import { BAKERY_SLUG } from '../config/appConfig';
import cakeFallback from '../assets/cake-chocolate-truffle.webp';
import snackFallback from '../assets/snacks-samosa.webp';
import fastFoodFallback from '../assets/category-showcase.webp';

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const getAbsoluteUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('/src/')) return url;
  return `${getApiOrigin()}${url}`;
};

const getFallbackImage = (category = '') => {
  const normalizedCategory = category.toLowerCase();

  if (normalizedCategory.includes('cake')) return cakeFallback;
  if (normalizedCategory.includes('snack')) return snackFallback;
  return fastFoodFallback;
};

export const mapApiProduct = (item) => {
  const price = toNumber(item.price);
  const discountAmount = toNumber(item.discount_amount);
  const finalPrice = toNumber(item.final_price, price - discountAmount);
  const discount = price > 0 ? Math.round((discountAmount / price) * 100) : 0;

  return {
    id: item.id,
    menuItemId: item.id,
    name: item.name,
    description: item.description || '',
    price,
    unitPrice: price,
    discountAmount,
    finalPrice,
    category: item.category_name,
    image: getAbsoluteUrl(item.image) || getFallbackImage(item.category_name),
    rating: toNumber(item.rating),
    isPopular: Boolean(item.is_popular),
    isNew: Boolean(item.is_new),
    discount,
    serves: item.serves || '',
  };
};

export const fetchMenu = async ({ bakerySlug = BAKERY_SLUG, signal } = {}) => {
  const data = await apiRequest('/menu', {
    query: { bakery: bakerySlug },
    signal,
    errorMessage: 'Unable to load the live menu right now.',
  });

  if (!Array.isArray(data?.items)) {
    throw new Error('The live menu response was not in the expected format.');
  }

  return data;
};

export const fetchProducts = async ({ bakerySlug = BAKERY_SLUG, signal } = {}) => {
  const data = await fetchMenu({ bakerySlug, signal });
  return data.items.map(mapApiProduct);
};
