"use strict";
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const origin = "http://127.0.0.1:8767";
const routes = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]], ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/index.en.html", ["index.en.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]], ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/preview.svg", ["preview.svg", "image/svg+xml"]],
]);
http.createServer(async (request, response) => {
  const pathname = new URL(request.url, origin).pathname;
  try {
    let body;
    let contentType;
    if (request.method === "POST" && pathname === "/results" && request.headers.origin === origin) {
      let text = "";
      for await (const chunk of request) { text += chunk; if (text.length > 100000) { response.writeHead(413); response.end(); return; } }
      const data = JSON.parse(text);
      if (data.demo !== "A14-url-to-page" || !data.navigation || !Array.isArray(data.resources)) { response.writeHead(400); response.end(); return; }
      const filename = `results-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
      await fs.writeFile(path.join(__dirname, filename), JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
      body = Buffer.from(JSON.stringify({ filename })); contentType = "application/json; charset=utf-8";
    } else if (request.method === "GET" && pathname === "/api/orders") {
      await new Promise(resolve => setTimeout(resolve, 300));
      body = Buffer.from(JSON.stringify({ orders: [{ id: 101, item: "Notebook" }, { id: 102, item: "Pen" }, { id: 103, item: "Folder" }] }));
      contentType = "application/json; charset=utf-8";
    } else if (request.method === "GET" && routes.has(pathname)) {
      const route = routes.get(pathname); body = await fs.readFile(path.join(__dirname, route[0])); contentType = route[1];
    } else { response.writeHead(404); response.end("Not found"); return; }
    response.writeHead(200, { "Content-Type": contentType, "Content-Length": body.length, "Cache-Control": "no-store" });
    response.end(body);
  } catch (error) { response.writeHead(500); response.end(error.name); }
}).listen(8767, "127.0.0.1", () => console.log(`A14 demo: ${origin}/`));
