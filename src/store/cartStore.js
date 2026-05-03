import { create } from 'zustand';
import { getFriendlyErrorMessage } from '../api/client';
import { validateCartPrices } from '../api/orders';

const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const getDiscountAmount = (product) => {
  if (product.discountAmount !== undefined) {
    return toNumber(product.discountAmount);
  }

  if (product.discount_amount !== undefined) {
    return toNumber(product.discount_amount);
  }

  const discount = toNumber(product.discount);
  return discount > 0 ? toNumber(product.price) * (discount / 100) : 0;
};

const normalizeCartItem = (product, quantity = 1) => {
  const unitPrice = toNumber(product.unitPrice ?? product.price);
  const discountAmount = getDiscountAmount(product);
  const finalPrice = toNumber(
    product.finalPrice ?? product.final_price,
    unitPrice - discountAmount,
  );

  return {
    id: product.menuItemId ?? product.id,
    menuItemId: product.menuItemId ?? product.id,
    name: product.name,
    image: product.image || '',
    category: product.category || product.category_name || '',
    unitPrice,
    discountAmount,
    finalPrice,
    quantity: Math.max(1, toNumber(quantity, 1)),
  };
};

const useCartStore = create((set, get) => ({
  items: [],
  isCartOpen: false,
  validationStatus: 'idle',
  validationError: '',
  priceChanges: [],
  unavailableItems: [],
  lastValidatedAt: null,

  // Toggle cart drawer
  toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),

  // Add item to cart
  addItem: (product, quantity = 1) => {
    const cartItem = normalizeCartItem(product, quantity);
    const items = get().items;
    const existingItem = items.find((item) => item.menuItemId === cartItem.menuItemId);

    if (existingItem) {
      set({
        items: items.map((item) =>
          item.menuItemId === cartItem.menuItemId
            ? { ...item, quantity: item.quantity + cartItem.quantity }
            : item
        ),
        validationStatus: 'idle',
        validationError: '',
      });
    } else {
      set({
        items: [...items, cartItem],
        validationStatus: 'idle',
        validationError: '',
      });
    }
  },

  // Remove item from cart
  removeItem: (productId) => {
    set({
      items: get().items.filter((item) => item.menuItemId !== productId && item.id !== productId),
      validationStatus: 'idle',
      validationError: '',
    });
  },

  // Update item quantity
  updateQuantity: (productId, quantity) => {
    const nextQuantity = Math.trunc(toNumber(quantity));

    if (nextQuantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set({
      items: get().items.map((item) =>
        item.menuItemId === productId || item.id === productId ? { ...item, quantity: nextQuantity } : item
      ),
      validationStatus: 'idle',
      validationError: '',
    });
  },

  // Clear entire cart
  clearCart: () => set({
    items: [],
    isCartOpen: false,
    validationStatus: 'idle',
    validationError: '',
    priceChanges: [],
    unavailableItems: [],
    lastValidatedAt: null,
  }),

  getOrderItemsPayload: () => get().items.map((item) => ({
    menu_item: item.menuItemId,
    quantity: item.quantity,
  })),

  getCartSnapshot: () => ({
    items: get().items.map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      unitPrice: item.unitPrice,
      discountAmount: item.discountAmount,
      finalPrice: item.finalPrice,
      quantity: item.quantity,
      lineTotal: item.finalPrice * item.quantity,
    })),
    subtotal: get().getTotalPrice(),
    itemCount: get().getTotalItems(),
  }),

  validateBeforeCheckout: async () => {
    const items = get().items;

    set({
      validationStatus: 'validating',
      validationError: '',
      priceChanges: [],
      unavailableItems: [],
    });

    try {
      const result = await validateCartPrices(items);

      set({
        items: result.validatedItems,
        validationStatus: result.isValid ? 'valid' : 'invalid',
        validationError: result.isValid
          ? ''
          : 'Some cart items changed. Please review your cart before placing the order.',
        priceChanges: result.changedItems,
        unavailableItems: result.unavailableItems,
        lastValidatedAt: Date.now(),
      });

      return result;
    } catch (error) {
      set({
        validationStatus: 'invalid',
        validationError: getFriendlyErrorMessage(error, 'Unable to validate cart prices.'),
      });
      throw error;
    }
  },

  // Computed: total price
  get totalPrice() {
    return get().items.reduce((total, item) => {
      return total + item.finalPrice * item.quantity;
    }, 0);
  },

  // Computed: total items count
  get totalItems() {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },

  // Helper: get total price (as function for components)
  getTotalPrice: () => {
    return get().items.reduce((total, item) => {
      return total + item.finalPrice * item.quantity;
    }, 0);
  },

  // Helper: get total items (as function for components)
  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },
}));

export default useCartStore;
