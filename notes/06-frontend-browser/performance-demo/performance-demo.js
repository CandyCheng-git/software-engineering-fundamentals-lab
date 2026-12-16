"use strict";
const modes = ["all", "client-page", "server-page", "virtual"];
const english = document.documentElement.lang === "en";
const labels = english
  ? { all: "All rows", "client-page": "Client page", "server-page": "API page", virtual: "Virtual rows" }
  : { all: "全部行", "client-page": "前端 50 行", "server-page": "API 50 行", virtual: "虛擬化" };
const viewport = document.getElementById("viewport");
const layer = document.getElementById("layer");
const status = document.getElementById("status");
const rowHeight = 32;
const overscan = 4;
let items = [];
let mode = "all";
let page = 0;
let busy = false;
let sequence = 0;
let scheduled = false;
const report = {
  demo: "A13-performance", createdAt: new Date().toISOString(),
  pageUrl: location.href, pageLanguage: document.documentElement.lang, timeOrigin: performance.timeOrigin,
  comparisonStartedAt: null, comparisonCompletedAt: null, savedAt: null,
  conditions: {
    totalOrders: 10000, pageSize: 50, rowHeight, overscan,
    listViewportHeightCssPx: 384,
    cache: "Server Cache-Control: no-store; fetch cache: no-store",
    transport: "HTTP loopback; no compression or artificial network delay",
    backend: "Synthetic data; responses prepared in memory; no database",
    timing: "fetchBodyMs: fetch through response.text; parseMs: JSON.parse; domAndLayoutMs: build DOM then force layout with getBoundingClientRect; totalToLayoutMs: fetch start through layout. Paint is not measured.",
    repetitions: "One warmup per mode excluded, then five rotating-order rounds",
    throttling: "This demo applies no throttling; external browser or system throttling is not detected. Record any manual settings separately.",
  },
  environment: {
    userAgent: navigator.userAgent, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    devicePixelRatio, viewportWidth: innerWidth, viewportHeight: innerHeight, fullVersionList: null,
  },
  warmups: [], comparisonSamples: [], summary: [], manualSamples: [], functionalChecks: [], errors: [],
};
const ready = navigator.userAgentData?.getHighEntropyValues
  ? navigator.userAgentData.getHighEntropyValues(["fullVersionList"]).then(data => { report.environment.fullVersionList = data.fullVersionList; }).catch(() => {})
  : Promise.resolve();
function environmentView() { document.getElementById("environment").textContent = JSON.stringify({ conditions: report.conditions, environment: report.environment }, null, 2); }
ready.then(environmentView);
environmentView();
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const round = number => Math.round(number * 100) / 100;
function makeRow(item, index, virtual) {
  const row = document.createElement("div");
  row.className = "order-row";
  row.dataset.id = item.id;
  row.setAttribute("role", "listitem");
  row.setAttribute("aria-posinset", String(item.id));
  row.setAttribute("aria-setsize", "10000");
  row.textContent = `${String(item.id).padStart(5, "0")} ｜ ${item.customer} ｜ $${item.total} ｜ ${item.status}`;
  if (virtual) row.style.top = `${index * rowHeight}px`;
  return row;
}
function render() {
  const virtual = mode === "virtual";
  layer.className = virtual ? "windowed" : "";
  layer.style.height = virtual ? `${items.length * rowHeight}px` : "auto";
  const start = virtual ? Math.max(0, Math.floor(viewport.scrollTop / rowHeight) - overscan) : 0;
  const end = virtual ? Math.min(items.length, Math.ceil((viewport.scrollTop + viewport.clientHeight) / rowHeight) + overscan) : items.length;
  const fragment = document.createDocumentFragment();
  for (let i = start; i < end; i++) fragment.append(makeRow(items[i], i, virtual));
  layer.replaceChildren(fragment);
}
function currentValues() {
  return {
    mode, page: page + 1, downloadedRows: mode === "server-page" ? items.length : (mode === "client-page" ? 10000 : items.length),
    domRows: layer.childElementCount,
    firstId: Number(layer.firstElementChild?.dataset.id) || null,
    lastId: Number(layer.lastElementChild?.dataset.id) || null,
    scrollTop: viewport.scrollTop, scrollHeight: viewport.scrollHeight, clientHeight: viewport.clientHeight,
  };
}
function showCurrent(extra = {}) {
  const values = { ...currentValues(), ...extra };
  document.getElementById("current").textContent = JSON.stringify(values, null, 2);
  document.getElementById("list-info").textContent = english
    ? `${labels[mode]}: ${values.downloadedRows} rows downloaded; ${values.domRows} list DOM rows; current IDs ${values.firstId}–${values.lastId}`
    : `${labels[mode]}：已下載 ${values.downloadedRows} 行；列表 DOM ${values.domRows} 行；目前 ID ${values.firstId}–${values.lastId}`;
}
function controls() {
  document.querySelectorAll("button").forEach(button => { button.disabled = busy; });
  document.getElementById("save").disabled = busy || !report.comparisonSamples.length;
  const paginated = mode === "client-page" || mode === "server-page";
  document.getElementById("previous").disabled = busy || !paginated || page === 0;
  document.getElementById("next").disabled = busy || !paginated || page >= 199;
  for (const id of ["top", "middle", "bottom"]) document.getElementById(id).disabled = busy || !items.length;
}
async function load(selectedMode, selectedPage = 0) {
  mode = selectedMode; page = selectedPage;
  items = []; layer.replaceChildren(); layer.style.height = "auto"; viewport.scrollTop = 0;
  await frame(); // 上一次列表清理同等下一幀唔計入本次時間。
  const url = new URL("/api/orders", location.href);
  url.search = new URLSearchParams({ limit: mode === "server-page" ? "50" : "10000", offset: mode === "server-page" ? String(page * 50) : "0", sample: String(++sequence) });
  const start = performance.now();
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const text = await response.text();
  const fetched = performance.now();
  const data = JSON.parse(text);
  const parsed = performance.now();
  items = mode === "client-page" ? data.orders.slice(page * 50, page * 50 + 50) : data.orders;
  render();
  layer.lastElementChild?.getBoundingClientRect(); // 刻意強制 style/layout；未量 paint。
  const laidOut = performance.now();
  const resource = performance.getEntriesByName(url.href).at(-1);
  const sample = {
    mode, page: page + 1, at: new Date().toISOString(),
    visibilityState: document.visibilityState, documentHasFocus: document.hasFocus(),
    jsonBodyBytes: new TextEncoder().encode(text).byteLength,
    encodedBodyBytes: resource?.encodedBodySize ?? null,
    transferBytes: resource?.transferSize ?? null,
    requests: 1, downloadedRows: data.orders.length, domRows: layer.childElementCount,
    firstId: Number(layer.firstElementChild?.dataset.id) || null,
    lastId: Number(layer.lastElementChild?.dataset.id) || null,
    fetchBodyMs: round(fetched - start), parseMs: round(parsed - fetched),
    domAndLayoutMs: round(laidOut - parsed), totalToLayoutMs: round(laidOut - start),
  };
  showCurrent(sample);
  return sample;
}
function median(numbers) { const sorted = [...numbers].sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)]; }
function summarize() {
  report.summary = modes.map(value => {
    const samples = report.comparisonSamples.filter(sample => sample.mode === value);
    const result = { mode: value, count: samples.length };
    for (const key of ["jsonBodyBytes", "downloadedRows", "domRows", "fetchBodyMs", "parseMs", "domAndLayoutMs", "totalToLayoutMs"]) result[key] = median(samples.map(sample => sample[key]));
    return result;
  });
  document.getElementById("summary").replaceChildren(...report.summary.map(value => {
    const row = document.createElement("tr");
    for (const text of [labels[value.mode], value.jsonBodyBytes, value.downloadedRows, value.domRows, value.fetchBodyMs, value.parseMs, value.domAndLayoutMs, value.totalToLayoutMs]) {
      const cell = document.createElement("td"); cell.textContent = text; row.append(cell);
    }
    return row;
  }));
}
async function task(work) {
  if (busy) return;
  busy = true; controls();
  try { await ready; await work(); }
  catch (error) {
    report.errors.push({ at: new Date().toISOString(), message: error.message });
    status.textContent = english ? `Not completed: ${error.message}` : `未完成：${error.message}`;
  }
  finally { busy = false; controls(); }
}
for (const button of document.querySelectorAll("[data-mode]")) button.addEventListener("click", () => task(async () => {
  const sample = await load(button.dataset.mode); report.manualSamples.push(sample);
  status.textContent = english ? `Loaded: ${labels[mode]}` : `已載入：${labels[mode]}`;
}));
document.getElementById("compare").addEventListener("click", () => task(async () => {
  report.warmups = []; report.comparisonSamples = []; report.summary = [];
  report.comparisonStartedAt = new Date().toISOString(); report.comparisonCompletedAt = null;
  report.environment.viewportWidth = innerWidth; report.environment.viewportHeight = innerHeight;
  report.conditions.actualListClientHeight = viewport.clientHeight;
  for (const value of modes) { status.textContent = english ? `Warmup: ${labels[value]}` : `暖身：${labels[value]}`; report.warmups.push(await load(value)); }
  for (let cycle = 0; cycle < 5; cycle++) {
    const order = modes.slice(cycle % modes.length).concat(modes.slice(0, cycle % modes.length));
    for (const value of order) {
      status.textContent = english ? `Round ${cycle + 1}/5: ${labels[value]}` : `第 ${cycle + 1}/5 輪：${labels[value]}`;
      report.comparisonSamples.push({ round: cycle + 1, ...await load(value) });
    }
  }
  summarize(); report.comparisonCompletedAt = new Date().toISOString(); environmentView();
  status.textContent = english ? "Comparison complete: 5 samples per mode; medians shown; warmups excluded." : "比較完成：每版 5 次，表內係中位數；暖身唔計。";
}));
for (const [id, delta] of [["previous", -1], ["next", 1]]) document.getElementById(id).addEventListener("click", () => task(async () => {
  const sample = await load(mode, page + delta); report.manualSamples.push(sample);
  report.functionalChecks.push({ action: id, at: new Date().toISOString(), ...currentValues() });
  document.getElementById("checks").textContent = JSON.stringify(report.functionalChecks, null, 2);
  status.textContent = english ? `Now showing page ${page + 1}` : `已切換到第 ${page + 1} 頁`;
}));
for (const id of ["top", "middle", "bottom"]) document.getElementById(id).addEventListener("click", () => task(async () => {
  const maximum = viewport.scrollHeight - viewport.clientHeight;
  viewport.scrollTop = id === "top" ? 0 : id === "middle" ? Math.floor(maximum / 2) : maximum;
  await frame(); if (mode === "virtual") render(); await frame();
  const values = { action: id, at: new Date().toISOString(), ...currentValues() };
  report.functionalChecks.push(values);
  document.getElementById("checks").textContent = JSON.stringify(report.functionalChecks, null, 2);
  showCurrent(); status.textContent = english ? `Scrolled: ${id}` : `已捲動：${id}`;
}));
viewport.addEventListener("scroll", () => {
  if (mode !== "virtual" || scheduled || busy) return;
  scheduled = true;
  requestAnimationFrame(() => { scheduled = false; render(); showCurrent(); });
});
document.getElementById("save").addEventListener("click", () => task(async () => {
  report.savedAt = new Date().toISOString();
  const response = await fetch("/results", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) });
  if (!response.ok) throw new Error(english ? `Save HTTP ${response.status}` : `儲存 HTTP ${response.status}`);
  const saved = await response.json();
  status.textContent = english ? `Saved: ${saved.filename}` : `已儲存：${saved.filename}`;
}));
controls();
