"use strict";
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const origin = "http://127.0.0.1:8766";
const orders = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  customer: `Customer ${String(i % 1000 + 1).padStart(4, "0")}`,
  total: (1000 + i % 9000).toFixed(2),
  status: ["Pending", "Paid", "Shipped"][i % 3],
}));
// 預先準備回應，令今次比較集中喺資料量同瀏覽器工作，冇資料庫。
const bodies = new Map();
function bodyFor(limit, offset) {
  const key = `${limit}:${offset}`;
  if (!bodies.has(key)) bodies.set(key, Buffer.from(JSON.stringify({ total: orders.length, offset, limit, orders: orders.slice(offset, offset + limit) })));
  return bodies.get(key);
}
bodyFor(10000, 0);
bodyFor(50, 0);
const routes = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/index.en.html", ["index.en.html", "text/html; charset=utf-8"]],
  ["/performance-demo.js", ["performance-demo.js", "text/javascript; charset=utf-8"]],
]);
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, origin);
  try {
    if (request.method === "GET" && url.pathname === "/api/orders") {
      const limit = Number(url.searchParams.get("limit"));
      const offset = Number(url.searchParams.get("offset"));
      if (![50, 10000].includes(limit) || !Number.isInteger(offset) || offset < 0 || offset >= orders.length) {
        response.writeHead(400); response.end("Invalid page"); return;
      }
      const body = bodyFor(limit, offset);
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Content-Length": body.length });
      response.end(body); return;
    }
    if (request.method === "POST" && url.pathname === "/results" && request.headers.origin === origin) {
      let body = "";
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 1000000) { response.writeHead(413); response.end("Too large"); return; }
      }
      const data = JSON.parse(body);
      if (data.demo !== "A13-performance" || !Array.isArray(data.comparisonSamples) || !data.comparisonSamples.length) {
        response.writeHead(400); response.end("Missing comparison samples"); return;
      }
      const filename = `results-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
      await fs.writeFile(path.join(__dirname, filename), JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      response.end(JSON.stringify({ filename })); return;
    }
    const route = routes.get(url.pathname);
    if (request.method !== "GET" || !route) { response.writeHead(404); response.end("Not found"); return; }
    const body = await fs.readFile(path.join(__dirname, route[0]));
    response.writeHead(200, { "Content-Type": route[1], "Cache-Control": "no-store" });
    response.end(body);
  } catch (error) {
    response.writeHead(500); response.end(error.name);
  }
});
server.listen(8766, "127.0.0.1", () => console.log(`A13 demo: ${origin}/`));
