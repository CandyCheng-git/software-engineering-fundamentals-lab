# A14: From a URL to a page

I had reduced page loading to one line of arrows, which made the steps look more sequential than they are. I recorded a reload of a small order page, followed the overlapping requests in Network, and checked a public HTTPS page's protocol and connection timing.

The order page exposed another gap in my wording: load had finished while the API was still receiving data and the orders were not yet in the DOM. I changed "page complete" to name the event or application step I actually meant.

The first run and the repeat on **2026-12-16–17 Sydney time** are separate records below. The example host shop.example is only for explaining URL parts.

## Breaking down the URL

For `https://shop.example/orders?page=2#latest`:

| Part | Value | Meaning |
| --- | --- | --- |
| Scheme | https | Protocol scheme |
| Host | shop.example | Hostname |
| Port | Omitted; default HTTPS port 443 | Service port |
| Path | /orders | Requested path |
| Query | page=2 | Parameters interpreted by the application |
| Fragment | latest | Browser-side fragment, not part of the HTTP request target |

The path and query would be `/orders?page=2`, without the fragment. DNS resolves the hostname, not the whole URL. [MDN: URI fragment](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment)

## Connecting and obtaining HTML

This conceptual diagram assumes a new HTTPS connection over HTTP/1.1 or HTTP/2:

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant D as DNS
    participant S as Server or CDN
    U->>B: Enter HTTPS URL
    B->>D: Resolve shop.example
    D-->>B: Address
    B->>S: Establish TCP connection
    B->>S: TLS negotiation and certificate validation
    B->>S: HTTP request for /orders?page=2
    S-->>B: Status, headers and HTML
    B->>B: Parse HTML as it arrives
    B->>S: Request discovered CSS, JS and images
    S-->>B: Resources
    B->>B: Style, layout, paint and composite
```

These are not all separate, non-overlapping steps. Parsing can start before the whole HTML response arrives, and parsing or preload scanning can discover other resources. A redirect may lead to another URL first. [MDN: how browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)

DNS can return a CDN address rather than the application origin. Resources may come from other origins, requiring further name resolution or connections, or may reuse existing connections.

The TCP assumption matters. HTTP/3 uses QUIC over UDP, so the diagram's TCP step does not describe every HTTPS load. The repeat run below actually observed h3; I did not inspect QUIC handshake packets. [MDN: HTTP/3](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP#http3_-_http_over_quic)

## Turning HTML into a display

```mermaid
flowchart TD
    H[HTML] --> D[DOM]
    C[CSS] --> O[CSSOM]
    D --> S[Style calculation and rendering structure]
    O --> S
    S --> L[Layout: sizes and positions]
    L --> P[Paint]
    P --> G[Composite and display]
    J[JavaScript] -->|May change structure or style| D
    J --> O
```

JavaScript changes can cause more rendering work, but every change does not necessarily repeat every stage. This diagram describes the process; the measurements below do not include a rendering trace. [MDN: browser rendering](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)

External CSS can block relevant rendering and affect script execution timing. For external classic scripts:

| Script | Loading and execution |
| --- | --- |
| No async or defer | Parser generally pauses to load and execute it; earlier relevant CSS can also delay execution |
| defer | Downloads alongside parsing; runs after parsing and before DOMContentLoaded, in document order |
| async | Downloads alongside parsing; executes when ready, interrupting parsing if necessary, without document-order guarantees |

Modules have their own rules and defer-like behaviour by default. Asynchronous downloading does not remove JavaScript execution cost. [MDN: script](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)

## A later visit may take a different path

DNS caches, reusable connections, HTTP caches and revalidation can skip or change work. A Service Worker can handle requests through its own strategy. A fragment or SPA route change may update the URL without loading a new document, while bfcache can restore page state. [web.dev: bfcache](https://web.dev/articles/bfcache)

Disable cache was checked during the captures, but OS DNS caches were not cleared and all connections were not forcibly closed. These runs were not controlled, completely cold starts.

## Run the order-page demo

From the repository root, with Node.js and no extra packages:

```text
node notes/06-frontend-browser/url-to-page-demo/server.js
```

Open `http://127.0.0.1:8767/index.html` and stop the server with Ctrl+C. The [HTML](url-to-page-demo/index.html) references external [CSS](url-to-page-demo/styles.css), a defer [script](url-to-page-demo/app.js) and [SVG](url-to-page-demo/preview.svg). JavaScript fetches three fake orders and inserts them into the DOM. The [server](url-to-page-demo/server.js) deliberately waits **300 ms** for /api/orders; there is no database.

The paths `/`, `/index.html` and `/index.en.html` all serve `index.html`. Recorded repeat-run URLs used `/index.en.html`; the source snapshots remain unchanged.

To inspect navigation timing after load:

```javascript
(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  if (!nav) return console.log("No navigation timing entry");
  console.table({
    "DNS (ms)": nav.domainLookupEnd - nav.domainLookupStart,
    "Connection (ms)": nav.connectEnd - nav.connectStart,
    "Request to first byte (ms)": nav.responseStart - nav.requestStart,
    "Response reception (ms)": nav.responseEnd - nav.responseStart,
    "DOMContentLoaded end (ms)": nav.domContentLoadedEventEnd,
    "Load end (ms)": nav.loadEventEnd,
  });
})();
```

The first four are durations; the last two are timestamps relative to navigation start. Connection time can include TLS, and waiting for the first byte includes network and server waiting. A zero can mean a stage was not needed or an event has not completed. [MDN: PerformanceNavigationTiming](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceNavigationTiming)

DOMContentLoaded follows document parsing and relevant defer/module script execution; it does not wait for all images. Load does not mean later API work or application updates have completed. [MDN: DOMContentLoaded](https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event)

## First run: 2026-12-16

Windows, Chrome **159.0.8154.59**, Node.js **v24.24.0**. The local reload was around **17:14 Sydney time** at http://127.0.0.1:8767/. All five initial requests returned 200 using **HTTP/1.1**. An IP-literal loopback HTTP load does not test external DNS or TLS.

The [first page JSON](url-to-page-demo/results-2026-12-16T06-16-47-703Z.json) gives these times relative to navigation start:

| Resource | Start ms | requestStart ms | First byte ms | Response end ms |
| --- | --- | --- | --- | --- |
| HTML / | 0.0 | 35.7 | 49.8 | 50.7 |
| CSS | 130.6 | 253.6 | 258.4 | 263.0 |
| JS | 130.9 | 268.9 | 275.7 | 276.9 |
| SVG | 131.0 | 271.3 | 287.4 | 288.8 |
| API | 312.9 | 315.4 | 632.6 | 633.6 |

Resource starts overlapped, but actual request starts came later. An overlapping waterfall includes scheduling and waiting, not just simultaneous body transfer. Parser-initiated CSS, JS and SVG requests are distinct from the API fetch initiated by the script.

| Milestone | Navigation-relative ms |
| --- | --- |
| HTML response end | 50.7 |
| DOM interactive | 158.8 |
| Defer script starts | 311.5 |
| Application starts API call | 312.1 |
| DOMContentLoaded end | 313.4 |
| Load end | 348.1 |
| API response end | 633.6 |
| response.json() completed; code resumes | 839.3 |
| Order DOM updated | 839.5 |

Load finished before the API response. The **205.9 ms** between API response end and DOM update was not explained by a Performance trace; I cannot attribute it entirely to parsing or downloading. DOM update time is not paint time.

The [first local HAR](url-to-page-demo/local-network-2026-12-16.har) also contains the later results-save POST, which is excluded from the initial-resource table. No original Network or Timing screenshots were saved for this first run.

### First public HTTPS capture: h2

At about **17:20**, https://example.com/ returned the document and /s.js over **h2**, recorded as http/2.0 in the [HAR](url-to-page-demo/example.com.har). Both returned 200. The script was parser-initiated; I did not analyse its purpose.

| Document Timing panel | Displayed ms |
| --- | --- |
| Queueing | 9.99 |
| Stalled | 4.84 |
| DNS lookup | 28.28 |
| Initial connection | 44.16 |
| SSL, inside the connection interval | 27.45 |
| Request sent | 1.06 |
| Waiting for server response | 19.69 |
| Content download | 5.78 |
| Full Timing interval | 114.73 |

SSL overlapped Initial connection, so it should not be added again. Network's row showed about 105 ms, with 9.99 ms queueing listed in Timing. DCL was about 330 ms and load about 367 ms; these were page events, not HTML download durations.

The HAR document time was **143.01 ms**, with connect **72.60 ms**, unlike the panel's 114.73/44.16 ms. The [UI observation record](url-to-page-demo/https-devtools-observation.json) keeps the displayed values separately. The cause was not established and the HAR was not edited.

The first local HAR also had different DCL/load values: about 303.66/338.39 ms versus Navigation's 313.4/348.1 ms. That JSON did not contain timeOrigin, so I could not align its origin retrospectively. I added timeOrigin to later output rather than inventing it for the old file.

### Corrections from the first run

I separated resource discovery, request waiting and response reception. I also corrected a timing mistake: **PerformanceNavigationTiming.duration follows the navigation's load interval, not just HTML reception**. The demo now lists responseEnd, loadEventEnd and the order DOM update separately; resource spans use responseEnd minus startTime.

The protocol also needs to be observed. The first run saw HTTP/1.1 locally and h2 publicly; it did not establish that HTTP/3 was used. [MDN: nextHopProtocol](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/nextHopProtocol)

## Repeat run: 2026-12-16–17

I recorded another local load and a public IANA page, this time keeping the original browser panels alongside the data. Old values remain separate.

The local reload was at **2026-12-16 23:17:30 Sydney time**. The public navigation was at **2026-12-17 06:21:13**. The evidence folder's date, 2026-12-16, is when the bundle began; the tests span two local dates. HAR and JSON use UTC. Image-save times are not navigation times.

### Conditions and capture

Chrome **159.0.8154.59**, Node.js **v24.24.0**, Windows. The local page was at 100% zoom and recorded a 1298 × 863 CSS px viewport. Network recording was on, Keep log off, Disable cache checked and No throttling selected. Disable cache was restored to unchecked afterward.

Domain filters selected 127.0.0.1 locally and www.iana.org publicly. Extensions stayed enabled: Network showed **5 filtered / 9 total requests** locally and **9 / 13** for IANA. Filtering does not stop extensions from running. [Chrome: Network reference](https://developer.chrome.com/docs/devtools/network/reference)

The local HAR was exported before Save, so it contains only the five initial GETs. The page JSON was captured at **23:17:31.429** and saved to a file at **23:23:21.229**. The public recording target was [IANA Example Domains](https://www.iana.org/help/example-domains), not the first run's example.com.

### Local requests and application milestones

All five initial requests returned 200 over **HTTP/1.1**. Times below use the Navigation origin; see the [complete page JSON](url-to-page-demo/evidence/2026-12-16-english-retest/local-results.json).

| Resource | Start ms | requestStart ms | First byte ms | Response end ms |
| --- | --- | --- | --- | --- |
| HTML /index.en.html | 0.0 | 10.2 | 16.1 | 17.0 |
| CSS | 67.2 | 123.0 | 125.7 | 127.5 |
| JS | 67.5 | 125.1 | 135.2 | 135.9 |
| SVG | 67.5 | 128.5 | 137.6 | 138.2 |
| API /api/orders | 531.4 | 534.0 | 843.5 | 857.5 |

CSS, JS and SVG began fetching close together. The API appeared later, after the script began running. That is more useful than treating HTML → CSS → JS → API as a fixed serial sequence.

| Milestone | Navigation-relative ms |
| --- | --- |
| DOM interactive | 90.9 |
| Defer script starts | 530.7 |
| Application starts API call | 531.0 |
| DOMContentLoaded start / end | 531.6 / 531.7 |
| Load start / end | 557.8 / 558.3 |
| API response end | 857.5 |
| response.json() completed; code resumes | 874.3 |
| Order DOM updated | 874.5 |

**Load ended at 558.3 ms; orders entered the DOM at 874.5 ms.** HTML had already arrived by 17.0 ms. Calling navigation.duration 558.3 ms an HTML download time would repeat the mistake.

The API's deliberate 300 ms delay is a teaching aid, not a measurement of real database performance. The 17.0 ms between API response end and DOM update remains unclassified without a trace; paint was not measured.

| DevTools Timing, ms | HTML | API |
| --- | --- | --- |
| Queueing | 1.92 | 1.76 |
| Stalled | 7.03 | 0.88 |
| Request sent | 0.56 | 0.35 |
| Waiting for server response | 5.47 | 309.22 |
| Content download | 0.86 | 13.95 |
| Full Timing interval | 15.84 | 326.17 |
| Network row Time | About 14 | About 324 |

For these rows, the difference between the full interval and row Time is approximately queueing plus display rounding. This local IP-literal HTTP test still does not measure external DNS or TLS. [Chrome: timing phases](https://developer.chrome.com/docs/devtools/network/reference/#timing-explanation)

### Aligning the local time origins

This run saved the origin that the first JSON lacked:

- Navigation timeOrigin: **1797423450553.9**, or 23:17:30.5539 Sydney.
- HAR page origin: **2026-12-16T12:17:30.557Z**, about **3.1 ms later**.
- DCL: 531.7 − 3.1 ≈ **528.6 ms**; HAR reports 528.588 ms.
- Load: 558.3 − 3.1 ≈ **555.2 ms**; HAR reports 555.229 ms.

After alignment, both residual differences are below 0.1 ms, within the recorded display precision. Saving the origin made this check possible. It explains the new local page-event offset; it does not reconstruct the old run or solve the HTTPS discrepancy.

### Public HTTPS: h3 observed

The IANA document's HAR request start was **2026-12-17 06:21:13.698 Sydney**. All nine filtered requests returned 200, and both Protocol and HAR showed **h3**: document, CSS, three scripts, SVG, two fonts and favicon. Parser-discovered resources and stylesheet-referenced fonts can be followed in the [original HAR](url-to-page-demo/evidence/2026-12-16-english-retest/https-iana.har).

Network showed DCL about **555 ms**, load about **857 ms** and Finish about **1.08 s**. HAR pageTimings were 555.265/857.375 ms, matching the footer's rounding. Finish and load are different measures.

| IANA document Timing | Displayed ms |
| --- | --- |
| Queueing | 10.07 |
| Stalled | 5.17 |
| DNS lookup | 194.72 |
| Initial connection | 21.21 |
| SSL, overlapping Initial connection | 21.21 |
| Request sent | 0.53 |
| Waiting for server response | 17.68 |
| Content download | 1.27 |
| Full Timing interval | 252.68 |
| Network row Time | About 243 |

SSL overlaps Initial connection; it is not an extra 21.21 ms to add. The row-versus-full difference roughly matches queueing. The individually displayed phases do not fully reconcile with the displayed total either; I have not forced them into an exact sum.

Since this was h3, I cannot call Initial connection a 21.21 ms TCP handshake. I confirmed the protocol field, not the packet-level handshake. That distinction keeps the earlier conceptual diagram's assumption visible.

### HTTPS HAR and panel values still differ

| Same IANA document request | ms |
| --- | --- |
| HAR .time | 447.391 |
| Timing panel full interval | 252.68 |
| Difference | About 194.711 |
| HAR DNS | 194.715 |
| HAR connect | 217.76 |
| UI Initial connection | 21.21 |

The difference is numerically close to DNS time. That is an observation, not a confirmed explanation of export accounting or overlapping intervals. I have not subtracted DNS from the HAR or replaced it with the panel value. Aligning the local page origins does not explain this h3 result.

### Original screenshots

All eight are raw Chrome or DevTools window images, without cropping, annotations or rewritten text. These are image-save times in Sydney, UTC+11:

| Image | Save time |
| --- | --- |
| [01: local Protocol and waterfall](url-to-page-demo/evidence/2026-12-16-english-retest/01-local-network-waterfall.jpg) | 2026-12-16 23:19:47.744 |
| [02: HTML Timing](url-to-page-demo/evidence/2026-12-16-english-retest/02-local-html-timing.jpg) | 2026-12-16 23:22:35.565 |
| [03: API Timing](url-to-page-demo/evidence/2026-12-16-english-retest/03-local-api-timing.jpg) | 2026-12-16 23:23:07.283 |
| [04: page and resource table](url-to-page-demo/evidence/2026-12-16-english-retest/04-local-english-page.jpg) | 2026-12-16 23:23:31.913 |
| [05: application milestones](url-to-page-demo/evidence/2026-12-16-english-retest/05-local-milestones.jpg) | 2026-12-16 23:23:51.530 |
| [06: IANA h3 waterfall](url-to-page-demo/evidence/2026-12-16-english-retest/06-https-h3-waterfall.jpg) | 2026-12-17 06:22:02.428 |
| [07: IANA Timing](url-to-page-demo/evidence/2026-12-16-english-retest/07-https-h3-timing.jpg) | 2026-12-17 06:24:57.930 |
| [08: IANA page](url-to-page-demo/evidence/2026-12-16-english-retest/08-https-english-page.jpg) | 2026-12-17 06:25:37.094 |

![Local Network waterfall](url-to-page-demo/evidence/2026-12-16-english-retest/01-local-network-waterfall.jpg)

![IANA h3 Timing panel](url-to-page-demo/evidence/2026-12-16-english-retest/07-https-h3-timing.jpg)

The bundle includes [local HAR](url-to-page-demo/evidence/2026-12-16-english-retest/local-network.har), [page JSON](url-to-page-demo/evidence/2026-12-16-english-retest/local-results.json), [HTTPS HAR](url-to-page-demo/evidence/2026-12-16-english-retest/https-iana.har), [UI readings](url-to-page-demo/evidence/2026-12-16-english-retest/ui-observations.json), [run record](url-to-page-demo/evidence/2026-12-16-english-retest/run-record.json) and [image hashes/timestamps](url-to-page-demo/evidence/2026-12-16-english-retest/screenshots.json). HARs contain the domain-filtered browser exports; sanitised HAR is not a packet capture and can omit sensitive headers.

The IANA HAR is about 3.08 MB, so GitHub does not show an inline code preview. Use [View raw / download the original HAR](https://github.com/CandyCheng-git/software-engineering-fundamentals-lab/raw/refs/heads/main/notes/06-frontend-browser/url-to-page-demo/evidence/2026-12-16-english-retest/https-iana.har), then import it into DevTools Network to inspect it. The file is kept unchanged.

Recorded source: [demo HTML](url-to-page-demo/evidence/2026-12-16-english-retest/source/index.en.html), [other original entry point](url-to-page-demo/evidence/2026-12-16-english-retest/source/index.html), [JS](url-to-page-demo/evidence/2026-12-16-english-retest/source/app.js), [server](url-to-page-demo/evidence/2026-12-16-english-retest/source/server.js), [CSS](url-to-page-demo/evidence/2026-12-16-english-retest/source/styles.css) and [SVG](url-to-page-demo/evidence/2026-12-16-english-retest/source/preview.svg). The demo HTML, JS, CSS and SVG match the local HAR response bodies byte for byte.

### Still untested

Each repeat-run target has one recorded load. There is no controlled, repeated cold/warm-cache comparison, cleared OS DNS cache, full DNS-chain investigation, TLS-version or certificate-chain analysis, or QUIC packet capture. Redirects, Service Workers and bfcache were not exercised.

There is no rendering Performance trace or measurement of paint, LCP or interaction-ready time. Other tabs and extensions remained active. The HTTPS HAR/Timing discrepancy still needs investigation.

The useful change in my approach was to tie each explanation to a record: when a response ended, when load ended and when the orders entered the DOM. Where the records disagree, I keep the question open instead of filling the gap with an assumed cause.

Previous: [A13: Frontend performance](A13-frontend-performance.md). Back to the [README](../../README.md).
