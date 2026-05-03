# Production Backend Plan: Multi-Bakery SaaS

## Summary
Use **Django REST Framework + PostgreSQL + Redis + Celery + Django Channels** as the production backend for this bakery SaaS. This fits your preference for Django, supports multi-bakery tenancy, admin control, order placement, Razorpay online payments, realtime order tracking, registration, menu/pricing/discount management, and future SaaS subscriptions.

Current app status: the existing React/Vite frontend is frontend-only. Products are loaded from `src/data/products.json`, cart totals are calculated in the browser, and checkout only shows success or opens WhatsApp. The backend must become the source of truth for products, pricing, discounts, orders, and payments.

## Key Backend Choices
- **Backend:** Django 5.2 + Django REST Framework.
- **Database:** PostgreSQL.
- **Cache / queue broker:** Redis.
- **Background jobs:** Celery for payment reconciliation, notifications, order reminders, reports, scheduled discounts, and webhook retries.
- **Realtime tracking:** Django Channels WebSockets for live order status updates.
- **Payments:** Razorpay Orders API + webhooks.
- **Auth:** Django custom user model + JWT/session auth for customers, bakery staff, owners, and platform admins.
- **Storage:** S3-compatible object storage for menu images, bakery logos, invoices, and documents.
- **Frontend integration:** Keep the current React app, replacing JSON/menu/cart checkout logic with backend APIs.

## Core Implementation Changes
- Add a Django backend with tenant-aware models:
  `Bakery`, `Branch`, `User`, `CustomerProfile`, `StaffMembership`, `Category`, `MenuItem`, `MenuItemImage`, `Discount`, `Cart`, `Order`, `OrderItem`, `Payment`, `OrderStatusEvent`, `Address`, `Notification`.
- Every menu item, order, staff member, discount, and payment must belong to a bakery tenant.
- Public customers can browse active bakery menus; only bakery owners/staff can add, remove, or edit menu items, prices, stock status, images, and discount tags.
- Orders must store server-calculated prices, discounts, taxes/fees if enabled, delivery/pickup type, customer details, and immutable order item snapshots.
- Payment flow:
  Create order in backend -> create Razorpay order -> frontend opens Razorpay checkout -> backend verifies signature -> webhook confirms `payment.captured` / `order.paid` -> order moves to confirmed/paid.
- Order tracking:
  Statuses should include `pending_payment`, `placed`, `accepted`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `cancelled`, `refunded`.
- Registration:
  Support customer signup/login and bakery-owner onboarding.
  Staff roles should include owner, manager, kitchen, delivery, and cashier.
- Admin dashboards:
  Platform admin manages all bakeries.
  Bakery admin manages only their bakery's menu, pricing, orders, staff, discounts, and reports.
- Free/low-cost integrations:
  Use SMTP/email, WhatsApp deep links initially, Razorpay test/live APIs, optional free-tier maps/geocoding later, and webhook-based notifications. Avoid paid SMS until needed.

## Public APIs / Interfaces
- `GET /api/bakeries/{slug}/menu`
- `GET /api/bakeries/{slug}/menu-items`
- `POST /api/orders`
- `GET /api/orders/{id}`
- `GET /api/orders/{id}/tracking`
- `POST /api/payments/razorpay/create-order`
- `POST /api/payments/razorpay/verify`
- `POST /api/webhooks/razorpay`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`
- Admin APIs for categories, menu items, pricing, discounts, availability, orders, and staff.

## Test Plan
- Unit tests for tenant isolation, menu pricing, discount calculation, order totals, and role permissions.
- API tests for registration, login, menu browsing, order placement, payment creation, payment verification, and order tracking.
- Webhook tests for Razorpay success, failure, duplicate webhook delivery, invalid signatures, and delayed confirmation.
- Permission tests proving one bakery cannot read or edit another bakery's menu/orders.
- Frontend integration tests for browse -> cart -> checkout -> payment -> tracking.
- Production checks for environment variables, HTTPS-only payment callbacks, CORS, rate limiting, logging, and database backups.

## Assumptions
- Target product is a **multi-bakery SaaS**, not just one bakery.
- Payment gateway should be **Razorpay**, suitable for India and INR payments.
- The current React frontend stays, but product/menu/order/payment data moves to the Django backend.
- Initial SaaS billing for bakery owners can be added after the order/payment system is stable.

## References
- [Django custom auth](https://docs.djangoproject.com/en/5.2/topics/auth/customizing/)
- [Django REST Framework authentication](https://www.django-rest-framework.org/api-guide/authentication/)
- [Django REST Framework permissions](https://www.django-rest-framework.org/api-guide/permissions/)
- [Django Channels](https://channels.readthedocs.io/)
- [Celery](https://docs.celeryq.dev/)
- [Razorpay Orders API](https://razorpay.com/docs/api/orders/)
- [Razorpay payment webhooks](https://razorpay.com/docs/webhooks/payments/)
- [Razorpay pricing](https://razorpay.com/pricing)
