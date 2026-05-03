import { useSyncExternalStore } from 'react'

const store = {
  state: {
    itemCount: 3,
    items: [
      { id: 'cream-cake', name: 'Cream Cake', quantity: 1 },
      { id: 'veg-puff', name: 'Veg Puff', quantity: 2 },
    ],
  },
  listeners: new Set(),
}

const setState = (updater) => {
  const nextState = typeof updater === 'function' ? updater(store.state) : updater
  store.state = { ...store.state, ...nextState }
  store.listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  store.listeners.add(listener)
  return () => store.listeners.delete(listener)
}

export const cartActions = {
  addItem: (item) =>
    setState((state) => {
      const existingItem = state.items.find((cartItem) => cartItem.id === item.id)
      const items = existingItem
        ? state.items.map((cartItem) =>
            cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
          )
        : [...state.items, { ...item, quantity: 1 }]

      return {
        items,
        itemCount: items.reduce((total, cartItem) => total + cartItem.quantity, 0),
      }
    }),
  removeItem: (itemId) =>
    setState((state) => {
      const items = state.items.filter((item) => item.id !== itemId)

      return {
        items,
        itemCount: items.reduce((total, item) => total + item.quantity, 0),
      }
    }),
  clearCart: () => setState({ items: [], itemCount: 0 }),
}

export function useCartStore(selector = (state) => state) {
  return useSyncExternalStore(
    subscribe,
    () => selector({ ...store.state, ...cartActions }),
    () => selector({ ...store.state, ...cartActions }),
  )
}
