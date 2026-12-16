"use strict";
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const routes = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/index.en.html", ["index.en.html", "text/html; charset=utf-8"]],
  ["/storage-demo.js", ["storage-demo.js", "text/javascript; charset=utf-8"]],
]);
const server = http.createServer(async (request, response) => {
  const route = routes.get(request.url);
  if (!route) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  try {
    const body = await fs.readFile(path.join(__dirname, route[0]));
    response.writeHead(200, { "Content-Type": route[1], "Cache-Control": "no-store" });
    response.end(body);
  } catch {
    response.writeHead(500);
    response.end("Cannot read demo file");
  }
});
server.listen(8765, "127.0.0.1", () => console.log("A11 demo: http://127.0.0.1:8765/"));
