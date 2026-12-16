# Notes roadmap

I am revisiting these topics to fill gaps in my understanding. For each one, I want to be able to explain the idea and check it with a small example. [REVIEW.md](REVIEW.md) has the short summaries; [README.md](README.md) links the notes and scripts.

## Current coverage

| Topics | Available now |
| --- | --- |
| A01: requirements | [RADIO checklist and requirements template](notes/00-requirements/RADIO.md) |
| A02, A06, A07: calculation rules | [Worked tax exercises](notes/01-calculations/TAX_EXERCISES.md) and a Python demonstration |
| A03, A04: Python numbers | Notes on [float precision](notes/02-python-numbers/A03-float-precision.md) and [rounding](notes/02-python-numbers/A04-rounding.md), with a Python demonstration |
| A08: SQL joins | [Two sample tables, three queries, and result tables](notes/04-database/A08-sql-joins.md), with a runnable SQLite demonstration |
| A09: event loop | [Event loop example and async / await basics](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md), with a runnable example |
| A10: async / await | [Numbers, login, and shopping requests](notes/05-javascript/A10-async-await.md), with ten runnable demos |
| A12: N+1 queries | [Query counts and Django relation loading](notes/04-database/A12-n-plus-one-queries.md), with a standalone measurement script |
| A05, A11, A13, A14, A15 | Summaries in REVIEW.md; detailed examples still to add |

## A08 and A12

The English notes and scripts now use the same customer and order data. A08 helped me work through why a LEFT JOIN can return more rows than the left table. For A12, I traced the extra customer queries and compared the counts before and after preloading.

The installation command for Django is in A12, alongside the run instructions.

Verified on 2026-12-16 with Python 3.12.14, SQLite 3.53.1, and Django 6.0.11:

- A08 returned three INNER JOIN rows, four LEFT JOIN rows, and Cat as the only unmatched customer.
- A12 returned matching data before and after preloading, with query counts of **4, 1, 4, 2** in script order. The script checks these counts and results on each run.

## A10

[A10](notes/05-javascript/A10-async-await.md) starts with numbers, then uses login and shopping requests to explain sequential awaits, Promise.all, errors, and allSettled. Nine Mermaid diagrams show the matching code. The [script](notes/05-javascript/async_await_examples.js) runs ten demos using timers, with no API calls or extra packages.

Verified on 2026-12-16 with Node.js v24.24.0 and `--unhandled-rejections=strict`. All ten demos completed with exit code 0. The await and Promise.all number examples printed **1 → 3 → 4 → 2**; allSettled printed **1 → 3 → 2 → 4**. A failed login skipped the order request, a failed stock request left the product request running, and a failed recommendation request kept the cart result.

## Next topics

- A05 and A15: HTTP status scenarios and a worked 403 investigation.
- A11: storage lifetimes with a browser example.
- A13: pagination, lazy loading, and virtualisation with a measured bottleneck.
- A14: a worked URL-to-page flow.

I still need to work through the examples above; the review summaries are only a starting point.
