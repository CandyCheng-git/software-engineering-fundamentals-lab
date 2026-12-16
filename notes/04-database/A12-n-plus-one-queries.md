# A12: N+1 queries

I worked through this example to understand where the extra queries come from, and when to use `select_related` or `prefetch_related`.

It uses [A08's data](A08-sql-joins.md): Amy has orders 101 and 102, Ben has 103, and Cat has none. The page needs all three orders with their customer names.

## Why three orders can mean four queries

In this Django example, `Order.customer` is a ForeignKey to `Customer`, with `related_name="orders"` for the reverse relationship.

```python
for order in Order.objects.order_by("id"):
    print(order.id, order.customer.name)
```

Without preloading the customers, reading the data causes:

1. One query to fetch three orders.
2. One query for order 101's customer, Amy.
3. Another query for order 102's customer, Amy again.
4. One query for order 103's customer, Ben.

That is **1 order query + N customer queries**. Here, N is three orders, giving four queries. The two Order objects do not automatically share a customer cache.

## Orders with customers: select_related

```python
orders = Order.objects.select_related("customer").order_by("id")
for order in orders:
    print(order.id, order.customer.name)
```

A SQL JOIN fetches the customer fields with the orders: **one query** for this read. Each order has one customer, so `select_related` fits this direction. It supports ForeignKey and one-to-one relationships. [Django documentation](https://docs.djangoproject.com/en/6.0/ref/models/querysets/#select-related)

## Customers with their orders: prefetch_related

To list each customer and all their orders:

```python
customers = Customer.objects.prefetch_related("orders").order_by("id")
for customer in customers:
    print(customer.name, sorted(order.id for order in customer.orders.all()))
```

One query fetches customers; another fetches their orders in a batch. Python groups the orders by customer. This example uses **two queries**, returning Amy `[101, 102]`, Ben `[103]`, and Cat `[]`. `prefetch_related` supports multi-valued relationships as well as single-valued ones. [Django documentation](https://docs.djangoproject.com/en/6.0/ref/models/querysets/#prefetch-related)

| Read | Method | Queries in this example |
| --- | --- | --- |
| Orders with customer names | No preloading | 4 |
| Orders with customer names | `select_related("customer")` | 1 |
| Customers with their orders | No preloading | 4 |
| Customers with their orders | `prefetch_related("orders")` | 2 |

These counts are for fresh QuerySets reading all the sample data. Two queries is the result for this prefetch example; fetching more relationships can add queries. Calling `.filter(...)` instead of the prefetched `.all()` also issues a new query.

The point I need to get right is what happens when I read `order.customer.name`. Fetching the orders does not mean the customer names are already loaded. I need to count queries through the whole loop, including related fields; creating a QuerySet usually does not run it yet.

## Run it

Use Python 3.12+ and Django 6.0.x. From the repository root, create a virtual environment and install the example's dependency:

```text
python -m venv .venv
```

Activate it with `.venv\Scripts\Activate.ps1` in PowerShell, or `source .venv/bin/activate` in a POSIX shell. Then run:

```text
python -m pip install "Django>=6.0,<6.1"
python notes/04-database/n_plus_one_examples.py
```

The [script](n_plus_one_examples.py) creates the models and sample data in memory, so it runs without a separate Django project or database server. It uses `CaptureQueriesContext` to count the reads, leaving out setup queries.

The example was checked with Django 6.0.11: the counts were **4, 1, 4, 2**, and the data stayed the same after preloading. The script checks both the counts and the results when it runs.
