import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0001_initial"),
        ("bakeries", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="active_bakery",
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="active_users", to="bakeries.bakery"),
        ),
        migrations.CreateModel(
            name="CustomerProfile",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("marketing_opt_in", models.BooleanField(default=False)),
                ("notes", models.TextField(blank=True)),
                ("bakery", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="customer_profiles", to="bakeries.bakery")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="customer_profiles", to=settings.AUTH_USER_MODEL)),
            ],
            options={"unique_together": {("bakery", "user")}},
        ),
    ]
