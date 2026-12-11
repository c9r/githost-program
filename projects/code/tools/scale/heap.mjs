#!/usr/bin/env node
// scale-line, 2026-12-10. Sample the gateway isolate's V8 heap through wrangler's inspector while a
// measurement runs: Runtime.getHeapUsage (usedSize, totalSize, and backingStorageSize, the
// ArrayBuffer backing stores held outside the JS heap), once a second, as JSON lines.
// Tells a Worker's own memory (heap + ArrayBuffers, which count against the 128 MB limit) from
// the local runtime's (workerd's R2/DO simulation, allocator, I/O buffers), which RSS mixes.
// Needs scripts/serve.mjs run with --inspector-port set (SCALE_INSPECTOR_PORT; a local patch).
// The inspector proxy refuses a socket without a devtools Origin, so this uses githost's `ws`.
// Usage: node heap.mjs GITHOST PORT OUT.jsonl  (until killed, or the inspector closes)
import { appendFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const [githost, port, out] = process.argv.slice(2);
const pnpm = join(githost, "node_modules/.pnpm");
const WebSocket = createRequire(join(pnpm, readdirSync(pnpm).find((d) => /^ws@8\./.test(d)), "node_modules/ws/package.json"))("./index.js");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (;;) {
  try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch {}
  await sleep(2000);
}
appendFileSync(out, JSON.stringify({ at: Date.now(), targets: targets.map((t) => t.title ?? t.id) }) + "\n");
const ws = new WebSocket(targets[0].webSocketDebuggerUrl, { headers: { Origin: "https://devtools.devprod.cloudflare.dev" } });
let id = 0;
const pending = new Map();
ws.on("message", (d) => { const m = JSON.parse(String(d)); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const call = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
await new Promise((r, j) => { ws.on("open", r); ws.on("error", j); });
ws.on("close", () => process.exit(0));
for (;;) {
  const m = await call("Runtime.getHeapUsage");
  appendFileSync(out, JSON.stringify({ at: Date.now(), ...(m.result ?? { error: m.error }) }) + "\n");
  await sleep(1000);
}
