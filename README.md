# Software Engineering Fundamentals Lab

Notes and small examples for reviewing software engineering fundamentals.

[Quick review](REVIEW.md) covers 15 topics, including calculations, Python numbers, HTTP, SQL, JavaScript, and browser behaviour. Detailed notes are available for:

| Topic | Notes | Runnable example |
| --- | --- | --- |
| Business requirements and RADIO | [Requirements checklist and template](notes/00-requirements/RADIO.md) | — |
| Thresholds, caps, progressive rates, and levy | [Tax exercises and explanations](notes/01-calculations/TAX_EXERCISES.md) | [tax_exercises.py](notes/01-calculations/tax_exercises.py) |
| Float precision and Decimal inputs | [Float precision](notes/02-python-numbers/A03-float-precision.md) | [python_numbers_examples.py](notes/02-python-numbers/python_numbers_examples.py) |
| Rounding rules and tolerance comparisons | [Rounding](notes/02-python-numbers/A04-rounding.md) | Same Python numbers example |
| Event loop and async / await | [JavaScript delay exercise](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) | [javascript_delay_exercises.js](notes/05-javascript/javascript_delay_exercises.js) |

Run from the repository root with Python 3 or Node.js; no extra packages are needed:

```text
python notes/01-calculations/tax_exercises.py
python notes/02-python-numbers/python_numbers_examples.py
node notes/05-javascript/javascript_delay_exercises.js
```

The tax examples use simplified exercise rules. The scripts print demonstrations; they are not an automated test suite.
