# A08: SQL joins

I used two small tables to work through which rows each JOIN keeps. Writing out the results makes it easier to check my understanding.

`customers`:

| id | name |
| --- | --- |
| 1 | Amy |
| 2 | Ben |
| 3 | Cat |

`orders`:

| id | customer_id |
| --- | --- |
| 101 | 1 |
| 102 | 1 |
| 103 | 2 |

Match `customers.id` to `orders.customer_id`. Amy has two orders, Ben has one, and Cat has none. Below, `c` and `o` are table aliases.

## INNER JOIN: keep matching pairs

```sql
SELECT c.name, o.id AS order_id
FROM customers AS c
INNER JOIN orders AS o ON c.id = o.customer_id
ORDER BY c.id, o.id;
```

| name | order_id |
| --- | --- |
| Amy | 101 |
| Amy | 102 |
| Ben | 103 |

Cat has no match, so she is absent. Amy appears twice because she has two matching orders.

## LEFT JOIN: keep every customer

```sql
SELECT c.name, o.id AS order_id
FROM customers AS c
LEFT JOIN orders AS o ON c.id = o.customer_id
ORDER BY c.id, o.id;
```

| name | order_id |
| --- | --- |
| Amy | 101 |
| Amy | 102 |
| Ben | 103 |
| Cat | NULL |

Here, `customers` is the left table. Cat stays in the result with NULL right-side fields. Three customers produce four rows because Amy matches two orders.

This is the detail I need to remember: keeping every customer does not mean getting exactly one row per customer.

## Find customers without orders

```sql
SELECT c.id, c.name
FROM customers AS c
LEFT JOIN orders AS o ON c.id = o.customer_id
WHERE o.id IS NULL
ORDER BY c.id;
```

The only result is `(3, 'Cat')`. The filter keeps the unmatched row from the LEFT JOIN.

`orders.id` is a non-null primary key in this example, so NULL means no order matched. Checking a nullable field could also include matched orders whose field is empty. Use `IS NULL` to check for NULL.

## Run it

From the repository root, using Python 3 with SQLite support; no extra packages:

```text
python notes/04-database/sql_joins_examples.py
```

The [script](sql_joins_examples.py) creates the tables in memory, runs these queries, and prints their results. SQLite displays SQL NULL as Python `None`.

Reference: [PostgreSQL joins](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN). Next: [A12: N+1 queries](A12-n-plus-one-queries.md).
