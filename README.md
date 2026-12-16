# Software Engineering Fundamentals Lab

My notes and small examples from revisiting software engineering fundamentals. I am working through the details, correcting gaps in my understanding, and checking the explanations against code and documentation.

[Quick review](REVIEW.md) covers 15 topics, including calculations, Python numbers, HTTP, SQL, JavaScript, and browser behaviour. Detailed notes are available for:

| Topic | Notes | Runnable example |
| --- | --- | --- |
| Business requirements and RADIO | [Requirements checklist and template](notes/00-requirements/RADIO.md) | — |
| Thresholds, caps, progressive rates, and levy | [Tax exercises and explanations](notes/01-calculations/TAX_EXERCISES.md) | [tax_exercises.py](notes/01-calculations/tax_exercises.py) |
| Float precision and Decimal inputs | [Float precision](notes/02-python-numbers/A03-float-precision.md) | [python_numbers_examples.py](notes/02-python-numbers/python_numbers_examples.py) |
| Rounding rules and tolerance comparisons | [Rounding](notes/02-python-numbers/A04-rounding.md) | Same Python numbers example |
| INNER JOIN, LEFT JOIN, and unmatched rows | [A08: SQL joins](notes/04-database/A08-sql-joins.md) | [sql_joins_examples.py](notes/04-database/sql_joins_examples.py) |
| N+1 queries and relation loading | [A12: N+1 queries](notes/04-database/A12-n-plus-one-queries.md) | [n_plus_one_examples.py](notes/04-database/n_plus_one_examples.py) (Django) |
| Event loop and async / await | [JavaScript delay exercise](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) | [javascript_delay_exercises.js](notes/05-javascript/javascript_delay_exercises.js) |
| A10: login, shopping, and async requests | [Sequential await, Promise.all, and errors](notes/05-javascript/A10-async-await.md) | [async_await_examples.js](notes/05-javascript/async_await_examples.js) |

Run these examples from the repository root with Python 3 or Node.js; no extra packages are needed:

```text
python notes/01-calculations/tax_exercises.py
python notes/02-python-numbers/python_numbers_examples.py
python notes/04-database/sql_joins_examples.py
node notes/05-javascript/javascript_delay_exercises.js
node notes/05-javascript/async_await_examples.js
```

The N+1 example needs Python 3.12+ and Django 6.0.x. Its installation and run commands are in [A12](notes/04-database/A12-n-plus-one-queries.md#run-it).

Both database examples use fresh in-memory SQLite databases. The N+1 script measures query counts and checks the results.

The tax examples use simplified exercise rules. The scripts are demonstrations rather than a full automated test suite. See the [roadmap](ROADMAP.md) for coverage and remaining topics.
