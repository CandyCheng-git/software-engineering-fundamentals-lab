# Notes roadmap

This page tracks which examples I have worked through, what changed in the explanation, and what I still need to investigate. [REVIEW.md](REVIEW.md) has short reminders; [README.md](README.md) links the notes, scripts and evidence.

## Current coverage

| Topics | Available now |
| --- | --- |
| A01: requirements | [RADIO checklist and requirements template](notes/00-requirements/RADIO.md) |
| A02, A06, A07: calculation rules | [Tax exercises](notes/01-calculations/TAX_EXERCISES.md) and Python example |
| A03, A04: Python numbers | [Float precision](notes/02-python-numbers/A03-float-precision.md), [rounding](notes/02-python-numbers/A04-rounding.md) and Python example |
| A08: SQL joins | [Sample tables, queries and results](notes/04-database/A08-sql-joins.md), with SQLite example |
| A09: event loop | [Event loop and async / await basics](notes/05-javascript/JAVASCRIPT_DELAY_EXERCISES.md) |
| A10: async / await | [Numbers, login and shopping requests](notes/05-javascript/A10-async-await.md), with ten demos |
| A11: storage | [Reloads, independent tabs and restored sessions](notes/06-frontend-browser/A11-storage.md), with browser demo and observations |
| A12: N+1 queries | [Query counts and relation loading](notes/04-database/A12-n-plus-one-queries.md), with complete saved output |
| A13: frontend performance | [Four list modes and measured work](notes/06-frontend-browser/A13-frontend-performance.md), with complete samples |
| A14: URL to page | [Network flow, protocols and milestones](notes/06-frontend-browser/A14-url-to-page.md), with HARs and original panels |
| A05, A15 | Review summaries only; worked examples still to add |

## A08 and A12

Both examples use the same customers and orders. A08 helped me work through why a LEFT JOIN can return more rows than the left table. In A12, I followed the reads through the loop rather than counting only the initial order query.

Checked on 2026-12-16 with Python 3.12.14, SQLite 3.53.1 and Django 6.0.11:

- A08 returned three INNER JOIN rows, four LEFT JOIN rows, and Cat as the only unmatched customer.
- A12 returned matching data with query counts **4, 1, 4, 2** in script order.

The A12 repeat run at **22:45:49.884–22:45:51.136 Sydney** saved complete stdout, empty stderr and exit code 0. It confirms counts and data for a small dataset, not a speed improvement. The two screenshots display those saved files.

## A10

[A10](notes/05-javascript/A10-async-await.md) starts with numbers, then uses login and shopping requests for sequential awaits, Promise.all, errors and allSettled. Nine Mermaid diagrams match the [timer-based script](notes/05-javascript/async_await_examples.js).

Checked on 2026-12-16 with Node.js v24.24.0 and --unhandled-rejections=strict. All ten demos completed with exit code 0. The await and Promise.all number examples printed **1 → 3 → 4 → 2**; allSettled printed **1 → 3 → 2 → 4**. Login failure skipped the order request; stock failure left the product request running; recommendation failure kept the cart result.

## Corrections checked in the browser

**A11:** "Tab session" needed an explanation of reload, a fresh tab and restoring a closed tab. Reload retained the session value; a fresh tab had none; restoring the old tab brought its value back. A storage event and a refreshed UI were also separate observations.

**A13:** Client pagination kept the body at **748,946 bytes** but reduced the repeat run's DOM + layout median from **268.1 to 1.9 ms**. API page one reduced the body to **3,688 bytes**. Virtualisation reduced DOM work but still fetched all orders, and its total median was not the lowest.

The A13 record retains a **1,879.9 ms** manual fetch-body sample and a stale devicePixelRatio field from initial page load. Those limits are documented; neither was replaced with an estimated value.

**A14:** Load ended at **558.3 ms**, while the order DOM update was at **874.5 ms** in the repeat run. Saving timeOrigin let me align the local HAR and Navigation page events by about **3.1 ms**.

The public IANA capture used **h3**. Its HAR document time, **447.391 ms**, still differs from the Timing panel's **252.68 ms**. The difference is close to the DNS duration, but the cause remains unverified.

## Original screenshots and records

Times in this table are Sydney, AEDT/UTC+11. The original files use UTC where stated.

| Topic | Recorded run | Evidence |
| --- | --- | --- |
| A11 | 2026-12-16 22:33:25–22:36:32; environment image at 22:36:50 | [Observations, 13 images and hashes](notes/06-frontend-browser/storage-demo/evidence/2026-12-16-english-retest/observations.json) |
| A12 | 2026-12-16 22:45:49.884–22:45:51.136 | [Run record](notes/04-database/evidence/2026-12-16-english-retest/run-record.json), [full output](notes/04-database/evidence/2026-12-16-english-retest/run-transcript.txt), [2 images](notes/04-database/evidence/2026-12-16-english-retest/screenshots.json) |
| A13 | 2026-12-16 22:54:37.168–22:54:39.450; final result saved 23:04:57.199 | [Complete samples](notes/06-frontend-browser/performance-demo/evidence/2026-12-16-english-retest/results.json), [9 images](notes/06-frontend-browser/performance-demo/evidence/2026-12-16-english-retest/screenshots.json) |
| A14 | Local 2026-12-16 23:17:30; IANA 2026-12-17 06:21:13 | [Run record](notes/06-frontend-browser/url-to-page-demo/evidence/2026-12-16-english-retest/run-record.json), [8 images](notes/06-frontend-browser/url-to-page-demo/evidence/2026-12-16-english-retest/screenshots.json) |

The notes, demos and evidence were synchronised into this local repository on **2026-12-17**. This copied the existing browser records; it did not rerun or redate them. Original images, JSON, HARs, output and recorded source were copied unchanged. The [copy manifest](notes/evidence-import-2026-12-17.json) records the original import hashes and later live-entry cleanup. Each demo now maintains index.html, with /index.en.html kept as a server route alias; recorded evidence and source snapshots are unchanged.

## Next work

- A05 and A15: HTTP status scenarios and a worked 403 investigation.
- A11: full browser restart, private browsing, other browsers, duplicated tabs and opener behaviour; storage failures and API persistence also remain untested.
- A12: larger and empty datasets, nullable and multi-valued relations, deeper prefetching, SQL/EXPLAIN inspection and latency measurements.
- A13: a rendering trace, paint, continuous scrolling, memory, slow networks, CPU-throttling comparisons, lazy loading and accessibility.
- A14: the HTTPS HAR/Timing discrepancy, controlled cold/warm-cache comparisons, DNS/QUIC packet analysis and rendering traces.

As those checks are added, I need to update both the detailed explanation and its review summary so they do not drift apart.
