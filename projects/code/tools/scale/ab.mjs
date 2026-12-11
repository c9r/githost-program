#!/usr/bin/env node
// scale-line, 2026-12-10. The clone-memory check (Results, "Clone memory: Worker or runtime?"):
// stream one stored pack from a serve's R2 two ways and watch workerd's RSS and footprint, so a
// Worker's own buffering can be told from the local runtime's (workerd's R2 simulation, I/O).
//   native: the R2 object's body returned as the Response (no JS touches the bytes);
//   slices: the same bytes through packstore.ts readPack (1 MiB BYOB slices), as clones read them.
// Needs a temporary route in apps/gateway/src/index.ts (`/__scale/r2?key=&mode=`, never committed;
// see the notebook) and pidrss. Usage: node ab.mjs GITHOST STATE KEY MODE[,MODE…] OUT.json
// Each run starts its own serve, so the first stream in a fresh process is measured cold.
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { loadavg } from "node:os";

const execFileP = promisify(execFile);
const [githost, state, key, modes, out] = process.argv.slice(2);
const PIDRSS = process.env.PIDRSS || join(process.env.TMPDIR, "pidrss");
const say = (s) => console.error(`[ab ${new Date().toISOString().slice(11, 19)}] ${s}`);
const port = await new Promise((r) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const serve = spawn(process.execPath, [join(githost, "scripts/serve.mjs")], {
  cwd: githost, env: { ...process.env, PORT: String(port), GITHOST_STATE_DIR: state, RUNNER_URL: "http://127.0.0.1:9" }, stdio: ["ignore", "pipe", "pipe"], detached: true,
});
const stop = () => new Promise((r) => { if (serve.exitCode !== null) return r(); serve.once("exit", r); try { process.kill(-serve.pid, "SIGTERM"); } catch { r(); } });
for (const s of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(s, async () => { await stop(); process.exit(143); });
await new Promise((ok, bad) => {
  let buf = "";
  const on = (d) => { buf += d; if (/ready/.test(buf)) ok(); };
  serve.stdout.on("data", on); serve.stderr.on("data", on);
  serve.once("exit", (c) => bad(new Error(`serve exited ${c}`)));
  setTimeout(() => bad(new Error("serve not ready in 300 s")), 300_000);
});
async function procs() {
  const { stdout } = await execFileP(PIDRSS, [], { maxBuffer: 1 << 24 });
  return stdout.trim().split("\n").map((l) => { const [pid, ppid, rss, fp, ...n] = l.split(" "); return { pid: +pid, ppid: +ppid, rss: +rss, fp: +fp, cmd: n.join(" ") }; });
}
const all = await procs();
const kids = new Set([serve.pid]);
for (let g = true; g; ) { g = false; for (const p of all) if (kids.has(p.ppid) && !kids.has(p.pid)) { kids.add(p.pid); g = true; } }
const wd = all.filter((p) => kids.has(p.pid) && /^workerd/.test(p.cmd)).sort((a, b) => b.rss - a.rss)[0].pid;
const mem = async () => (await procs()).find((p) => p.pid === wd);
const MB = (x) => Math.round(x / 1048576);
const results = { key, port, load: loadavg()[0], runs: [] };
for (const mode of modes.split(",")) {
  await new Promise((r) => setTimeout(r, 2000));
  const before = await mem();
  let peakR = before.rss, peakF = before.fp, on = true;
  const loop = (async () => { while (on) { const m = await mem(); peakR = Math.max(peakR, m.rss); peakF = Math.max(peakF, m.fp); await new Promise((r) => setTimeout(r, 25)); } })();
  const t0 = performance.now();
  const res = await fetch(`http://127.0.0.1:${port}/__scale/r2?key=${encodeURIComponent(key)}&mode=${mode}`);
  let bytes = 0;
  for await (const c of res.body) bytes += c.byteLength;
  const ms = Math.round(performance.now() - t0);
  on = false; await loop;
  await new Promise((r) => setTimeout(r, 2000));
  const after = await mem();
  const r = { mode, status: res.status, bytes, ms, rssBeforeMB: MB(before.rss), rssDeltaMB: MB(peakR - before.rss), rssAfterMB: MB(after.rss), fpBeforeMB: MB(before.fp), fpDeltaMB: MB(peakF - before.fp), fpAfterMB: MB(after.fp), load: loadavg()[0] };
  results.runs.push(r);
  say(JSON.stringify(r));
}
writeFileSync(out, JSON.stringify(results, null, 2));
await stop();
process.exit(0);
