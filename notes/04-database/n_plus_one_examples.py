"""A12: measure Django relation reads in a standalone in-memory database.

Requires Python 3.12+ and Django 6.0.x; see A12-n-plus-one-queries.md.
"""

import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()

from django.db import connection, models
from django.test.utils import CaptureQueriesContext


class Customer(models.Model):
    name = models.CharField(max_length=50)

    class Meta:
        app_label = "join_demo"
        db_table = "customers"


class Order(models.Model):
    customer = models.ForeignKey(
        Customer, on_delete=models.CASCADE, related_name="orders"
    )

    class Meta:
        app_label = "join_demo"
        db_table = "orders"
        ordering = ["id"]


def read_orders(queryset):
    return [(order.id, order.customer.name) for order in queryset]


def read_customers(queryset):
    return [
        (customer.name, sorted(order.id for order in customer.orders.all()))
        for customer in queryset
    ]


def main() -> None:
    try:
        with connection.schema_editor() as editor:
            editor.create_model(Customer)
            editor.create_model(Order)
        Customer.objects.bulk_create([
            Customer(id=1, name="Amy"),
            Customer(id=2, name="Ben"),
            Customer(id=3, name="Cat"),
        ])
        Order.objects.bulk_create([
            Order(id=101, customer_id=1),
            Order(id=102, customer_id=1),
            Order(id=103, customer_id=2),
        ])

        order_rows = [(101, "Amy"), (102, "Amy"), (103, "Ben")]
        customer_rows = [("Amy", [101, 102]), ("Ben", [103]), ("Cat", [])]
        cases = [
            ("Orders: plain", Order.objects.order_by("id"), read_orders, 4, order_rows),
            (
                "Orders: select_related",
                Order.objects.select_related("customer").order_by("id"),
                read_orders, 1, order_rows,
            ),
            (
                "Customers: plain", Customer.objects.order_by("id"),
                read_customers, 4, customer_rows,
            ),
            (
                "Customers: prefetch_related",
                Customer.objects.prefetch_related("orders").order_by("id"),
                read_customers, 2, customer_rows,
            ),
        ]
        print(f"Django {django.get_version()}")
        for label, queryset, read, expected_count, expected_rows in cases:
            # Include iteration and related-field access, excluding setup.
            with CaptureQueriesContext(connection) as queries:
                rows = read(queryset)
            print(f"{label}: {len(queries)} queries; {rows}")
            if rows != expected_rows or len(queries) != expected_count:
                raise AssertionError(f"Unexpected results or query count: {label}")
    finally:
        connection.close()


if __name__ == "__main__":
    main()
