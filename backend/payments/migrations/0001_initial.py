import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("bakeries", "0001_initial"),
        ("orders", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Payment",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("provider", models.CharField(choices=[("razorpay", "Razorpay"), ("cod", "Cash on Delivery")], max_length=32)),
                ("status", models.CharField(choices=[("created", "Created"), ("authorized", "Authorized"), ("captured", "Captured"), ("failed", "Failed"), ("refunded", "Refunded")], default="created", max_length=32)),
                ("amount", models.DecimalField(decimal_places=2, max_digits=10)),
                ("currency", models.CharField(default="INR", max_length=8)),
                ("provider_order_id", models.CharField(blank=True, db_index=True, max_length=120)),
                ("provider_payment_id", models.CharField(blank=True, db_index=True, max_length=120)),
                ("provider_signature", models.CharField(blank=True, max_length=255)),
                ("raw_payload", models.JSONField(blank=True, default=dict)),
                ("bakery", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="payments", to="bakeries.bakery")),
                ("order", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="payments", to="orders.order")),
            ],
            options={"indexes": [models.Index(fields=["provider", "provider_order_id"], name="payments_pa_provide_27c276_idx")]},
        ),
    ]
