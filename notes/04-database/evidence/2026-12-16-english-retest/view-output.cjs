"use strict";
// Display saved output bytes only. This server never executes the experiment.
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const files = new Set(["run-transcript.txt", "stdout.txt", "stderr.txt", "run-record.json"]);
const server = http.createServer(async (request, response) => {
  const name = request.url === "/" ? "run-transcript.txt" : request.url.slice(1);
  if (request.method !== "GET" || !files.has(name)) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  try {
    const bytes = await fs.readFile(path.join(__dirname, name));
    response.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
    response.end(bytes);
  } catch {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Cannot read saved output");
  }
});
server.listen(8768, "127.0.0.1", () => console.log("A12 saved-output viewer: http://127.0.0.1:8768/run-transcript.txt"));
