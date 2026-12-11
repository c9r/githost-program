#!/usr/bin/env node
// scale-trees, 2026-12-11. v3 git/trees?recursive=1 at the 100,000-entry cap, repeat runs on one
// githost checkout. Makes (once) a small shape, `src.git`: one commit, 120,000 files in
// m/dNN/eN/fNNNN.txt sharing one blob (so the walk truncates at 100k as on the 1M monorepo, at a
// few MB of disk), loads it into a fresh serve, then RUNS times: a fresh serve on that state, a
// small warm-up (the root tree, not recursive), then the recursive tree cold and warm. Per
// request: status, bytes, sha256, ms, x-githost-subrequests, workerd's peak RSS/footprint over
// its level 1.5 s before (sampled with pidrss, as measure.mjs), the engine's, and the load.
// Usage (under projects/web/tools/bounded.sh):
//   node tree-ab.mjs <githost> <workdir> <label> [runs=5]   → <workdir>/<label>.json
import { spawn, execFile, execFileSync } from "node:child_process";
import { createServer } from "node:net";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { randomBytes, createHash } from "node:crypto";
import { loadavg } from "node:os";
import { promisify } from "node:util";

const execFileP = promisify(execFile);
const [githost, work, label, runsArg] = process.argv.slice(2);
const RUNS = Number(runsArg ?? 5);
const W = resolve(work);
mkdirSync(W, { recursive: true });
const say = (s) => console.error(`[tree-ab ${label} ${new Date().toISOString().slice(11, 19)}] ${s}`);
const { waitForLoad } = await import(join(resolve(githost), "tests/load.mjs"));
const PIDRSS = process.env.PIDRSS || join(process.env.TMPDIR, "pidrss");
const GIT_ENV = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_TERMINAL_PROMPT: "0" };

// ---- disk: the program's guard, stop everything under DISK_MIN_GB (25) free.
const freeGB = () => Number(execFileSync("df", ["-k", W], { encoding: "utf8" }).trim().split("\n")[1].split(/\s+/)[3]) / 1e6 * 1.024;
const free0 = freeGB();
let minFree = free0;

// ---- the shape
const src = join(W, "src.git");
if (!existsSync(src)) {
  execFileSync("git", ["init", "-q", "--bare", src], { env: GIT_ENV });
  let s = "blob\nmark :1\ndata 6\nhello\ncommit refs/heads/main\ncommitter T <t@x> 0 +0000\ndata 5\ntree\n";
  for (let d = 0; d < 12; d++) for (let e = 0; e < 10; e++) for (let f = 0; f < 1000; f++)
    s += `M 100644 :1 m/d${String(d).padStart(2, "0")}/e${e}/f${String(f).padStart(4, "0")}.txt\n`;
  execFileSync("git", ["fast-import", "--quiet", "--done"], { cwd: src, input: s + "done\n", env: GIT_ENV, maxBuffer: 1 << 26 });
  say(`shape made: ${src}`);
}

// ---- RSS
async function procs() {
  const { stdout } = await execFileP(PIDRSS, [], { maxBuffer: 1 << 24 });
  return stdout.trim().split("\n").map((l) => { const [pid, ppid, rss, fp, ...name] = l.split(" "); return { pid: +pid, ppid: +ppid, rss: +rss, fp: +fp, cmd: name.join(" ") }; });
}
async function findPids(root) {
  const all = await procs();
  const kids = new Set([root]);
  for (let grew = true; grew; ) { grew = false; for (const p of all) if (kids.has(p.ppid) && !kids.has(p.pid)) { kids.add(p.pid); grew = true; } }
  const mine = all.filter((p) => kids.has(p.pid));
  return { workerd: mine.filter((p) => /^workerd/.test(p.cmd)).sort((a, b) => b.rss - a.rss)[0]?.pid, engine: mine.find((p) => /githost-engin/.test(p.cmd))?.pid };
}
async function rssOf(P) {
  const out = {};
  for (const p of await procs()) if (p.pid === P.workerd || p.pid === P.engine) { out[p.pid] = p.rss; out[`fp${p.pid}`] = p.fp; }
  return out;
}
async function sampled(P, fn) {
  await new Promise((r) => setTimeout(r, 1500));
  const before = await rssOf(P);
  const peak = { ...before };
  let on = true;
  const loop = (async () => { while (on) { const s = await rssOf(P); for (const k in s) peak[k] = Math.max(peak[k] ?? 0, s[k]); await new Promise((r) => setTimeout(r, 25)); } })();
  const load = loadavg()[0];
  const t0 = performance.now();
  const res = await fn();
  const ms = Math.round(performance.now() - t0);
  on = false;
  await loop;
  const mb = (x) => Math.round(((x ?? 0) / 1048576) * 10) / 10;
  return {
    ...res, ms, load: Math.round(load),
    workerdBeforeMB: mb(before[P.workerd]), workerdDeltaMB: mb(peak[P.workerd] - before[P.workerd]), workerdFpDeltaMB: mb(peak[`fp${P.workerd}`] - before[`fp${P.workerd}`]),
    engineDeltaMB: mb(peak[P.engine] - before[P.engine]),
  };
}

// ---- serve
const freePort = () => new Promise((r) => { const s = createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const state = join(W, `state-${label}`);
const TOKEN = randomBytes(16).toString("hex");
let serve, ORIGIN;
async function start() {
  await waitForLoad(say);
  const port = await freePort();
  ORIGIN = `http://127.0.0.1:${port}`;
  serve = spawn("node", ["scripts/serve.mjs"], {
    cwd: githost, detached: true, stdio: ["ignore", "pipe", "ignore"],
    env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: TOKEN, GITHOST_STATE_DIR: state, SUBREQUEST_BUDGET: "count", RUNNER_URL: "http://127.0.0.1:9" },
  });
  await new Promise((ok, bad) => {
    let buf = "";
    serve.stdout.on("data", (d) => { buf += d; if (/ready/.test(buf)) ok(); });
    serve.on("exit", (c) => bad(new Error(`serve exited ${c}`)));
    setTimeout(() => bad(new Error("serve not ready in 600 s")), 600_000);
  });
  return findPids(serve.pid);
}
async function stop() {
  if (!serve || serve.exitCode !== null) return;
  try { process.kill(-serve.pid, "SIGTERM"); } catch {}
  for (let i = 0; i < 600; i++) { try { process.kill(-serve.pid, 0); } catch { return; } await new Promise((r) => setTimeout(r, 100)); }
}
for (const s of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(s, async () => { await stop(); process.exit(143); });
setInterval(async () => {
  const f = freeGB();
  minFree = Math.min(minFree, f);
  if (f < Number(process.env.DISK_MIN_GB || 25)) { say(`DISK GUARD: ${f.toFixed(1)} GB free: stopping`); await stop(); process.exit(3); }
}, 2000).unref();

const results = { label, githost: execFileSync("git", ["rev-parse", "HEAD"], { cwd: githost, encoding: "utf8" }).trim(), runs: [], freeGBStart: Math.round(free0 * 10) / 10 };
const out = join(W, `${label}.json`);
const save = () => writeFileSync(out, JSON.stringify({ ...results, freeGBMin: Math.round(minFree * 10) / 10 }, null, 1));
try {
  rmSync(state, { recursive: true, force: true });
  await start();
  const admin = async (p, body) => {
    const r = await fetch(ORIGIN + p, { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`${p}: ${r.status} ${await r.text()}`);
    return r.json();
  };
  const agent = await admin("/acceptance/agents", { name: `trees${Date.now().toString(36)}` });
  const repo = await admin("/acceptance/repos", { name: "trees", writers: [agent.name], readers: [] });
  const push = repo.url.replace("://", `://${encodeURIComponent(agent.name)}:${agent.token}@`);
  execFileSync("git", ["push", "-q", push, "main"], { cwd: src, env: GIT_ENV });
  say("loaded");
  const auth = "Basic " + Buffer.from(`${agent.name}:${agent.token}`).toString("base64");
  const V = "/api/v3/repos/acceptance/trees";
  const get = async (p) => {
    const r = await fetch(ORIGIN + p, { headers: { authorization: auth } });
    const buf = Buffer.from(await r.arrayBuffer());
    return { status: r.status, bytes: buf.length, sha256: createHash("sha256").update(buf.toString("latin1").replaceAll(ORIGIN, "ORIGIN"), "latin1").digest("hex").slice(0, 16) /* origin out: each serve has its own port */, subrequests: r.headers.get("x-githost-subrequests"), contentType: r.headers.get("content-type"), etag: !!r.headers.get("etag"), contentLength: r.headers.get("content-length") };
  };
  for (let i = 0; i < RUNS; i++) {
    await stop();
    const P = await start();
    await get(`${V}/git/trees/main`); // warm-up: the isolate, auth, Repo state, the engine route
    await waitForLoad(say);
    const cold = await sampled(P, () => get(`${V}/git/trees/main?recursive=1`));
    const warm = await sampled(P, () => get(`${V}/git/trees/main?recursive=1`));
    results.runs.push({ run: i + 1, cold, warm });
    say(`run ${i + 1}: cold +${cold.workerdDeltaMB} MB ${cold.ms} ms, warm +${warm.workerdDeltaMB} MB ${warm.ms} ms, ${cold.bytes} B ${cold.sha256}, subreq ${cold.subrequests}, load ${cold.load}`);
    save();
  }
} finally {
  await stop();
  save();
  rmSync(state, { recursive: true, force: true });
}
process.exit(0);
