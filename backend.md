# Backend Documentation

## Overview

The backend is a Django + Django REST Framework API located in `backend/`. It supports bakery SaaS concepts: custom users with roles, bakery/branch/staff management, catalog/menu management, order creation/tracking, Razorpay payments, Channels, and Celery task scheduling.

## Tech Stack

- Django 5.2.13
- Django REST Framework
- SimpleJWT for JWT auth
- Channels with in-memory channel layer in debug mode or Redis in production
- Celery with Redis broker/result backend
- SQLite by default, or `DATABASE_URL` via `dj-database-url`
- Razorpay integration hooks

## Main Apps

- `accounts`: custom `User`, customer profiles, JWT register/login/me APIs, role permissions.
- `bakeries`: bakery, branch, and staff membership models/APIs.
- `catalog`: category, menu item, discount, and public menu APIs.
- `orders`: address, cart, order, order item, order status event, notification models and order APIs.
- `payments`: payment model plus Razorpay create/verify/webhook APIs.
- `notifications`: placeholder app for notification workflows.

## Authentication

Custom user model: `accounts.User`.

Roles:
- `customer`
- `owner`
- `manager`
- `kitchen`
- `delivery`
- `cashier`

Auth endpoints under `/api/auth/`:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/refresh`

JWT auth is configured in `REST_FRAMEWORK.DEFAULT_AUTHENTICATION_CLASSES`. Login/register responses include `access`, `refresh`, and serialized `user`.

## Key API Routes

Bakery:
- `GET /api/bakeries`
- `GET /api/bakeries/<slug>`
- Admin routes: `/api/admin/bakeries`, `/api/admin/branches`, `/api/admin/staff`

Menu/catalog:
- `GET /api/menu?bakery=<id-or-slug>`
- `GET /api/menu-items?bakery=<id-or-slug>`
- CRUD `/api/categories?bakery=<id-or-slug>`
- CRUD `/api/menu-items?bakery=<id-or-slug>`
- CRUD `/api/discounts?bakery=<id-or-slug>`

Orders:
- `GET/POST /api/orders`
- `GET /api/orders/<id>`
- `POST /api/orders/<id>/items`
- `GET /api/orders/<id>/tracking`
- `POST /api/admin/orders/<id>/status`

Payments:
- `POST /api/payments/razorpay/create-order`
- `POST /api/payments/razorpay/verify`
- `POST /api/payments/razorpay/verify-payment`
- `POST /api/payments/razorpay/webhook`
- `POST /api/webhooks/razorpay`

## Permissions

Public users can read public bakery/menu data and create orders. Staff-only writes are enforced through bakery membership checks using `bakeries.permissions.has_bakery_role`.

Catalog write permissions allow staff roles to create/update/delete menu data only for their bakery. Public users can only view menu data and receive `401` or `403` on writes.

## Environment

Important environment variables:
- `SECRET_KEY`
- `DEBUG`
- `ALLOWED_HOSTS`
- `DATABASE_URL` or `SQLITE_PATH`
- `CORS_ALLOWED_ORIGINS`
- `REDIS_URL`
- `CHANNEL_LAYER_BACKEND`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

Default frontend origin is `http://localhost:5173`.

## Run Commands

From `backend/`:

```powershell
..\venv\Scripts\python.exe manage.py migrate
..\venv\Scripts\python.exe manage.py runserver
..\venv\Scripts\python.exe manage.py check
```

## Notes

- `SECRET_KEY` is currently development-oriented; use a 32+ byte secure secret in production for JWT signing.
- The backend exposes the newer menu API as `/api/menu?bakery=<id-or-slug>`, while some frontend helpers may still target older bakery-slug paths.
- Migrations should be reviewed before production deployment because recent schema work touched accounts and bakery/catalog APIs.
