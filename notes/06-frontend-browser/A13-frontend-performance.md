# A13: Pagination, lazy loading, virtualisation and measuring the work

I had written that pagination reduces data without separating frontend pagination from server pagination. After correcting the wording, I built a list of 10,000 fake orders and compared four versions to check the explanation against downloaded bytes, DOM rows and timings.

Frontend pagination still downloaded everything, but building one page instead of every row reduced the DOM work. I needed to include both parts of that result. Virtualisation also needs a distinction between data held in memory and rows kept in the DOM; "faster" alone does not explain what changed.

Two runs are kept separately: the first at about 17:03 and the repeat run at 22:54 on **2026-12-16 Sydney time**. The repeat run includes complete samples and nine original screenshots.

## What each technique changes

Assume 10,000 orders, 50 per page and roughly 12 visible rows.

| Technique | Approach | Main reduction | Remaining questions |
| --- | --- | --- | --- |
| Server pagination | API returns one page, such as 50 orders | Data fetched per request, usually rows rendered for that page | Query speed and stable ordering |
| Lazy loading | Fetch a resource closer to when it is needed | Non-essential work during initial loading | It may still all be downloaded later |
| Virtualisation | Keep visible rows and a small buffer in the DOM | Simultaneous list DOM rows | Data size, focus, row height and accessibility |

Frontend pagination is another case: after fetching all the data, `slice()` selects the current page. That can reduce DOM work without reducing the response body.

Lazy loading can defer images below the initial viewport or a feature module that has not been opened. Virtualisation removes off-screen list rows from the DOM. They can be combined, but they change different work. [MDN: lazy loading](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading), [web.dev: list virtualisation](https://web.dev/articles/virtualize-long-lists-react-window)

## Applying the distinction

If an API returns an **8 MB response** and downloading is the problem, try returning only the fields and page needed:

```text
GET /api/orders?limit=50&offset=0
GET /api/orders?limit=50&offset=50
```

The backend must actually apply the limit. Ordering needs to be stable, for example `created_at DESC, id DESC`. This demo uses fixed ascending IDs and no database. Changing data can make offset pagination repeat or skip items; I have not implemented cursor pagination. If the backend itself is slow, inspect queries and [N+1 reads](../04-database/A12-n-plus-one-queries.md). Virtualisation does not shrink an 8 MB response already being sent. The 8 MB figure is a hypothetical example, not this demo's measured size.

If data arrives quickly but scrolling is slow, a Performance trace can help identify JavaScript, style, layout and paint work. With fixed-height rows, 12 visible rows plus four buffered rows on each side would keep about 20 rows in the middle of the list. At the top or bottom there is only one full buffer. An infinite list that only appends can still accumulate a large DOM.

For an image needed later, a possible markup example is:

```html
<img src="order-preview.jpg" alt="Order preview" width="320" height="180" loading="lazy">
```

This is illustrative; that image is not part of the demo. Dimensions reserve space, and an important initial-viewport image usually should not be delayed. The browser can fetch nearby images before they become visible. Image and module lazy loading were not tested here.

```mermaid
flowchart TD
    A[Reproduce the slow action] --> B[Network: start, size and Timing]
    B --> C{Where is the wait?}
    C -->|Large response| D[Reduce data or defer non-essential resources]
    C -->|Long wait before response| E[Inspect network and backend work]
    C -->|Data received, UI still slow| F[Performance: JS, style, layout and paint]
    F --> G[Reduce measured computation or DOM work]
    D --> H[Repeat under comparable conditions]
    E --> H
    G --> H
```

Waiting for the first byte includes network and server waiting. It does not establish that SQL is slow. A late request start may instead come from frontend dependencies or a busy main thread.

## Run the list demo

From the repository root, with Node.js and no extra packages:

```text
node notes/06-frontend-browser/performance-demo/server.js
```

Open `http://127.0.0.1:8766/index.html` and stop the server with Ctrl+C. The [HTML](performance-demo/index.html), [list script](performance-demo/performance-demo.js) and [server](performance-demo/server.js) are included. The paths `/`, `/index.html` and `/index.en.html` all serve `index.html`. The recorded tests used `/index.en.html`; their source snapshots are kept unchanged.

| Mode | API returns | Page builds |
| --- | --- | --- |
| All data, all rows: baseline | 10,000 orders | 10,000 DOM rows |
| All data, client page | 10,000 orders | Current 50 rows selected with slice |
| API page | First 50 orders | 50 DOM rows |
| All data, virtual list | 10,000 orders | Visible rows plus four buffered rows on each side |

The comparison warms each mode once, then takes five samples per mode with a rotated order. Warmups are stored separately and excluded from medians. Keep the page in the foreground and do not resize it during a comparison.

This client-pagination implementation requests all data again on every page change to keep the load path comparable. It does not reuse a local dataset, so it should not stand for every client-pagination implementation.

### What the timings include

- **Fetch body:** fetch start through completion of `response.text()`, including waiting and reading the body.
- **Parse:** the time around `JSON.parse()`.
- **DOM + layout:** selecting rows, building and inserting them, then reading the final row's `getBoundingClientRect()` to force the relevant style/layout.
- **Fetch to layout:** fetch start through that layout read, excluding cleanup of the previous list and the between-sample frame wait.

These use `performance.now()`. None measures paint, composite or the complete time until pixels are displayed. [MDN: performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now)

Body sizes are UTF-8 JSON bytes, excluding HTTP headers and transport overhead. There was no compression; body sizes matched `encodedBodySize`. The JSON also retains `transferSize`. [MDN: encodedBodySize](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/encodedBodySize)

## First run: 2026-12-16, about 17:03

Windows, Chrome **159.0.8154.59**, Node.js **v24.24.0**. The recorded viewport was 1298 × 863 CSS px, with devicePixelRatio 1.25. The list's CSS height was 384 px; its inner clientHeight was 382 px, with 32 px rows.

The loopback API used prepared in-memory responses, no database, no compression and no artificial network delay. Both server and fetch used no-store. Other tabs remained open, and no network or CPU throttling was configured.

| Mode | JSON body bytes | Downloaded orders | DOM rows | Fetch body ms | Parse ms | DOM + layout ms | Fetch to layout ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| All rows | 748,946 | 10,000 | 10,000 | 13.2 | 3.4 | 300.4 | 318.7 |
| Client page | 748,946 | 10,000 | 50 | 10.8 | 4.1 | 1.9 | 23.0 |
| API page | 3,688 | 50 | 50 | 5.2 | 0.0 | 2.1 | 7.5 |
| Virtual, at top | 748,946 | 10,000 | 16 | 11.1 | 4.5 | 1.0 | 16.5 |

Each column is its own five-sample median; adding the stage medians need not produce the total median. A displayed 0.0 ms is limited by precision and rounding, not evidence that parsing is free. Each load used one API request; this did not compare the total traffic for browsing all 200 pages.

The [first JSON](performance-demo/results-2026-12-16T06-05-08-297Z.json) keeps four warmups, 20 comparison samples, six additional load samples and functional checks. The checks included page IDs 1–50 and 51–100, virtual middle IDs 4,991–5,010 and bottom IDs 9,985–10,000.

This changed my explanation of client pagination: unchanged download size does not mean unchanged frontend work. It reduced this run's DOM + layout median from 300.4 to 1.9 ms. I also avoided treating the 1.9 versus 2.1 ms difference between the two 50-row modes as proof that one always renders faster.

## Repeat run: 2026-12-16

The repeat used the same list logic, fake orders and timing boundaries. It also recorded comparison start/end times and sampled page visibility and focus.

| Stage, Sydney (AEDT, UTC+11) | Time |
| --- | --- |
| Warmups and five comparison rounds | **22:54:37.168–22:54:39.450** |
| Separate list loads and page changes | 22:56:14–23:03:20 |
| Page and virtual-position checks complete | 23:04:49.751 |
| Final result saved | **23:04:57.199** |
| Screenshots saved/downloaded | 22:55:08–23:06:46 |

Chrome and Node versions were unchanged. The comparison used **100% zoom** and recorded **1298 × 863 CSS px** at its start. List clientHeight remained 382 px, row height 32 px and buffer four rows per side.

There were **four warmups and 20 comparison samples**. At sample-reading times, visibility was `visible` and document focus was `true`; these readings are not a continuous focus log. DevTools was closed during comparison. The CPU and Network menus later showed No throttling, and no settings were changed. Other tabs and extensions stayed enabled.

### Before and after: five-sample medians

| Mode | JSON body bytes | Downloaded orders | DOM rows | Fetch body ms | Parse ms | DOM + layout ms | Fetch to layout ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| All rows: baseline | 748,946 | 10,000 | 10,000 | 7.2 | 5.3 | **268.1** | 286.4 |
| Client page | 748,946 | 10,000 | 50 | 12.7 | 4.3 | **1.9** | 17.9 |
| API page | 3,688 | 50 | 50 | 6.8 | 0.1 | **1.7** | 8.8 |
| Virtual, at top | 748,946 | 10,000 | 16 | 13.1 | 4.7 | **0.9** | 19.8 |

![Five-round comparison](performance-demo/evidence/2026-12-16-english-retest/01-five-round-comparison.jpg)

The repeat and first run are separate observations. Conditions were not controlled well enough across runs to attribute their timing difference to a code change. The useful comparison is between the four modes within each run.

### Page and virtual-position checks

| Operation | Downloaded orders | DOM rows | IDs |
| --- | --- | --- | --- |
| Client next page and return | 10,000 each time | 50 | 51–100, then 1–50 |
| API next page and return | 50 each time | 50 | 51–100, then 1–50 |
| Virtual top | Already fetched 10,000 | 16 | 1–16 |
| Jump to middle | No extra fetch | 20 | 4,991–5,010 |
| Jump to bottom | No extra fetch | 16 | 9,985–10,000 |
| Return to top | No extra fetch | 16 | 1–16 |

API page one was 3,688 body bytes and page two was 3,702; the same row count need not have the same serialised size. The complete JSON has **eight separate load samples and seven functional checks**, outside the comparison medians. I did not browse all 200 pages. Button jumps check row ranges, not continuous scrolling smoothness.

### Original screenshots

There are **nine images**: one raw window JPEG and eight Chrome DevTools full-page PNGs. They were saved without cropping, added text or image translation. Times below are Sydney time; the [manifest](performance-demo/evidence/2026-12-16-english-retest/screenshots.json) separates capture/download and file-save timestamps.

| Image | Capture/download time | Content |
| --- | --- | --- |
| [01: comparison](performance-demo/evidence/2026-12-16-english-retest/01-five-round-comparison.jpg) | 22:55:08 | Four medians |
| [02: baseline](performance-demo/evidence/2026-12-16-english-retest/02-before-all-rows.png) | 22:57:52 | 10,000 downloaded and DOM rows |
| [03: initial client page](performance-demo/evidence/2026-12-16-english-retest/03-client-page-initial.png) | 23:00:08 | Narrower window and slow manual sample |
| [04: client page returned](performance-demo/evidence/2026-12-16-english-retest/04-client-page-returned.png) | 23:01:34 | 10,000 downloaded, 50 DOM rows |
| [05: API page](performance-demo/evidence/2026-12-16-english-retest/05-api-page.png) | 23:02:44 | 50 downloaded, 50 DOM rows |
| [06: virtual top](performance-demo/evidence/2026-12-16-english-retest/06-virtual-top.png) | 23:03:32 | 16 DOM rows |
| [07: virtual middle](performance-demo/evidence/2026-12-16-english-retest/07-virtual-middle.png) | 23:03:56 | 20 rows, IDs 4,991–5,010 |
| [08: virtual bottom](performance-demo/evidence/2026-12-16-english-retest/08-virtual-bottom.png) | 23:04:24 | 16 rows ending at 10,000 |
| [09: final checks](performance-demo/evidence/2026-12-16-english-retest/09-final-checks-environment.png) | 23:06:46 | Saved filename, checks and environment |

Full-page images show the list's viewport, not an expanded image of all 10,000 DOM rows. Row counts come from the page readings and JSON.

### Checking the explanation against the repeat run

Client pagination kept the body at 748,946 bytes but reduced DOM rows from 10,000 to 50 and the DOM + layout median from 268.1 to 1.9 ms. API pagination also reduced fetched and parsed data. The two 50-row modes measured 1.9 and 1.7 ms for DOM + layout; that small difference is not a general ranking.

Virtualisation had the smallest DOM + layout median, but its total median was 19.8 ms, above the client page's 17.9 ms. Less work in one stage did not make the whole load the fastest: it still fetched and parsed all orders.

A separate manual client-page sample had **fetchBodyMs 1,879.9 ms** and **totalToLayoutMs 1,887.1 ms**. It remains in manualSamples and image 03. Window and capture operations were happening around this stage, but no trace establishes the cause. I have not labelled it pure download time. The five comparison rounds had already finished and use comparisonSamples.

### A gap in the environment record

The JSON contains `environment.devicePixelRatio = 1.125`, read when the page first opened at 90% zoom. Before comparison, zoom changed to 100%, but the code refreshed only viewport dimensions. **The comparison-time devicePixelRatio was not captured.** The original value has not been replaced with an estimate.

This was a recording mistake to fix in a future run: set zoom before loading, and reread related environment fields when comparison starts. The [run record](performance-demo/evidence/2026-12-16-english-retest/run-record.json) explains the limit. Later screenshots and functional checks involved resizing; their manual samples remain separate.

### Complete files and remaining work

- [results.json](performance-demo/evidence/2026-12-16-english-retest/results.json): four warmups, 20 comparison samples, eight additional loads and seven checks.
- [Run record](performance-demo/evidence/2026-12-16-english-retest/run-record.json) and [image manifest](performance-demo/evidence/2026-12-16-english-retest/screenshots.json): timestamps, hashes, conditions and limits.
- Recorded [HTML](performance-demo/evidence/2026-12-16-english-retest/source/index.en.html), [list script](performance-demo/evidence/2026-12-16-english-retest/source/performance-demo.js) and [server](performance-demo/evidence/2026-12-16-english-retest/source/server.js).

The demo's captured operation-error array was empty. Console separately showed a favicon.ico 404 and an informational translation-extension message; that is a different scope from the demo's own error array.

I have not recorded a rendering Performance trace or measured paint, composite, continuous-scroll FPS, heap memory, INP or LCP. Mobile devices, slow networks, CPU-throttling comparisons, other browsers, lazy loading, real databases, retries, changing data, variable row heights and full keyboard/screen-reader behaviour remain untested.

## Timing a synchronous function is a narrower measurement

If a page has a synchronous renderRows function and rows data:

```javascript
const start = performance.now();
renderRows(rows); // Replace with the page's implementation.
console.log(`Synchronous call: ${(performance.now() - start).toFixed(2)} ms`);
```

This only measures until the call returns. Later layout, paint or framework-scheduled updates may not be included. That is why the demo names its boundaries rather than calling the number "render complete".

Previous: [A11: Storage](A11-storage.md). Next: [A14: URL to page](A14-url-to-page.md).
