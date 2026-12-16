# Software Engineering Fundamentals Lab

Some of my earlier explanations gave the general idea but left out conditions. "Pagination reduces data" needed a distinction between server and client pagination; "tab session" did not explain a reload or a restored tab.

I am working through those gaps with small examples. I write down the expected behaviour, compare it with the output or browser readings, and revise the explanation where it falls short. In the list experiment, client pagination kept the same download size but reduced DOM work. Both parts belong in the explanation.

These notes keep the steps, results and corrections together. Unexplained results stay visible, including the HAR/Timing difference in A14. The remaining tests are listed rather than treated as completed.

[Quick review](REVIEW.md) covers 15 topics. Detailed notes and runnable examples are available for:

| Topic | Notes | Runnable example |
| --- | --- | --- |
| Business requirements and RADIO | [Requirements checklist and template](notes/00-requirements/RADIO.md) | — |
| Thresholds, caps, progressive rates and levy | [Tax exercises](notes/01-calculations/TAX_EXERCISES.md) | [tax_exercises.py](notes/01-calculations/tax_exercises.py) |
| Float precision and Decimal inputs | [Float precision](notes/02-python-numbers/A03-float-precision.md) | [python_numbers_examples.py](notes/02-python-numbers/python_numbers_examples.py) |
| Rounding and tolerance comparisons | [Rounding](notes/02-python-numbers/A04-rounding.md) | Same Python numbers example |
| INNER JOIN, LEFT JOIN and unmatched rows | [A08: SQL joins](notes/04-database/A08-sql-joins.md) | [sql_joins_examples.py](notes/04-database/sql_joins_examples.py) |
| N+1 queries and relation loading | [A12: N+1 queries](notes/04-database/A12-n-plus-one-queries.md) | [n_plus_one_examples.py](notes/04-database/n_plus_one_examples.py), with Django |
| Event loop and async / await | [JavaScript delay exercise](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) | [javascript_delay_exercises.js](notes/05-javascript/javascript_delay_exercises.js) |
| Login, shopping and async requests | [A10: sequential await, Promise.all and errors](notes/05-javascript/A10-async-await.md) | [async_await_examples.js](notes/05-javascript/async_await_examples.js) |
| Storage lifetimes and API persistence | [A11: storage](notes/06-frontend-browser/A11-storage.md) | [Demo page](notes/06-frontend-browser/storage-demo/index.html) and [server](notes/06-frontend-browser/storage-demo/server.js) |
| Download size and list work | [A13: frontend performance](notes/06-frontend-browser/A13-frontend-performance.md) | [List demo](notes/06-frontend-browser/performance-demo/index.html) and [server](notes/06-frontend-browser/performance-demo/server.js) |
| Requests, protocol and page milestones | [A14: URL to page](notes/06-frontend-browser/A14-url-to-page.md) | [Loading demo](notes/06-frontend-browser/url-to-page-demo/index.html) and [server](notes/06-frontend-browser/url-to-page-demo/server.js) |

## Run the examples

From the repository root, with Python 3 or Node.js and no extra packages:

```text
python notes/01-calculations/tax_exercises.py
python notes/02-python-numbers/python_numbers_examples.py
python notes/04-database/sql_joins_examples.py
node notes/05-javascript/javascript_delay_exercises.js
node notes/05-javascript/async_await_examples.js
```

A12 needs Python 3.12+ and Django 6.0.x; see its [installation and run commands](notes/04-database/A12-n-plus-one-queries.md#run-it). Both database examples use fresh in-memory SQLite databases. The N+1 script checks query counts and returned data.

For a browser demo, start its server, then open the matching URL. Stop the server with Ctrl+C.

| Demo | Command | URL |
| --- | --- | --- |
| A11 | `node notes/06-frontend-browser/storage-demo/server.js` | [127.0.0.1:8765/index.html](http://127.0.0.1:8765/index.html) |
| A13 | `node notes/06-frontend-browser/performance-demo/server.js` | [127.0.0.1:8766/index.html](http://127.0.0.1:8766/index.html) |
| A14 | `node notes/06-frontend-browser/url-to-page-demo/server.js` | [127.0.0.1:8767/index.html](http://127.0.0.1:8767/index.html) |

## Recorded tests and screenshots

The recorded runs took place on **2026-12-16–17, Australia/Sydney time**. Their files were copied into this local repository on 2026-12-17. Copying the evidence is not a new browser test: the original timestamps, images, output and source snapshots are retained.

| Topic | Evidence | Result or limit |
| --- | --- | --- |
| A11 | [Observations and 13 images](notes/06-frontend-browser/storage-demo/evidence/2026-12-16-english-retest/observations.json) | Reload retained sessionStorage; fresh and restored tabs behaved differently. Full browser restart was not tested. |
| A12 | [Complete output](notes/04-database/evidence/2026-12-16-english-retest/run-transcript.txt), [run record](notes/04-database/evidence/2026-12-16-english-retest/run-record.json), [2 images](notes/04-database/evidence/2026-12-16-english-retest/screenshots.json) | Counts 4, 1, 4, 2 with matching data. Images show saved output, not a live terminal. |
| A13 | [Complete samples](notes/06-frontend-browser/performance-demo/evidence/2026-12-16-english-retest/results.json), [run record](notes/06-frontend-browser/performance-demo/evidence/2026-12-16-english-retest/run-record.json), [9 images](notes/06-frontend-browser/performance-demo/evidence/2026-12-16-english-retest/screenshots.json) | Client pagination reduced DOM + layout, not body size. Paint and continuous-scroll FPS were not measured. |
| A14 | [Run record](notes/06-frontend-browser/url-to-page-demo/evidence/2026-12-16-english-retest/run-record.json), [8 images](notes/06-frontend-browser/url-to-page-demo/evidence/2026-12-16-english-retest/screenshots.json), [local HAR](notes/06-frontend-browser/url-to-page-demo/evidence/2026-12-16-english-retest/local-network.har), [HTTPS HAR](notes/06-frontend-browser/url-to-page-demo/evidence/2026-12-16-english-retest/https-iana.har) | Local HTTP/1.1 and IANA h3. Load ended before the order DOM update; HTTPS HAR/Timing values still differ. |

There are **32 original screenshots**. The [copy manifest](notes/evidence-import-2026-12-17.json) records the imported file hashes. Historical working-directory paths inside raw records describe where the runs happened; they are not paths required to run this checkout. Each demo now maintains one index.html. The server serves /, /index.html and the recorded /index.en.html URL from that file; archived source files are unchanged.

The tax rules are simplified exercises. These demos do not form a complete test suite. See the [roadmap](ROADMAP.md) for what remains.
