# Bakery SaaS Backend

Production-ready Django REST backend scaffold for the multi-bakery SaaS.

## Stack

- Django + Django REST Framework
- PostgreSQL in production, SQLite fallback for local bootstrapping
- Redis, Celery, and Django Channels hooks
- Razorpay order, verification, and webhook endpoints

## Local Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

The demo bakery slug is `jeevan-bakery`.
When `DATABASE_URL` is not set, the local SQLite fallback uses the system temp folder by default. Set `SQLITE_PATH` if you want a specific local database file.

## Environment

Copy `.env.example` to `.env` and fill production secrets before deploying.

Important values:

- `SECRET_KEY`
- `DATABASE_URL`
- `SQLITE_PATH`
- `REDIS_URL`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `CORS_ALLOWED_ORIGINS`
