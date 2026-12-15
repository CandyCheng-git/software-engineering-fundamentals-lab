# Quick Review

| ID | Topic | Key point |
| --- | --- | --- |
| A01 | Requirements | Define inputs, outputs, assumptions, and boundaries. A rate is not a fee; identify the amount it applies to. |
| A02 | Threshold and cap | Charge only the excess above the threshold, limited by the cap on the chargeable amount. |
| A03 | Float precision | Binary floats approximate many decimals. Preserve decimal money inputs with `Decimal` values built from original strings. |
| A04 | Rounding | `quantize` produces an amount under a rounding rule; `isclose` checks whether values are within a tolerance. |
| A05 | HTTP status | 200: success; 401: valid credentials required; 403: refused; 404: not found; 422: unprocessable content; 500: server error. |
| A06 | Progressive rates | Calculate each tier separately, then add them. The highest rate applies only to its own tier. |
| A07 | Levy | Multiply the stated base by the levy rate, then add it to the other charges. |
| A08 | SQL joins | `LEFT JOIN` keeps every left-side row. A missing match has NULL right-side fields; check with `IS NULL` on a right-side column that cannot be NULL in a matched row. |
| A09 | Event loop | Finish synchronous code, then queued Promise microtasks, then eligible timer callbacks. |
| A10 | async / await | `await` pauses its async function. Independent requests can use `Promise.all`; this is not parallel CPU execution. |
| A11 | Storage | State: page memory. sessionStorage: tab session. localStorage: across sessions, subject to browser policy. API calls transport data. |
| A12 | N+1 queries | Batch related data on the server. Django `select_related` uses joins; `prefetch_related` uses extra batch queries. |
| A13 | Frontend performance | Pagination reduces fetched data. Lazy loading delays resources. Virtualisation reduces rendered rows. Measure the bottleneck first. |
| A14 | URL to page | Typical fresh HTTPS flow: DNS → TCP/TLS → HTTP → HTML/CSS/JS → layout → paint. HTTP/3 uses QUIC. |
| A15 | Debugging 403 | Read the service error; check identity, permissions, and path. A 403 alone does not rule out credential problems. |

Worked examples and run commands are linked in the [README](README.md).

## Still to expand

- SQL joins with sample tables, then N+1 query counts.
- HTTP status scenarios and a worked 403 investigation.
- Sequential awaits versus concurrent requests, storage lifetimes, frontend performance, and the URL-to-page flow.

References: [Python Decimal](https://docs.python.org/3/library/decimal.html), [HTTP status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status), [SQL joins](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN), [JavaScript execution](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model).
