# Frontend Documentation

## Overview

The frontend is a React + Vite storefront for Jeevan Bakery & Fastfoods. It provides a polished bakery eCommerce UI with preloader, landing page, menu browsing, product detail modal, cart drawer, checkout flow, WhatsApp ordering, and API fallback behavior.

## Tech Stack

- React 19
- Vite 8
- React Router
- Zustand for cart state
- Framer Motion for animations
- Lucide React icons
- Tailwind utility classes with a CDN config in `index.html`
- Custom CSS variables and visual fixes in `src/index.css`

## App Structure

Entry points:
- `src/main.jsx`: mounts React.
- `src/App.jsx`: handles preloader, routing, navbar, cart drawer, footer.

Routes:
- `/`: home page
- `/menu`: menu/product browsing
- `/checkout`: checkout UI

Main folders:
- `src/api`: backend API helpers for products, orders, payments.
- `src/assets`: local food imagery and design assets.
- `src/components`: reusable UI and domain components.
- `src/components/home`: hero, popular items, offers, trust badges.
- `src/components/menu`: category filter, search, product cards.
- `src/components/cart`: cart drawer and cart item UI.
- `src/components/checkout`: checkout form, delivery toggle, payment method, order summary.
- `src/components/product`: product detail modal.
- `src/store`: Zustand cart store.
- `src/hooks`: product loading and WhatsApp formatting helpers.
- `src/data/products.json`: fallback product data.

## User Flow

1. App shows `PreLoader` for the initial loading sequence.
2. User lands on the hero section with CTA buttons.
3. Popular items and offers guide users toward the menu.
4. Menu page supports category filtering, search, product cards, and product detail modal.
5. Adding an item opens/updates the slide-in cart drawer.
6. Checkout collects name, phone, address, delivery/pickup choice, and payment method.
7. Orders can be submitted through the backend order API or formatted for WhatsApp.

## State Management

`src/store/cartStore.js` owns:
- `items`
- `isCartOpen`
- `addItem`
- `removeItem`
- `updateQuantity`
- `clearCart`
- computed helpers `getTotalPrice` and `getTotalItems`

There is also a legacy `src/store/useCartStore.js` and `src/components/Navbar.jsx`; the active app uses `src/store/cartStore.js` and `src/components/layout/Navbar.jsx`.

## API Integration

Environment variables:
- `VITE_API_BASE_URL`, default `http://127.0.0.1:8000/api`
- `VITE_BAKERY_SLUG`, default `jeevan-bakery`

API helpers:
- `src/api/products.js`: loads menu items from backend and falls back to `products.json`.
- `src/api/orders.js`: creates orders.
- `src/api/payments.js`: initializes Razorpay order creation.

Current integration note:
- Backend menu management now supports `/api/menu?bakery=<id-or-slug>` and `/api/menu-items?bakery=<id-or-slug>`.
- `src/api/products.js` still targets `/api/bakeries/<slug>/menu`, so it should be aligned with the newer backend menu endpoint in the next cleanup pass.

## Styling

Brand colors are warm bakery tones: orange, red, cream, gold, and chocolate neutrals.

Important styling locations:
- `index.html`: Tailwind CDN theme config.
- `src/index.css`: CSS variables, glass styling, hero/nav contrast fixes, offer banner gradients.
- Component class names: Tailwind-style utility classes.

Dark mode is not currently active; `App.jsx` removes the `dark` class and clears `jeevan-theme` on load.

## Run Commands

From project root:

```powershell
npm install
npm run dev
npm run build
npm run lint
```

Because this workspace has had Windows file-lock issues with Vite cache/native loaders, verified production builds have used:

```powershell
node .\node_modules\vite\bin\vite.js build --configLoader native --outDir dist-check --emptyOutDir false
```

## Notes

- The frontend is mobile-first and animation-heavy; Framer Motion is used across hero, nav, cards, modal, cart, and checkout.
- Product images use both local assets and remote URLs in fallback JSON.
- The checkout is frontend-friendly but backend integration should be rechecked after the menu endpoint alignment.
- Generated `dist-*` folders are verification outputs and are ignored by lint config.
