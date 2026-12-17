# A11: State, sessionStorage, localStorage and APIs

I had described sessionStorage as "tab session storage" without explaining what happens after a reload or after closing a tab. I built a small demo and read the values after each step, rather than relying on the name.

In Chrome, the session value survived a reload. A fresh tab had no old session value, but restoring a closed tab brought its value back. I changed the notes to distinguish those operations; "close and reopen" was too vague.

The API section below is a flow example. The demo serves a local page but does not implement cart-saving API calls or database persistence.

## Choosing where to keep a value

| Value | Possible place | Reason |
| --- | --- | --- |
| Menu open, form submitting | Page or component state | Temporary UI state |
| An unfinished, non-sensitive form in this tab | sessionStorage | Survives reloads while keeping independent tabs separate |
| Light or dark theme | localStorage | A preference that can be read on a later visit |
| Confirmed orders or a saved cart | Server database through an API | Access across devices, with server checks for identity, price and stock |

A cart can have a local draft. At checkout, the server still needs to validate prices and stock rather than trusting amounts sent by the browser.

## Reload, fresh tab and restored tab

Here, state means ordinary JavaScript memory or component state without added persistence. Reload means a full document reload; an SPA route change may keep the document.

| Storage | Full reload | Fresh independent tab | Closing and opening again | Automatically sent with HTTP requests? |
| --- | --- | --- | --- | --- |
| Page state | Reinitialised | Separate memory | Old value is not retained | No |
| sessionStorage | Retained in the page session | Separate storage, even on the same origin | Fresh tab has no old value; restoring a tab may restore it | No |
| localStorage | Usually retained | Same-origin tabs normally share it | Usually retained, subject to browser policy | No |

sessionStorage is separated by origin and top-level tab. If a new page has an opener, it can initially receive a copy of the opener's sessionStorage; later changes are separate. Restoring a tab can also restore its page session. A duplicated or restored tab is therefore a different test from a fresh independent tab. [MDN: sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage)

An origin is **scheme + host + port**. Different ports are different origins, as are `localhost` and `127.0.0.1`. localStorage has no built-in expiry, but clearing site data, private browsing and browser policies can affect retention. It is not a permanent backup. [MDN: localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

## Run the demo

From the repository root, with Node.js and no extra packages:

```text
node notes/06-frontend-browser/storage-demo/server.js
```

Open `http://127.0.0.1:8765/index.html`. Stop the server with Ctrl+C. The [HTML](storage-demo/index.html), [script](storage-demo/storage-demo.js) and [server](storage-demo/server.js) are included. The paths `/`, `/index.html` and `/index.en.html` all serve `index.html`. The recorded tests used `/index.en.html`; their source snapshots are kept unchanged.

The page reads values when it loads but does not seed them automatically. Otherwise, a reload could write the starting values again and hide whether they survived. Page memory uses `window.ifsLabState`; a missing value is displayed as `null`.

For a manual Console check, write the values once:

```javascript
window.ifsLabState = { count: 1 };
sessionStorage.setItem("ifs-lab:a11:count", "1");
localStorage.setItem("ifs-lab:a11:theme", "dark");
```

Then use only this read after each operation:

```javascript
console.table({
  state: window.ifsLabState?.count ?? "missing",
  session: sessionStorage.getItem("ifs-lab:a11:count"),
  local: localStorage.getItem("ifs-lab:a11:theme"),
});
```

| Step | Expected memory | Expected session | Expected local |
| --- | --- | --- | --- |
| Read immediately after writing | 1 | "1" | "dark" |
| Full reload, without seeding again | Missing | "1" | "dark" |
| Fresh independent tab on the same origin | Missing | null | "dark" |
| Change local theme to "light" in the new tab, then read the first tab | Missing | First tab still has "1" | "light" |

After experimenting, remove only the practice keys. Each tab has its own sessionStorage to clear:

```javascript
delete window.ifsLabState;
sessionStorage.removeItem("ifs-lab:a11:count");
localStorage.removeItem("ifs-lab:a11:theme");
```

The cleanup button was not exercised in the recorded run.

## Storing an object

Web Storage stores strings. This example assumes storage access succeeds; an application also needs to handle unavailable storage, quota errors, invalid JSON and old data formats.

```javascript
sessionStorage.setItem("ifs-lab:a11:draft", JSON.stringify({ step: 2 }));
const raw = sessionStorage.getItem("ifs-lab:a11:draft");
const draft = raw === null ? null : JSON.parse(raw);
console.log(draft?.step); // 2
sessionStorage.removeItem("ifs-lab:a11:draft");
```

A missing key returns `null`. A stored value may have been changed or written by an older version of the application, so reading it is not the same as validating it.

## What saving through an API would involve

```mermaid
sequenceDiagram
    participant U as User
    participant P as Page state
    participant A as Backend API
    participant D as Database
    U->>P: Save cart
    P->>P: saving = true
    P->>A: Product IDs and quantities
    A->>A: Validate identity, prices and stock
    A->>D: Save cart
    D-->>A: Saved
    A-->>P: Confirmation
    P->>P: Update UI and set saving = false
```

This shows a successful save. On failure, the page needs an error message and a `finally` step to stop loading; see [A10](../05-javascript/A10-async-await.md). A successful response means whatever that API promises, so I should not assume every API success confirms a database write.

Cookies are separate: eligible cookies can be attached automatically to requests. Web Storage is not sent automatically, and same-origin JavaScript can read it. It is not a password vault.

## Recorded runs

The first run was on **2026-12-16, about 16:50–16:53 Sydney time**. It checked reloads, separate tabs, shared local values, closing tabs and restoring a tab. The [first observation JSON](storage-demo/results-2026-12-16.json) contains values transcribed from the page, not an automatically exported interaction log. No original screenshots were saved for that run.

The second run below preserves the steps and original images separately. Both used Windows, Chrome **159.0.8154.59**, Node.js **v24.24.0**, a normal browser window and origin `http://127.0.0.1:8765`.

### 2026-12-16: repeat run with screenshots

Readings were taken at **22:33:25–22:36:32 Sydney time (AEDT, UTC+11)**. The last environment screenshot was saved at **22:36:50**. Extensions remained enabled. The page was at 90% zoom, with scrolling where needed to show the snapshot or event.

The starting local value was already `"light"`. This was not a clean browser profile. I kept that starting state, then used Seed to write `1 / "1" / "dark"`; I did not use Reset or clear other sites' data.

| Reading time, Sydney | Operation | Memory | sessionStorage | localStorage | Original image |
| --- | --- | --- | --- | --- | --- |
| 22:33:25 | Open A | null | null | "light" | [01: starting state](storage-demo/evidence/2026-12-16-english-retest/01-a-existing-local-value.jpg) |
| 22:34:05 | Seed A | 1 | "1" | "dark" | [02: seed](storage-demo/evidence/2026-12-16-english-retest/02-a-seed.jpg) |
| 22:34:36 | Full reload A, no reseed | null | "1" | "dark" | [03: reload](storage-demo/evidence/2026-12-16-english-retest/03-a-after-reload.jpg) |
| 22:34:42 | Open fresh B using the noopener link | null | null | "dark" | [04: fresh tab](storage-demo/evidence/2026-12-16-english-retest/04-b-new-noopener-tab.jpg) |
| 22:35:00 | Change B's session | null | "2" | "dark" | [05: session](storage-demo/evidence/2026-12-16-english-retest/05-b-session-two.jpg) |
| 22:35:06 | Change B's local theme | null | "2" | "light" | [06: local](storage-demo/evidence/2026-12-16-english-retest/06-b-local-light.jpg) |
| 22:35:35 | Read A again | null | "1" | "light" | [09: reread A](storage-demo/evidence/2026-12-16-english-retest/09-a-read-shared-local.jpg) |
| 22:35:54 | Close A; read B | null | "2" | "light" | [10: B remains](storage-demo/evidence/2026-12-16-english-retest/10-b-after-closing-a.jpg) |
| 22:36:27 | After closing B, enter the URL in blank C | null | null | "light" | [11: fresh C](storage-demo/evidence/2026-12-16-english-retest/11-c-new-after-closing-a-b.jpg) |
| 22:36:32 | Keep C open; restore B with Ctrl+Shift+T | null | "2" | "light" | [12: restored B](storage-demo/evidence/2026-12-16-english-retest/12-b-restored-closed-tab.jpg) |

C was opened as a blank tab before B was closed, so the test window stayed open. By the time C loaded the demo, both A and B were closed. The whole browser was not shut down.

![After a full reload](storage-demo/evidence/2026-12-16-english-retest/03-a-after-reload.jpg)

![A fresh independent tab](storage-demo/evidence/2026-12-16-english-retest/04-b-new-noopener-tab.jpg)

### A changed value does not redraw the UI by itself

After B changed localStorage, A still showed its old `"dark"` snapshot, while the event log had received `dark → light`. The [full window](storage-demo/evidence/2026-12-16-english-retest/07-a-stale-display.jpg) and the scrolled view below show the same state.

![Old snapshot and new storage event](storage-demo/evidence/2026-12-16-english-retest/08-a-storage-event-detail.jpg)

The snapshot time was **22:34:36**, the event was **22:35:06**, and this image was saved at **22:35:24**. Only after pressing Read again did A show `"light"`; its own session stayed `"1"`. The demo logs the event without automatically redrawing the snapshot. That made the difference between a stored value and displayed state visible. [MDN: storage event](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event)

Restored B showed `"2"` and navigation type `back_forward`, while fresh C had no session value. This is why I replaced a blanket "cleared when closed" explanation with the distinction between a fresh tab and a restored page session.

### Evidence and limits

There are **13 original JPEG window screenshots**, with no cropping, annotations or translated image text. [Observations and image hashes](storage-demo/evidence/2026-12-16-english-retest/observations.json) separate reading times from image-save times. Values were organised from the live page and accessibility text; they are not a complete automated interaction log.

The bundle also includes [environment data](storage-demo/evidence/2026-12-16-english-retest/environment.json), the [environment screenshot](storage-demo/evidence/2026-12-16-english-retest/13-browser-environment.jpg), and the recorded [HTML](storage-demo/evidence/2026-12-16-english-retest/source/index.en.html), [script](storage-demo/evidence/2026-12-16-english-retest/source/storage-demo.js) and [server](storage-demo/evidence/2026-12-16-english-retest/source/server.js).

I have not tested a full browser restart, private browsing, other browsers, duplicated tabs, a new tab with an opener, different origins, exhausted quota or blocked storage. Reset, API persistence and database saves were not tested. Retention after closing the demo tabs does not establish what happens after restarting Chrome.

Next: [A13: Frontend performance](A13-frontend-performance.md).
