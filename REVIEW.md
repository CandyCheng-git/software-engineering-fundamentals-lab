# Quick Review

All 15 topics have summaries: 6 have detailed explanations and code, 3 have partial coverage, and 6 currently have only summaries on this page. Coverage describes the notes, not learning progress.

| ID | Topic | Key point | Coverage | Folder / existing files | Suggested additions |
| --- | --- | --- | --- | --- | --- |
| A01 | Requirements | Define the input, output, and calculation base. A rate is not a fee. | Partial | [01-calculations](notes/01-calculations/): [TAX_EXERCISES.md](notes/01-calculations/TAX_EXERCISES.md) states inputs, outputs, and assumptions. | Break down inputs, outputs, assumptions, and boundaries. Use an example to distinguish the rate, fee, and calculation base. |
| A02 | Threshold and cap | Charge only the excess above the threshold, limited by the cap on the chargeable amount. | Detailed explanation and code | [01-calculations](notes/01-calculations/): Q1 in [TAX_EXERCISES.md](notes/01-calculations/TAX_EXERCISES.md) and [TAX_EXPLANATION.md](notes/01-calculations/TAX_EXPLANATION.md); `calculate_tax` in [tax_exercises.py](notes/01-calculations/tax_exercises.py). | No separate note needed for now; reuse Q1's threshold, cap, and worked examples. |
| A03 | Float precision | Binary floats approximate many decimals. For money, create values from original strings: `Decimal('0.1')`. | Detailed explanation and code | [A03 note](notes/02-python-numbers/A03-float-precision.md) and [python_numbers_examples.py](notes/02-python-numbers/python_numbers_examples.py). | Covered: float approximation, Decimal construction from strings versus floats, and a connection to tax Q1. |
| A04 | Rounding | `quantize` produces an amount under an agreed rule; `isclose` returns a tolerance comparison. | Detailed explanation and code | [A04 note](notes/02-python-numbers/A04-rounding.md) and [python_numbers_examples.py](notes/02-python-numbers/python_numbers_examples.py). | Covered: HALF_UP/HALF_EVEN, positive and negative midpoints, rounding stages, near-zero tolerance, and the `2.675` float example. |
| A05 | HTTP status | 200: success; 401: valid credentials required; 403: refused; 404: not found; 422: unprocessable content; 500: server error. | Summary only | [03-http-debugging](notes/03-http-debugging/): folder created; detailed notes pending. | Add request/response scenarios, especially for 401, 403, and 422; link to the A15 debugging workflow. |
| A06 | Progressive rates | Calculate each tier separately, then add them. The highest rate applies only to its own tier. | Detailed explanation and code | [01-calculations](notes/01-calculations/): Q2 in [TAX_EXERCISES.md](notes/01-calculations/TAX_EXERCISES.md) and [TAX_EXPLANATION.md](notes/01-calculations/TAX_EXPLANATION.md); `income_tax` in [tax_exercises.py](notes/01-calculations/tax_exercises.py). | No separate note needed for now; tier calculations, accumulated tax, and boundary examples are covered. |
| A07 | Levy | Multiply the stated base by the levy rate, then add it to the other charges. | Detailed explanation and code | [01-calculations](notes/01-calculations/): Q3 in [TAX_EXERCISES.md](notes/01-calculations/TAX_EXERCISES.md) and [TAX_EXPLANATION.md](notes/01-calculations/TAX_EXPLANATION.md); `total_tax` in [tax_exercises.py](notes/01-calculations/tax_exercises.py). | No separate note needed for now; reuse Q3's full-salary calculation base and function reuse example. |
| A08 | SQL joins | `LEFT JOIN` keeps every left-side row. A missing match has NULL right-side fields; check with `IS NULL`. | Summary only | [04-database](notes/04-database/): folder created; detailed notes pending. | Use two small tables to compare `INNER JOIN` and `LEFT JOIN` results, then find unmatched rows with `IS NULL`. |
| A09 | Event loop | Finish synchronous code, then queued Promise microtasks, then eligible timer callbacks. | Detailed explanation and code | [05-javascript](notes/05-javascript/): [JAVASCRIPT_DELAY_EXERCISES.md](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) and [javascript_delay_exercises.js](notes/05-javascript/javascript_delay_exercises.js). | No separate note needed for now; the call stack, microtasks, timers, and output order are covered. |
| A10 | async / await | `await` pauses its async function. Independent requests can use `Promise.all`; this is not parallel CPU execution. | Partial | [05-javascript](notes/05-javascript/): [JAVASCRIPT_DELAY_EXERCISES.md](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) has an `await` example and a brief introduction to `Promise.all`. | Compare sequential awaits with starting independent requests together; show `Promise.all` results and error handling. |
| A11 | Storage | State: page memory. sessionStorage: tab session. localStorage: across sessions, subject to browser policy. API calls transport data. | Summary only | [06-frontend-browser](notes/06-frontend-browser/): folder created; detailed notes pending. | Compare state, sessionStorage, and localStorage use cases and behaviour after refreshing, closing a tab, and reopening the browser. |
| A12 | N+1 queries | Batch related data on the server. Django `select_related` uses joins; `prefetch_related` uses extra batch queries. | Summary only | [04-database](notes/04-database/): folder created; detailed notes pending. | Demonstrate N+1 through query counts; compare `select_related`, `prefetch_related`, and suitable relationship types. |
| A13 | Frontend performance | Pagination reduces fetched data. Lazy loading delays resources. Virtualisation reduces rendered rows. Measure the bottleneck first. | Partial | [06-frontend-browser](notes/06-frontend-browser/); [JAVASCRIPT_DELAY_EXERCISES.md](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) explains main-thread blocking. | Measure network, JavaScript, and rendering bottlenecks; compare pagination, lazy loading, and virtualisation. |
| A14 | URL to page | Typical fresh HTTPS flow: DNS → TCP/TLS → HTTP → HTML/CSS/JS → layout → paint. HTTP/3 uses QUIC. | Summary only | [06-frontend-browser](notes/06-frontend-browser/): folder created; detailed notes pending. | Draw the URL-to-page flow and explain DNS, connections, HTTP, resource loading, and rendering. |
| A15 | Debugging 403 | Read the service error; check identity, permissions, and path. 403 alone does not rule out credential problems. | Summary only | [03-http-debugging](notes/03-http-debugging/): folder created; detailed notes pending. | Work through response/service errors, identity, permissions, and resource paths; link back to A05. |

A03 + A04 are complete. Next writing order: A08 → A05 + A15 → A10 → A01, A11, A12, A13, A14. Use this structure: question → correct answer → reason → small example → common mistake.

## Practical Programming Examples

These are fictional service fees:

- **Cap:** 11,000 amount, 10,000 threshold, 2,000 chargeable cap, 10% rate → fee **100**.
- **Tiers:** first 1,000 free, next 4,000 at 5%, remainder at 10%. At 7,500 → 200 + 250 = **450**.
- **Levy:** 2% of 7,500 = **150**. Total charges = 450 + 150 = **600**.

See [Tax Exercises](notes/01-calculations/TAX_EXERCISES.md), [Tax Explanations](notes/01-calculations/TAX_EXPLANATION.md), and [tax_exercises.py](notes/01-calculations/tax_exercises.py) for the questions, answers, explanations, and runnable examples.

For this JavaScript example, the output is **1, 4, 3, 2**:

```javascript
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);
```

See [JavaScript Delay Exercises](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) for the question, its answer, an explanation, and a runnable example.

References / Review Resources: [Python Decimal](https://docs.python.org/3/library/decimal.html), [HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status), [SQL joins](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN), [JavaScript execution](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model).
