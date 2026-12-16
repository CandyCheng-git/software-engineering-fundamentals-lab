"use strict";
// Capture one real run. Refuse to overwrite an existing record.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");

const python = process.argv[2];
if (!python) throw new Error("Usage: node capture-run.cjs <python-executable>");
const outputDir = __dirname;
const notesRoot = path.resolve(outputDir, "../../../..");
const script = path.join(notesRoot, "notes/04-database/n_plus_one_examples.py");
const hash = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const write = (name, bytes) => fs.writeFileSync(path.join(outputDir, name), bytes, { flag: "wx" });
for (const name of ["stdout.txt", "stderr.txt", "run-record.json", "run-transcript.txt"]) {
  if (fs.existsSync(path.join(outputDir, name))) throw new Error(`Record already exists: ${name}`);
}
const probe = spawnSync(python, ["-c", "import json, sys, sqlite3, django; print(json.dumps({'python': sys.version, 'executable': sys.executable, 'sqlite': sqlite3.sqlite_version, 'django': django.get_version()}))"], { encoding: "utf8", cwd: notesRoot });
if (probe.status !== 0) throw new Error(probe.stderr || "Environment probe failed");
const environment = JSON.parse(probe.stdout);
const source = fs.readFileSync(script);
fs.mkdirSync(path.join(outputDir, "source"), { recursive: true });
write("source/n_plus_one_examples.py", source);

const startedAt = new Date();
const result = spawnSync(python, ["-u", script], { cwd: notesRoot, encoding: null });
const endedAt = new Date();
if (result.error) throw result.error;
const stdout = result.stdout ?? Buffer.alloc(0);
const stderr = result.stderr ?? Buffer.alloc(0);
write("stdout.txt", stdout);
write("stderr.txt", stderr);
const localTime = (date) => new Intl.DateTimeFormat("en-AU", {
  timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3, hourCycle: "h23"
}).format(date);
const record = {
  topic: "A12 N+1 queries", timezone: "Australia/Sydney",
  startedAtUtc: startedAt.toISOString(), endedAtUtc: endedAt.toISOString(),
  startedAtSydney: localTime(startedAt), endedAtSydney: localTime(endedAt),
  durationMs: endedAt - startedAt,
  executable: python, arguments: ["-u", script], workingDirectory: notesRoot,
  environment, exitCode: result.status, signal: result.signal,
  source: { file: "source/n_plus_one_examples.py", sha256: hash(source) },
  stdout: { file: "stdout.txt", bytes: stdout.length, sha256: hash(stdout) },
  stderr: { file: "stderr.txt", bytes: stderr.length, sha256: hash(stderr) },
  conditions: "Fresh in-memory SQLite database. Three customers and three orders. Query counts include iteration and related-field reads, excluding data setup.",
  screenshotNote: "Screenshots are captured separately from the English saved-output viewer. They are not live terminal captures.",
  timingNote: "durationMs is one complete process run, including startup and setup; it is not a query performance comparison."
};
write("run-record.json", JSON.stringify(record, null, 2) + "\n");
const transcript = [
  "A12 N+1 queries - saved process output",
  "This file was opened after the run. It is not a live terminal.",
  "", "Command: python -u notes/04-database/n_plus_one_examples.py",
  `Run started (Sydney, AEDT UTC+11): ${record.startedAtSydney}`,
  `Run ended   (Sydney, AEDT UTC+11): ${record.endedAtSydney}`,
  `Run started (UTC): ${record.startedAtUtc}`, `Run ended   (UTC): ${record.endedAtUtc}`,
  "", `Python: ${environment.python}`, `SQLite: ${environment.sqlite}`, `Django: ${environment.django}`,
  `Exit code: ${result.status}`, "Database: fresh in-memory SQLite; setup excluded from query counts.",
  "", "--- STDOUT (complete, verbatim) ---", stdout.toString("utf8").trimEnd(),
  "--- END STDOUT ---", "", `STDERR bytes: ${stderr.length}`,
  stderr.length ? stderr.toString("utf8") : "No stderr output.",
  "", "The script checks both query counts and returned rows for every case.",
  "This run does not measure query latency, production databases or large datasets.",
  "Raw stdout.txt, stderr.txt, source and SHA-256 hashes are saved beside this file.", ""
].join("\n");
write("run-transcript.txt", transcript);
process.stdout.write(transcript);
if (result.status !== 0) process.exitCode = result.status ?? 1;
