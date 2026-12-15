# Quick Review

| ID | Topic | Key point |
| --- | --- | --- |
| A01 | Requirements | Define the input, output, and calculation base. A rate is not a fee. |
| A02 | Threshold and cap | Charge only the excess above the threshold, limited by the cap on the chargeable amount. |
| A03 | Float precision | Binary floats approximate many decimals. For money, create values from strings: `Decimal('0.1')`. |
| A04 | Rounding | Use Decimal `quantize` for money, with an agreed rounding rule. Use `isclose` for a tolerance check. |
| A05 | HTTP status | 200: success; 401: valid credentials required; 403: refused; 404: not found; 422: unprocessable content; 500: server error. |
| A06 | Progressive rates | Calculate each tier separately, then add them. The highest rate applies only to its own tier. |
| A07 | Levy | Multiply the stated base by the levy rate, then add it to the other charges. |
| A08 | SQL joins | `LEFT JOIN` keeps every left-side row. A missing match has NULL right-side fields; check with `IS NULL`. |
| A09 | Event loop | Finish synchronous code, then queued Promise microtasks, then eligible timer callbacks. |
| A10 | async / await | `await` pauses its async function. Independent requests can use `Promise.all`; this is not parallel CPU execution. |
| A11 | Storage | State: page memory. sessionStorage: tab session. localStorage: across sessions, subject to browser policy. API calls transport data. |
| A12 | N+1 queries | Batch related data on the server. Django `select_related` uses joins; `prefetch_related` uses extra batch queries. |
| A13 | Frontend performance | Pagination reduces fetched data. Lazy loading delays resources. Virtualisation reduces rendered rows. Measure the bottleneck first. |
| A14 | URL to page | Typical fresh HTTPS flow: DNS → TCP/TLS → HTTP → HTML/CSS/JS → layout → paint. HTTP/3 uses QUIC. |
| A15 | Debugging 403 | Read the service error; check identity, permissions, and path. 403 alone does not rule out credential problems. |

## Small Examples

These are fictional service fees:

- **Cap:** 11,000 amount, 10,000 threshold, 2,000 chargeable cap, 10% rate → fee **100**.
- **Tiers:** first 1,000 free, next 4,000 at 5%, remainder at 10%. At 7,500 → 200 + 250 = **450**.
- **Levy:** 2% of 7,500 = **150**. Total charges = 450 + 150 = **600**.

For this JavaScript example, the output is **1, 4, 3, 2**:

```javascript
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);
```

See [JavaScript Delay Exercises](JAVASCRIPT_DELAY_EXERCISES.md) for the question, its answer, an explanation, and a runnable example.

References: [Python Decimal](https://docs.python.org/3/library/decimal.html), [HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status), [SQL joins](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN), [JavaScript execution](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model).
