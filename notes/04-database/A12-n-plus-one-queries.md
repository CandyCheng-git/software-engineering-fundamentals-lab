# A12: N+1 queries

Calling N+1 "a query inside a loop" was not enough for me to explain this example. I counted each read for three orders, checked where the customer queries happened, and compared `select_related` with `prefetch_related`.

I also checked the returned data. Fewer queries would not be a useful fix if an order disappeared.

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

## 2026-12-16: repeat run and saved output

The earlier notes had a result table, but no separate full output or screenshots. I reran the same script in the existing Python environment and saved the process output, source and timestamps. The queries and expected results were unchanged.

| Item | Recorded value |
| --- | --- |
| Start, Sydney (AEDT, UTC+11) | **2026-12-16 22:45:49.884** |
| End, Sydney | **2026-12-16 22:45:51.136** |
| Start / end, UTC | `2026-12-16T11:45:49.884Z` / `2026-12-16T11:45:51.136Z` |
| Environment | Windows, Python **3.12.14**, SQLite **3.53.1**, Django **6.0.11** |
| Data | Fresh in-memory SQLite; three customers and three orders |
| Exit code | **0** |
| stderr | Empty, **0 bytes** |

This run executed the script from the local private-notes folder. The copied [run record](evidence/2026-12-16-english-retest/run-record.json) retains its original executable, arguments, working directory and hashes. Those paths describe the recorded run; the commands above run the copy in this repository.

### Complete stdout

These are all five output lines. The original [stdout.txt](evidence/2026-12-16-english-retest/stdout.txt) and empty [stderr.txt](evidence/2026-12-16-english-retest/stderr.txt) are included unchanged.

```text
Django 6.0.11
Orders: plain: 4 queries; [(101, 'Amy'), (102, 'Amy'), (103, 'Ben')]
Orders: select_related: 1 queries; [(101, 'Amy'), (102, 'Amy'), (103, 'Ben')]
Customers: plain: 4 queries; [('Amy', [101, 102]), ('Ben', [103]), ('Cat', [])]
Customers: prefetch_related: 2 queries; [('Amy', [101, 102]), ('Ben', [103]), ('Cat', [])]
```

Orders with customers went from **4 queries to 1**; customers with orders went from **4 to 2**. The returned data stayed the same, including both Amy orders and Cat's empty list. Each case checks counts and results, and the process completed without an AssertionError.

### Original screenshots

Chrome displayed the saved text files over localhost. The viewer served the recorded files without rerunning Python. These are screenshots of **saved process output, not a live terminal**.

The complete run record was captured at **22:48:13 Sydney time**:

![Saved run record with complete stdout and stderr status](evidence/2026-12-16-english-retest/01-complete-run-record.jpg)

The raw stdout file was captured at **22:48:34**:

![Complete raw stdout](evidence/2026-12-16-english-retest/02-raw-stdout.jpg)

Both are original JPEG window captures at 150% zoom, without cropping or added text. The execution was at 22:45; the images were saved later at 22:48. [Image metadata](evidence/2026-12-16-english-retest/screenshots.json) records filenames, times and SHA-256 hashes.

### What I checked more carefully

I went back to the scope of `CaptureQueriesContext`: it wraps the whole read loop, including `order.customer.name`. Counting only the construction of the QuerySet would miss the related reads.

Amy appears on two orders, but the ordinary loop still makes 1 + 3 queries, not 1 + 2 for two unique customers. Each Order object performs its own related read. The preloaded version returns all three orders while avoiding those extra queries.

The rerun agreed with the earlier result. The wording I needed to tighten was "preloading is faster": this run established fewer queries and matching data, but did not measure how much faster a real page would be. One query for select_related and two for prefetch_related are the results for these relationships and these reads.

### What this run did not test

There was one run on the same small dataset. I have not tested an entirely empty dataset, a larger N, nullable foreign keys, many-to-many relations, deeper prefetching, filtering after prefetch, or QuerySet reuse and caching. Cat having no orders is covered; an entirely empty dataset is not.

I did not save individual SQL statements or EXPLAIN plans, measure per-query latency or memory, or test PostgreSQL, MySQL, a production database or concurrent load. The **1,252 ms** process duration includes Python startup, table creation, data setup and all four cases. It is not a before-and-after query-speed measurement.

### Files kept with the run

- [Complete transcript](evidence/2026-12-16-english-retest/run-transcript.txt), including environment and timestamps.
- [Recorded source](evidence/2026-12-16-english-retest/source/n_plus_one_examples.py).
- [Capture script](evidence/2026-12-16-english-retest/capture-run.cjs), which saves stdout and stderr separately and refuses to overwrite an existing run.
- [Saved-output viewer](evidence/2026-12-16-english-retest/view-output.cjs), used to display the files for screenshots.

The original result table and this repeat-run bundle are kept separately.
