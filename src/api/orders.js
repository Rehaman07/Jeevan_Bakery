import { apiRequest } from './client';
import { fetchMenu } from './products';
import { BAKERY_SLUG } from '../config/appConfig';

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const buildAddress = ({ name, phone, address }) => ({
  name,
  phone,
  address_line1: address,
});

const getLiveMenuItemsById = async () => {
  const data = await fetchMenu({ bakerySlug: BAKERY_SLUG });
  return new Map(data.items.map((item) => [item.id, item]));
};

export const validateCartPrices = async (cartItems) => {
  if (!cartItems.length) {
    throw new Error('Your cart is empty.');
  }

  const liveItemsById = await getLiveMenuItemsById();
  const unavailableItems = [];
  const changedItems = [];

  const validatedItems = cartItems.map((item) => {
    const liveItem = liveItemsById.get(item.menuItemId);

    if (!liveItem) {
      unavailableItems.push(item.name);
      return item;
    }

    const unitPrice = toNumber(liveItem.price);
    const discountAmount = toNumber(liveItem.discount_amount);
    const finalPrice = toNumber(liveItem.final_price, unitPrice - discountAmount);

    const validatedItem = {
      ...item,
      id: liveItem.id,
      menuItemId: liveItem.id,
      name: liveItem.name,
      unitPrice,
      discountAmount,
      finalPrice,
      category: liveItem.category_name,
      image: liveItem.image || item.image,
    };

    if (Math.round(item.finalPrice * 100) !== Math.round(finalPrice * 100)) {
      changedItems.push({
        name: liveItem.name,
        previousPrice: item.finalPrice,
        currentPrice: finalPrice,
      });
    }

    return validatedItem;
  });

  return {
    isValid: unavailableItems.length === 0 && changedItems.length === 0,
    validatedItems,
    unavailableItems,
    changedItems,
  };
};

export const buildOrderPayload = ({ formData, deliveryType, items, paymentMethod }) => {
  const payload = {
    bakery_slug: BAKERY_SLUG,
    delivery_type: deliveryType,
    payment_method: paymentMethod === 'cod' ? 'cod' : 'razorpay',
    customer_name: formData.name,
    customer_phone: formData.phone,
    customer_email: formData.email || '',
    items: items.map((item) => ({
      menu_item: item.menuItemId ?? item.id,
      quantity: item.quantity,
    })),
    notes: '',
  };

  if (deliveryType === 'delivery') {
    payload.address = buildAddress(formData);
  }

  return payload;
};

export const createOrder = async ({ formData, deliveryType, items, paymentMethod }) => {
  const payload = buildOrderPayload({ formData, deliveryType, items, paymentMethod });

  return apiRequest('/orders', {
    method: 'POST',
    body: payload,
    errorMessage: 'Order creation failed',
  });
};

export const fetchMyOrders = async ({ signal } = {}) => {
  const data = await apiRequest('/orders', {
    signal,
    errorMessage: 'Unable to load your orders right now.',
  });

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.orders)) return data.orders;

  throw new Error('The orders response was not in the expected format.');
};
