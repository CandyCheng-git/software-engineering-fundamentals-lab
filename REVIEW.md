# Quick Review

This table reminds me of the conditions behind each answer. The detailed notes hold the examples and records used to check them.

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
| A11 | [Storage](notes/06-frontend-browser/A11-storage.md) | Reload lost page memory but retained sessionStorage. Fresh tabs had separate sessions; localStorage was shared. Restoring a closed tab brought its old session back in this Chrome run. The whole browser was not restarted. |
| A12 | [N+1 queries](notes/04-database/A12-n-plus-one-queries.md) | Count the loop's related reads: three orders produced 1 + 3 queries. select_related and prefetch_related reduced counts to 1 and 2 in these examples, with the same data. Query latency was not compared. |
| A13 | [Frontend performance](notes/06-frontend-browser/A13-frontend-performance.md) | Client pagination reduced DOM/layout work but kept the full download. API pagination reduced this response size. Virtualisation reduced DOM rows while still fetching all data. Paint and FPS were not measured. |
| A14 | [URL to page](notes/06-frontend-browser/A14-url-to-page.md) | Requests can overlap; load does not mean application data or DOM updates are complete. Local HTTP/1.1, earlier public h2 and later IANA h3 were observed. SSL overlaps connection time. Local event origins aligned; HTTPS HAR/Timing values still differ. |
| A15 | Debugging 403 | Read the service error; check identity, permissions, and path. A 403 alone does not rule out credential problems. |

See the [README](README.md) for run commands and the [roadmap](ROADMAP.md) for evidence and remaining work.

## Still to work through

- HTTP status scenarios and a full 403 example.
- A11: browser restart, private browsing, other browsers, opener/duplicate-tab behaviour and storage failures.
- A12: broader datasets and relationships, SQL inspection and actual query latency.
- A13: paint, continuous-scroll FPS, memory, slow-network/CPU comparisons, lazy loading and accessibility. Comparison-time devicePixelRatio was not captured.
- A14: controlled cache tests, packet and rendering traces, and the unexplained HTTPS HAR/Timing difference.

References: [Python Decimal](https://docs.python.org/3/library/decimal.html), [HTTP status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status), [SQL joins](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN), [JavaScript execution](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model).
