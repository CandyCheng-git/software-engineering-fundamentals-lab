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
| A08 | [SQL joins](notes/04-database/A08-sql-joins.md) | `INNER JOIN` keeps matching pairs; `LEFT JOIN` keeps every left-side row. Find unmatched customers with `LEFT JOIN` and `IS NULL` on the right-side non-null primary key. |
| A09 | Event loop | Finish synchronous code, then queued Promise microtasks, then eligible timer callbacks. |
| A10 | [async / await and errors](notes/05-javascript/A10-async-await.md) | Use sequential awaits when the next step needs the first result. `Promise.all` waits for independent operations; one rejection rejects the aggregate without cancelling the others. `allSettled` waits for every outcome. |
| A11 | Storage | State: page memory. sessionStorage: tab session. localStorage: across sessions, subject to browser policy. API calls transport data. |
| A12 | [N+1 queries](notes/04-database/A12-n-plus-one-queries.md) | One query for N orders, then one per customer read, gives 1 + N queries. Django `select_related` joins single-valued relations; `prefetch_related` batches related data, including multi-valued relations. |
| A13 | Frontend performance | Pagination reduces fetched data. Lazy loading delays resources. Virtualisation reduces rendered rows. Measure the bottleneck first. |
| A14 | URL to page | Typical fresh HTTPS flow: DNS → TCP/TLS → HTTP → HTML/CSS/JS → layout → paint. HTTP/3 uses QUIC. |
| A15 | Debugging 403 | Read the service error; check identity, permissions, and path. A 403 alone does not rule out credential problems. |

Worked examples and run commands are linked in the [README](README.md). Coverage and priorities are tracked in the [roadmap](ROADMAP.md).

## Still to expand

- HTTP status scenarios and a worked 403 investigation.
- Storage lifetimes, frontend performance, and the URL-to-page flow.

References: [Python Decimal](https://docs.python.org/3/library/decimal.html), [HTTP status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status), [SQL joins](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN), [JavaScript execution](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model).
