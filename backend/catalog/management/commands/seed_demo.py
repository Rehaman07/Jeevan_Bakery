import json
from decimal import Decimal
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils.text import slugify

from bakeries.models import Bakery, Branch, StaffMembership
from catalog.models import Category, Discount, MenuItem


DEFAULT_PRODUCTS = [
    {
        "name": "Chocolate Truffle Cake",
        "category": "Cakes",
        "description": "Rich chocolate sponge layered with silky truffle cream.",
        "price": "699",
        "discount": "10",
        "rating": "4.8",
        "isPopular": True,
        "isNew": False,
        "serves": "6-8",
    },
    {
        "name": "Red Velvet Cake",
        "category": "Cakes",
        "description": "Soft red velvet sponge with smooth cream cheese frosting.",
        "price": "749",
        "discount": "0",
        "rating": "4.7",
        "isPopular": True,
        "isNew": False,
        "serves": "6-8",
    },
    {
        "name": "Butterscotch Cake",
        "category": "Cakes",
        "description": "Classic butterscotch cake topped with crunchy caramel bits.",
        "price": "599",
        "discount": "5",
        "rating": "4.6",
        "isPopular": True,
        "isNew": False,
        "serves": "6",
    },
    {
        "name": "Veg Puff",
        "category": "Snacks",
        "description": "Flaky baked puff filled with spiced mixed vegetables.",
        "price": "35",
        "discount": "0",
        "rating": "4.5",
        "isPopular": True,
        "isNew": False,
        "serves": "1",
    },
    {
        "name": "Samosa",
        "category": "Snacks",
        "description": "Crisp golden samosa with a warm potato masala filling.",
        "price": "25",
        "discount": "0",
        "rating": "4.6",
        "isPopular": True,
        "isNew": False,
        "serves": "1",
    },
    {
        "name": "Paneer Burger",
        "category": "Fast Food",
        "description": "Toasted bun stacked with paneer patty, sauces, and fresh veggies.",
        "price": "129",
        "discount": "0",
        "rating": "4.4",
        "isPopular": False,
        "isNew": True,
        "serves": "1",
    },
]


class Command(BaseCommand):
    help = "Seed a demo bakery using the existing frontend products.json."

    def handle(self, *args, **options):
        User = get_user_model()
        owner, _ = User.objects.get_or_create(username="owner", defaults={"email": "owner@example.com", "role": User.Role.OWNER})
        owner.set_password("Owner@12345")
        owner.save()
        bakery, _ = Bakery.objects.get_or_create(slug="jeevan-bakery", defaults={"name": "Jeevan Bakery & Fastfoods", "owner": owner})
        owner.active_bakery = bakery
        owner.save(update_fields=("active_bakery", "updated_at"))
        Branch.objects.get_or_create(bakery=bakery, name="Main Branch")
        StaffMembership.objects.get_or_create(user=owner, bakery=bakery, defaults={"role": StaffMembership.Role.OWNER})

        product_path = Path(__file__).resolve().parents[4] / "src" / "data" / "products.json"
        if product_path.exists():
            products = json.loads(product_path.read_text(encoding="utf-8"))
        else:
            products = DEFAULT_PRODUCTS
        categories = {}
        for index, product in enumerate(products):
            category_name = product["category"]
            categories.setdefault(
                category_name,
                Category.objects.get_or_create(
                    bakery=bakery,
                    slug=slugify(category_name),
                    defaults={"name": category_name, "sort_order": index},
                )[0],
            )
            discount = None
            if Decimal(str(product.get("discount", 0))) > 0:
                discount, _ = Discount.objects.get_or_create(
                    bakery=bakery,
                    name=f"{product['discount']}% Off",
                    discount_type=Discount.DiscountType.PERCENT,
                    value=Decimal(str(product["discount"])),
                    defaults={"tag": f"{product['discount']}% Off"},
                )
            menu_item, _ = MenuItem.objects.update_or_create(
                bakery=bakery,
                slug=slugify(product["name"]),
                defaults={
                    "category": categories[category_name],
                    "name": product["name"],
                    "description": product["description"],
                    "price": Decimal(str(product["price"])),
                    "rating": Decimal(str(product.get("rating", 0))),
                    "is_popular": product.get("isPopular", False),
                    "is_new": product.get("isNew", False),
                    "serves": product.get("serves", ""),
                },
            )
            menu_item.discounts.set([discount] if discount else [])
        self.stdout.write(self.style.SUCCESS("Seeded demo bakery: jeevan-bakery"))
