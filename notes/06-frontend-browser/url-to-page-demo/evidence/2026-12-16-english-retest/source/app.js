"use strict";
const moments = { scriptStarted: performance.now() };
const english = document.documentElement.lang === "en";
let loaded = false;
let apiFinished = false;
let report;
const round = value => Math.round(value * 100) / 100;
document.addEventListener("DOMContentLoaded", () => { moments.domContentLoadedListener = performance.now(); });
window.addEventListener("load", () => {
  moments.loadListener = performance.now(); loaded = true; finishWhenReady();
});
function entryFields(entry) {
  return {
    name: new URL(entry.name).pathname + new URL(entry.name).search,
    entryType: entry.entryType, initiatorType: entry.initiatorType,
    nextHopProtocol: entry.nextHopProtocol, responseStatus: entry.responseStatus,
    startTime: round(entry.startTime), fetchStart: round(entry.fetchStart),
    domainLookupStart: round(entry.domainLookupStart), domainLookupEnd: round(entry.domainLookupEnd),
    connectStart: round(entry.connectStart), secureConnectionStart: round(entry.secureConnectionStart), connectEnd: round(entry.connectEnd),
    requestStart: round(entry.requestStart), responseStart: round(entry.responseStart), responseEnd: round(entry.responseEnd), duration: round(entry.duration), networkSpanMs: round(entry.responseEnd - entry.startTime),
    transferSize: entry.transferSize, encodedBodySize: entry.encodedBodySize, decodedBodySize: entry.decodedBodySize,
  };
}
async function finishWhenReady() {
  if (!loaded || !apiFinished || report) return;
  // 離開 load callback 後先讀，令 loadEventEnd 已經填好。
  await new Promise(resolve => setTimeout(resolve, 0));
  const nav = performance.getEntriesByType("navigation")[0];
  const environment = { userAgent: navigator.userAgent, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, viewportWidth: innerWidth, viewportHeight: innerHeight, fullVersionList: null };
  if (navigator.userAgentData?.getHighEntropyValues) {
    try { environment.fullVersionList = (await navigator.userAgentData.getHighEntropyValues(["fullVersionList"])).fullVersionList; } catch {}
  }
  report = {
    demo: "A14-url-to-page", capturedAt: new Date().toISOString(), timeOrigin: performance.timeOrigin, url: location.href, pageLanguage: document.documentElement.lang, environment,
    conditions: { transport: "Plain HTTP loopback, not HTTPS; IP literal, no hostname DNS test", cache: "All server responses Cache-Control: no-store", artificialDelay: "Only /api/orders waits 300 ms on purpose", timing: "Navigation and Resource Timing, application marks; no rendering trace or packet capture" },
    navigation: { ...entryFields(nav), navigationType: nav.type, domInteractive: round(nav.domInteractive), domContentLoadedEventStart: round(nav.domContentLoadedEventStart), domContentLoadedEventEnd: round(nav.domContentLoadedEventEnd), loadEventStart: round(nav.loadEventStart), loadEventEnd: round(nav.loadEventEnd), redirectCount: nav.redirectCount },
    resources: performance.getEntriesByType("resource").filter(entry => new URL(entry.name).origin === location.origin).map(entryFields),
    application: Object.fromEntries(Object.entries(moments).map(([key, value]) => [key, round(value)])),
  };
  document.getElementById("timings").replaceChildren(...[report.navigation, ...report.resources].map(entry => {
    const row = document.createElement("tr");
    for (const value of [entry.name, entry.initiatorType, entry.nextHopProtocol, entry.startTime, entry.responseStart, entry.responseEnd, entry.networkSpanMs]) {
      const cell = document.createElement("td"); cell.textContent = value; row.append(cell);
    }
    return row;
  }));
  document.getElementById("milestones").textContent = JSON.stringify({ navigationType: nav.type, domInteractive: round(nav.domInteractive), DOMContentLoadedEnd: round(nav.domContentLoadedEventEnd), loadEnd: round(nav.loadEventEnd), ...report.application }, null, 2);
  document.getElementById("environment").textContent = JSON.stringify({ environment, conditions: report.conditions }, null, 2);
  document.getElementById("save").disabled = false;
}
async function loadOrders() {
  moments.apiStarted = performance.now();
  document.getElementById("status").textContent = english ? "JavaScript has started. Waiting for API orders." : "JavaScript 已執行，等候 API 訂單。";
  try {
    const response = await fetch("/api/orders", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    moments.apiBodyParsed = performance.now();
    document.getElementById("orders").replaceChildren(...data.orders.map(order => {
      const row = document.createElement("li"); row.textContent = english ? `Order ${order.id}: ${order.item}` : `訂單 ${order.id}：${order.item}`; return row;
    }));
    moments.ordersDomUpdated = performance.now();
    document.getElementById("status").textContent = english ? "Three orders are now in the DOM. This does not measure paint." : "三張訂單已填入 DOM；此時刻唔代表已量到 paint。";
  } catch (error) {
    moments.apiFailed = performance.now(); document.getElementById("status").textContent = error.message;
  }
  apiFinished = true; finishWhenReady();
}
document.getElementById("save").addEventListener("click", async () => {
  try {
    const response = await fetch("/results", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json(); document.getElementById("status").textContent = english ? `Saved: ${result.filename}` : `已儲存：${result.filename}`;
  } catch (error) { document.getElementById("status").textContent = english ? `Save failed: ${error.message}` : `儲存失敗：${error.message}`; }
});
loadOrders();
