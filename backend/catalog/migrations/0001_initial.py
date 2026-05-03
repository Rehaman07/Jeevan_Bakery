import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("bakeries", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=120)),
                ("slug", models.SlugField(max_length=140)),
                ("sort_order", models.PositiveIntegerField(default=0)),
                ("is_active", models.BooleanField(default=True)),
                ("bakery", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="categories", to="bakeries.bakery")),
            ],
            options={"ordering": ("sort_order", "name"), "unique_together": {("bakery", "slug")}},
        ),
        migrations.CreateModel(
            name="Discount",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=120)),
                ("tag", models.CharField(blank=True, max_length=80)),
                ("discount_type", models.CharField(choices=[("percent", "Percent"), ("flat", "Flat")], max_length=16)),
                ("value", models.DecimalField(decimal_places=2, max_digits=10)),
                ("starts_at", models.DateTimeField(blank=True, null=True)),
                ("ends_at", models.DateTimeField(blank=True, null=True)),
                ("is_active", models.BooleanField(default=True)),
                ("bakery", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="discounts", to="bakeries.bakery")),
            ],
        ),
        migrations.CreateModel(
            name="MenuItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=160)),
                ("slug", models.SlugField(max_length=180)),
                ("description", models.TextField(blank=True)),
                ("price", models.DecimalField(decimal_places=2, max_digits=10)),
                ("image", models.ImageField(blank=True, upload_to="menu-items/")),
                ("rating", models.DecimalField(decimal_places=1, default=0, max_digits=3)),
                ("is_popular", models.BooleanField(default=False)),
                ("is_new", models.BooleanField(default=False)),
                ("is_available", models.BooleanField(default=True)),
                ("is_active", models.BooleanField(default=True)),
                ("stock_quantity", models.IntegerField(blank=True, null=True)),
                ("serves", models.CharField(blank=True, max_length=40)),
                ("bakery", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="menu_items", to="bakeries.bakery")),
                ("category", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="menu_items", to="catalog.category")),
                ("discounts", models.ManyToManyField(blank=True, related_name="menu_items", to="catalog.discount")),
            ],
            options={"ordering": ("category__sort_order", "name"), "unique_together": {("bakery", "slug")}},
        ),
        migrations.CreateModel(
            name="MenuItemImage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("image", models.ImageField(upload_to="menu-items/gallery/")),
                ("alt_text", models.CharField(blank=True, max_length=160)),
                ("sort_order", models.PositiveIntegerField(default=0)),
                ("bakery", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="menu_item_images", to="bakeries.bakery")),
                ("menu_item", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="images", to="catalog.menuitem")),
            ],
            options={"ordering": ("sort_order", "id")},
        ),
    ]
