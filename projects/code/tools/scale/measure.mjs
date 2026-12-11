#!/usr/bin/env node
// scale-line, 2026-12-10. Serve githost on a shape made by gen.mjs, load it as pushes of at most
// ~96 MiB, then measure every served path once cold and once warm. Per request: the
// x-githost-subrequests header, x-githost-path, status, bytes, wall time, and the peak RSS of
// workerd (Worker + DOs, local) and of the engine (the Container's stand-in) above their level just
// before the request, sampled every 25 ms. Results: <shapedir>/results.json; serve log:
// <shapedir>/serve.log. Run under projects/web/tools/bounded.sh.
// Usage: node measure.mjs <githost> <shapedir> [--skip-load] [--only a,b]
import { spawn, execFile, execFileSync } from "node:child_process";
import { createServer } from "node:net";
import { readFileSync, writeFileSync, openSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { randomBytes, createHash } from "node:crypto";
import { promisify } from "node:util";

const execFileP = promisify(execFile);
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const [githost, shapeDir] = args.filter((a) => !a.startsWith("--") && a !== opt("--only")).map((p) => resolve(p));
const only = opt("--only")?.split(",");
const meta = JSON.parse(readFileSync(join(shapeDir, "meta.json"), "utf8"));
const NAME = meta.shape.replace(/[^a-z0-9]/g, "");
const stateDir = join(shapeDir, "state");
const resultsPath = join(shapeDir, "results.json");
const results = existsSync(resultsPath) ? JSON.parse(readFileSync(resultsPath, "utf8")) : { shape: meta, cases: {} };
results.search ??= {};
const save = () => writeFileSync(resultsPath, JSON.stringify(results, null, 1));
const say = (s) => console.error(`[measure ${new Date().toISOString().slice(11, 19)}] ${s}`);
const { waitForLoad } = await import(join(githost, "tests/load.mjs"));

const freePort = () => new Promise((r) => { const s = createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });

// ---------------------------------------------------------------- processes and RSS
// ps and top are setuid and refused in the sandbox: pidrss (pidrss.c, libproc) lists the processes
// this command may inspect, its own descendants: "pid ppid rss footprint name".
const PIDRSS = process.env.PIDRSS || join(process.env.TMPDIR, "pidrss");
async function procs() {
  const { stdout } = await execFileP(PIDRSS, [], { maxBuffer: 1 << 24 });
  return stdout.trim().split("\n").map((l) => { const [pid, ppid, rss, fp, ...name] = l.split(" "); return { pid: +pid, ppid: +ppid, rss: +rss, fp: +fp, cmd: name.join(" ") }; });
}
async function findPids(root) {
  const all = await procs();
  const kids = new Set([root]);
  for (let grew = true; grew; ) { grew = false; for (const p of all) if (kids.has(p.ppid) && !kids.has(p.pid)) { kids.add(p.pid); grew = true; } }
  const mine = all.filter((p) => kids.has(p.pid));
  const workerd = mine.filter((p) => /^workerd/.test(p.cmd)).sort((a, b) => b.rss - a.rss)[0];
  const engine = mine.find((p) => /githost-engin/.test(p.cmd));
  return { workerd: workerd?.pid, engine: engine?.pid };
}
async function rssOf(pids) {
  const want = new Set(pids.filter(Boolean));
  const out = {};
  for (const p of await procs()) if (want.has(p.pid)) { out[p.pid] = p.rss; out[`fp${p.pid}`] = p.fp; }
  return out;
}
/** Run fn while sampling RSS; returns fn's result plus RSS before/peak/after (bytes). */
async function sampled(P, fn) {
  await new Promise((r) => setTimeout(r, 1500)); // idle before
  const before = await rssOf([P.workerd, P.engine]);
  const peak = { ...before };
  let on = true;
  const loop = (async () => { while (on) { const s = await rssOf([P.workerd, P.engine]); for (const k in s) peak[k] = Math.max(peak[k] ?? 0, s[k]); await new Promise((r) => setTimeout(r, 25)); } })();
  const t0 = performance.now();
  let res, error;
  try { res = await fn(); } catch (e) { error = String(e.message ?? e).slice(0, 300); }
  const ms = Math.round(performance.now() - t0);
  on = false;
  await loop;
  const after = await rssOf([P.workerd, P.engine]);
  const mb = (x) => Math.round((x ?? 0) / 1048576);
  return {
    ...res, error, ms,
    workerdBeforeMB: mb(before[P.workerd]), workerdDeltaMB: mb(peak[P.workerd] - before[P.workerd]), workerdAfterMB: mb(after[P.workerd]),
    workerdFootprintDeltaMB: mb(peak[`fp${P.workerd}`] - before[`fp${P.workerd}`]), engineFootprintPeakMB: mb(peak[`fp${P.engine}`]),
    engineBeforeMB: mb(before[P.engine]), engineDeltaMB: mb(peak[P.engine] - before[P.engine]), enginePeakMB: mb(peak[P.engine]),
  };
}

// ---------------------------------------------------------------- serve
const port = await freePort();
const ORIGIN = `http://127.0.0.1:${port}`;
const TOKEN = randomBytes(16).toString("hex");
const logFd = openSync(join(shapeDir, "serve.log"), "a");
await waitForLoad((s) => say(s));
say(`serve on ${port}, state ${stateDir}`);
const serve = spawn("node", ["scripts/serve.mjs"], {
  cwd: githost, detached: true, stdio: ["ignore", "pipe", logFd],
  env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: TOKEN, GITHOST_STATE_DIR: stateDir, SUBREQUEST_BUDGET: "count", STRICT: process.env.STRICT ?? "1" },
});
let stopped = false;
const stop = async () => {
  if (stopped) return; stopped = true;
  try { process.kill(-serve.pid, "SIGTERM"); } catch {}
  for (let i = 0; i < 300; i++) { try { process.kill(-serve.pid, 0); } catch { return; } await new Promise((r) => setTimeout(r, 100)); }
};
for (const s of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(s, async () => { await stop(); process.exit(143); });
await new Promise((ok, bad) => {
  let buf = "";
  serve.stdout.on("data", (d) => { buf += d; if (/ready/.test(buf)) ok(); });
  serve.on("exit", (c) => bad(new Error(`serve exited ${c}`)));
  setTimeout(() => bad(new Error("serve not ready in 300 s")), 300_000);
});
let P = await findPids(serve.pid);
// Disk guard (brief: free never below 20 GB): every DISK_POLL_MS (2 s); under DISK_MIN_GB (25) stop all; a load starts only with DISK_START_GB (40) free.
const DISK_MIN = Number(process.env.DISK_MIN_GB || 25) * 1e9;
const DISK_START = Number(process.env.DISK_START_GB || 40) * 1e9;
const freeBytes = () => Number(execFileSync("df", ["-k", shapeDir], { encoding: "utf8" }).trim().split("\n")[1].split(/\s+/)[3]) * 1024;
results.minFreeGB = Math.min(results.minFreeGB ?? Infinity, freeBytes() / 1e9);
if (!flag("--skip-load") && freeBytes() < DISK_START) { say(`only ${(freeBytes() / 1e9).toFixed(1)} GB free < ${DISK_START / 1e9} to start a load: stopping`); await stop(); process.exit(4); }
setInterval(async () => {
  const f = freeBytes();
  results.minFreeGB = Math.min(results.minFreeGB, f / 1e9);
  if (f < DISK_MIN) { say(`DISK GUARD: ${(f / 1e9).toFixed(1)} GB free < ${DISK_MIN / 1e9}: stopping`); results.diskGuard = new Date().toISOString(); save(); await stop(); process.exit(3); }
}, Number(process.env.DISK_POLL_MS || 2000)).unref();
say(`ready; workerd ${P.workerd}, engine ${P.engine}`);

const admin = async (method, p, body) => {
  const r = await fetch(ORIGIN + p, { method, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${method} ${p}: ${r.status} ${await r.text()}`);
  return r.json();
};

// Identity: a fresh agent each serve (tokens don't survive a new ACCEPTANCE_TOKEN? they do: state persists).
const idPath = join(shapeDir, "identity.json");
let id = existsSync(idPath) && flag("--skip-load") ? JSON.parse(readFileSync(idPath, "utf8")) : null;
if (!id) {
  const agent = await admin("POST", "/acceptance/agents", { name: `scale${Date.now().toString(36)}` });
  const repo = await admin("POST", "/acceptance/repos", { name: NAME, writers: [agent.name], readers: [] });
  id = { agent: agent.name, token: agent.token, url: repo.url };
  writeFileSync(idPath, JSON.stringify(id));
}
const basic = "Basic " + Buffer.from(`${id.agent}:${id.token}`).toString("base64");
const authUrl = id.url.replace("://", `://${encodeURIComponent(id.agent)}:${id.token}@`).replace(/:\d+\//, `:${port}/`);
const repoUrl = id.url.replace(/:\d+\//, `:${port}/`);
const src = join(shapeDir, "src.git");
const GIT_ENV = { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_TERMINAL_PROMPT: "0" };

async function gitPush(refspecs, extra = []) {
  const t0 = performance.now();
  const { stdout = "", stderr = "", code } = await execFileP("git", ["push", "--porcelain", ...extra, authUrl, ...refspecs], { cwd: src, env: { ...GIT_ENV, GIT_TRACE_CURL: "1", GIT_TRACE_CURL_NO_DATA: "1", ...(process.env.PUSH_TRACE ? { GIT_TRACE: "1", GIT_TRACE_PERFORMANCE: "1" } : {}) }, maxBuffer: 1 << 28 }).catch((e) => e);
  // PUSH_TRACE=1 (scale-worker): keep each push's full stderr (GIT_TRACE timestamps) beside results.
  if (process.env.PUSH_TRACE) writeFileSync(join(shapeDir, `push-${Date.now()}.log`), stderr);
  const sub = [...stderr.matchAll(/x-githost-subrequests: (\d+)/gi)].map((m) => +m[1]);
  return { ms: Math.round(performance.now() - t0), subrequests: sub, ok: !code && !/\[rejected\]|\[remote rejected\]|^!/m.test(stdout), out: (stdout + stderr.split("\n").filter((l) => !/^\d\d:\d\d|^=>|^<=|^\s*$|^Info|trace/.test(l)).join("\n")).slice(-400) };
}

// ---------------------------------------------------------------- storage counts
function walk(dir, f) { if (!existsSync(dir)) return; for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); e.isDirectory() ? walk(p, f) : f(p); } }
function storage() {
  const out = { r2Blobs: 0, r2Bytes: 0, engineFiles: 0, enginePacks: 0, engineBytes: 0, stateBytes: 0 };
  walk(join(stateDir, "wrangler"), (p) => { const s = statSync(p).size; out.stateBytes += s; if (/\/r2\//.test(p) && /\/blobs\//.test(p)) { out.r2Blobs++; out.r2Bytes += s; } });
  walk(join(stateDir, "engine"), (p) => { const s = statSync(p).size; out.engineFiles++; out.engineBytes += s; if (p.endsWith(".pack")) out.enginePacks++; });
  // R2 object keys, from miniflare's object sqlite (immutable: a snapshot, no locks).
  try {
    const rows = sql(join(stateDir, "wrangler/v3/r2/miniflare-R2BucketObject"), "select key from _mf_objects").map((r) => r[0]);
    out.r2Objects = rows.length;
    out.r2Packs = rows.filter((k) => /^packs\//.test(k)).length;
    out.r2Tmp = rows.filter((k) => /^tmp\//.test(k)).length;
    out.r2Search = rows.filter((k) => /^search\//.test(k)).length;
  } catch (e) { out.r2Err = String(e.message).slice(0, 200); }
  try {
    const packs = sql(join(stateDir, "wrangler/v3/do/githost-gateway-Repo"), "select bytes, objects, duplicates from packs");
    out.livePacks = packs.length;
    out.livePackBytes = packs.map((r) => +r[0]);
    out.dupPacks = packs.filter((r) => +r[2] > 0).length;
    out.garbage = +sql(join(stateDir, "wrangler/v3/do/githost-gateway-Repo"), "select count(*) from pack_garbage")[0][0];
  } catch (e) { out.packErr = String(e.message).slice(0, 200); }
  return out;
}
/** Rows of `query` against the one non-metadata sqlite in `dir` (a DO class or R2), as a snapshot. */
function sql(dir, query) {
  const f = readdirSync(dir).find((n) => n.endsWith(".sqlite") && n !== "metadata.sqlite");
  if (!f) return [];
  const out = execFileSync("sqlite3", ["-separator", "\t", `file:${join(dir, f)}?immutable=1`, query], { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
  return out ? out.split("\n").map((l) => l.split("\t")) : [];
}
function searchState() {
  const d = join(stateDir, "wrangler/v3/do/githost-gateway-Search");
  try {
    const [ix] = sql(d, `select indexed, stats from code_index where repo = '${NAME}'`);
    const [cw] = sql(d, `select indexed_tip, walk_tip, cursor from commit_walk where repo = '${NAME}'`);
    const [n] = sql(d, `select count(*) from commits`);
    return { indexed: ix?.[0], stats: ix?.[1] && JSON.parse(ix[1]), walkTip: cw?.[0], walking: cw?.[1] || undefined, commitsIndexed: +(n?.[0] ?? 0) };
  } catch (e) { return { err: String(e.message).slice(0, 200) }; }
}
async function packList() {
  const r = await fetch(`${ORIGIN}/api/repos/${NAME}/packs`, { headers: { authorization: basic } }).catch(() => null);
  return r && r.ok ? r.json() : null;
}

// ---------------------------------------------------------------- git wire helpers
const pkt = (s) => { const b = Buffer.from(s); return Buffer.concat([Buffer.from((b.length + 4).toString(16).padStart(4, "0")), b]); };
const FLUSH = Buffer.from("0000"), DELIM = Buffer.from("0001");
async function drain(res) {
  let bytes = 0;
  const reader = res.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; bytes += value.length; }
  return bytes;
}
function hdrs(res) { return { status: res.status, subrequests: Number(res.headers.get("x-githost-subrequests") ?? NaN), path: res.headers.get("x-githost-path") ?? undefined }; }
async function v2(cmd, body) {
  const r = await fetch(`${repoUrl}/git-upload-pack`, { method: "POST", headers: { authorization: basic, "git-protocol": "version=2", "content-type": "application/x-git-upload-pack-request" }, body: Buffer.concat([pkt(`command=${cmd}\n`), pkt("agent=git/2.50\n"), pkt("object-format=sha1\n"), DELIM, ...body, FLUSH]) });
  return r;
}
async function lsRefs() {
  const r = await v2("ls-refs", [pkt("peel\n"), pkt("symrefs\n"), pkt("ref-prefix HEAD\n"), pkt("ref-prefix refs/heads/\n"), pkt("ref-prefix refs/tags/\n")]);
  const buf = Buffer.from(await r.arrayBuffer());
  const oids = new Set();
  let n = 0;
  for (let i = 0; i + 4 <= buf.length; ) { const len = parseInt(buf.subarray(i, i + 4).toString(), 16); if (!len) { i += 4; continue; } const line = buf.subarray(i + 4, i + len).toString(); oids.add(line.slice(0, 40)); n++; i += len; }
  return { ...hdrs(r), bytes: buf.length, refs: n, oids: [...oids] };
}
async function fetchPack(wants, haves) {
  const body = [pkt("thin-pack\n"), pkt("ofs-delta\n"), pkt("no-progress\n"), ...wants.map((w) => pkt(`want ${w}\n`)), ...haves.map((h) => pkt(`have ${h}\n`)), pkt("done\n")];
  const r = await v2("fetch", body);
  return { ...hdrs(r), bytes: await drain(r) };
}
async function get(p, accept) {
  const r = await fetch(ORIGIN + p, { headers: { authorization: basic, ...(accept ? { accept } : {}) } });
  const h = hdrs(r);
  const bytes = await drain(r);
  return { ...h, bytes, cached: r.headers.get("x-githost-archive-cached") ?? undefined };
}

// ---------------------------------------------------------------- load
const A = `/api/repos/${NAME}`, V = `/api/v3/repos/acceptance/${NAME}`;
if (!flag("--skip-load")) {
  results.load = { pushes: [], started: new Date().toISOString() };
  let i = 0;
  // LOAD_EVERY=k pushes every k-th step (and the last): fewer, larger pushes (needs STRICT=0 past 100 MB).
  const every = Number(process.env.LOAD_EVERY || 1);
  const steps = meta.steps.filter((_, k) => (k + 1) % every === 0 || k === meta.steps.length - 1);
  // The engine's peak over the whole load and LOAD_SETTLE_S (30) seconds after it: repacks run in
  // the Repo DO's alarm just after a push returns, outside each push's own sample (#124).
  let loadPeak = { rss: 0, fp: 0 }, loadOn = true;
  const loadLoop = (async () => { while (loadOn) { const s = await rssOf([P.engine]); loadPeak = { rss: Math.max(loadPeak.rss, s[P.engine] ?? 0), fp: Math.max(loadPeak.fp, s[`fp${P.engine}`] ?? 0) }; await new Promise((r) => setTimeout(r, 50)); } })();
  for (const sha of steps) {
    i++;
    const r = await sampled(P, () => gitPush([`${sha}:refs/heads/main`]));
    say(`load push ${i}/${steps.length}: ${r.ok ? "ok" : "FAILED"} ${r.ms} ms, sub ${r.subrequests}, engine peak ${r.enginePeakMB} MB (fp ${r.engineFootprintPeakMB})`);
    results.load.pushes.push({ i, sha, ok: r.ok, ms: r.ms, subrequests: r.subrequests, workerdDeltaMB: r.workerdDeltaMB, enginePeakMB: r.enginePeakMB, engineFootprintPeakMB: r.engineFootprintPeakMB, out: r.ok ? undefined : r.out });
    save();
    if (!r.ok) throw new Error(`load push ${i} failed: ${r.out}`);
  }
  await new Promise((r) => setTimeout(r, Number(process.env.LOAD_SETTLE_S ?? 30) * 1000));
  loadOn = false; await loadLoop;
  results.load.enginePeakMB = Math.round(loadPeak.rss / 1048576);
  results.load.engineFootprintPeakMB = Math.round(loadPeak.fp / 1048576);
  say(`load: engine peak over the load ${results.load.enginePeakMB} MB (fp ${results.load.engineFootprintPeakMB})`);
  save();
  if (meta.shape === "refs") {
    // Every branch b/* in pushes of 1,000 ref updates (refs only: the objects are there), as glob
    // refspecs: git's matching of explicit refspecs is quadratic (10,000 took 23 min client-side),
    // and the engine refuses a command list over 1 MiB (main.rs read_commands, ~10k refs) with 400.
    const R = meta.refs - 2;
    // REFS_PUSHES: only the first N pushes of 1,000 (scale-worker: a 1k-ref push before/after #98).
    const pushes = Math.min(R / 1000, Number(process.env.REFS_PUSHES ?? R / 1000));
    for (let k = 0; k < pushes; k++) {
      const pre = String(k).padStart(3, "0");
      const r = await sampled(P, () => gitPush([`refs/heads/b/${pre}*:refs/heads/b/${pre}*`]));
      say(`refs push ${k + 1}: b/${pre}* ${r.ok ? "ok" : "FAILED"} ${r.ms} ms, sub ${r.subrequests}, workerd +${r.workerdDeltaMB} MB`);
      results.load.pushes.push({ refs: 1000, total: (k + 1) * 1000, ok: r.ok, ms: r.ms, subrequests: r.subrequests, workerdDeltaMB: r.workerdDeltaMB, workerdBeforeMB: r.workerdBeforeMB, enginePeakMB: r.enginePeakMB, error: r.error, out: r.ok ? undefined : r.out });
      save();
      if (!r.ok) { say(`refs push failed: ${r.out}`); break; }
    }
  }
  results.load.finished = new Date().toISOString();
  // Search indexing: the queue indexes the default branch after the last push. Sample RSS until
  // the code index is at main and the commit walk is done (or 40 min).
  const si = await sampled(P, async () => {
    for (let t = 0; t < 2400; t += 2) {
      const st = searchState();
      if (st.indexed === meta.main && st.walkTip === meta.main && !st.walking) return { status: 200, ...st, waitedS: t };
      if (t % 60 === 0) say(`search: ${JSON.stringify(st).slice(0, 200)}`);
      await new Promise((r) => setTimeout(r, 2000));
    }
    return { status: 504, ...searchState() };
  });
  results.search.index = si;
  say(`search index: ${JSON.stringify(si).slice(0, 400)}`);
  save();
  // Let the repack alarms and the search queue settle: until the storage stops changing for 20 s.
  let prev = "", same = 0;
  for (let t = 0; t < 1800 && same < 4; t += 5) { await new Promise((r) => setTimeout(r, 5000)); const s = JSON.stringify(storage()); same = s === prev ? same + 1 : 0; prev = s; }
  results.load.storage = storage();
  save();
}

// ---------------------------------------------------------------- cases
const enc = encodeURIComponent;
const hot = meta.hotFile, dir = meta.dir, big = meta.bigBlob;
const deep = meta.steps.length > 1 ? meta.steps[0] : null; // far back along main
let webCookie;
async function signIn() {
  const r = await fetch(`${ORIGIN}/signin`, { method: "POST", body: new URLSearchParams({ name: id.agent, token: id.token }), headers: { origin: ORIGIN, "content-type": "application/x-www-form-urlencoded" }, redirect: "manual" });
  const m = /githost_session=([^;]+)/.exec(r.headers.get("set-cookie") ?? "");
  if (!m) throw new Error(`web sign-in: ${r.status}`);
  return `githost_session=${m[1]}`;
}
const cases = {
  "control/healthz": () => get(`/healthz`),
  "refs/info-refs-v0": () => get(`/${NAME}.git/info/refs?service=git-upload-pack`),
  "refs/ls-refs-v2": async () => { const r = await lsRefs(); delete r.oids; return r; },
  "clone/full-v2": async () => { const l = await lsRefs(); return fetchPack(l.oids, []); },
  "push/incremental": async () => { const r = await gitPush([`${meta.next}:refs/heads/next`]); return { status: r.ok ? 200 : 500, subrequests: r.subrequests.at(-1), allSubrequests: r.subrequests, out: r.ok ? undefined : r.out }; },
  "fetch/incremental": () => fetchPack([meta.next], [meta.main]),
  "push/refs-only-1": async () => { const r = await gitPush([`${meta.main}:refs/heads/scale-probe-${Date.now()}`]); return { status: r.ok ? 200 : 500, subrequests: r.subrequests.at(-1), out: r.ok ? undefined : r.out }; },
  // scale-worker (#98): every branch in one push, a command list far over the engine's 1 MiB cap.
  // scale-worker (#98 slope): RAW_REFS new refs (refs/heads/r<RAW_REFS>/<i>, at RAW_OID, which the repo
  // already has) in one receive-pack request built here with an empty pack. Skips git's client-side
  // refspec matching, which is quadratic and takes minutes at 1k refs and longer at 10k.
  "push/raw": async () => {
    const n = Number(process.env.RAW_REFS || 1000), oid = process.env.RAW_OID, zero = "0".repeat(40);
    const lines = Array.from({ length: n }, (_, i) => pkt(`${zero} ${oid} refs/heads/r${n}/${String(i).padStart(6, "0")}${i ? "" : "\0report-status side-band-64k agent=git/2.50"}\n`));
    const head = Buffer.from([0x50, 0x41, 0x43, 0x4b, 0, 0, 0, 2, 0, 0, 0, 0]);
    const body = Buffer.concat([...lines, FLUSH, head, createHash("sha1").update(head).digest()]);
    const r = await fetch(`${repoUrl}/git-receive-pack`, { method: "POST", headers: { authorization: basic, "content-type": "application/x-git-receive-pack-request" }, body });
    const text = Buffer.from(await r.arrayBuffer()).toString("latin1");
    return { status: r.status, subrequests: +(r.headers.get("x-githost-subrequests") ?? -1), bytes: body.length, refs: n, ok: (text.match(/ok refs\//g) ?? []).length, unpack: /unpack ([^\n]*)/.exec(text)?.[1] };
  },
  ...(meta.shape === "refs" ? { "push/over-cap": async () => { const r = await gitPush([`refs/heads/b/*:refs/heads/b/*`]); return { status: r.ok ? 200 : 500, subrequests: r.subrequests.at(-1), out: r.out }; } } : {}),
  // scale-worker (#98): 1,000 new refs (refs/heads/c/*, made in src.git beforehand) into whatever the repo holds.
  // CREATE_PREFIX (default c): which prepared prefix to push, e.g. c100, c300 (scale-worker, slope runs).
  "push/create-1k": async () => { const r = await gitPush([`refs/heads/${process.env.CREATE_PREFIX || "c"}/*:refs/heads/${process.env.CREATE_PREFIX || "c"}/*`]); return { status: r.ok ? 200 : 500, subrequests: r.subrequests.at(-1), out: r.ok ? undefined : r.out }; },
  "tree/root": () => get(`${A}/tree?ref=main`),
  "tree/dir": () => get(`${A}/tree?ref=main&path=${enc(dir)}`),
  "tree/recursive": () => get(`${A}/tree?ref=main&recursive=1`),
  "v3/contents-dir": () => get(`${V}/contents/${dir}?ref=main`),
  // scale-search (#103): the web UI's tree page on the shape's directory, signed in as the agent.
  "web/tree-dir": async () => {
    webCookie ??= await signIn();
    const r = await fetch(`${ORIGIN}/acceptance/${NAME}/tree?ref=main&path=${enc(dir)}`, { headers: { cookie: webCookie }, redirect: "manual" });
    const html = await r.text();
    return { status: r.status, subrequests: Number(r.headers.get("x-githost-web-subrequests") ?? NaN), bytes: Buffer.byteLength(html), rows: (html.match(/<tr>/g) ?? []).length, more: /more entr(y|ies) not listed/.test(html) };
  },
  "v3/git-trees-recursive": () => get(`${V}/git/trees/main?recursive=1`),
  "blob/hot": () => get(`${A}/blob?ref=main&path=${enc(hot)}`),
  "raw/hot": () => get(`${A}/raw?ref=main&path=${enc(hot)}`),
  ...(big ? {
    "blob/big": () => get(`${A}/blob?ref=main&path=${enc(big)}`),
    "raw/big": () => get(`${A}/raw?ref=main&path=${enc(big)}`),
    "v3/contents-big": () => get(`${V}/contents/${big}?ref=main`),
    "v3/git-blob-big": async () => { const t = await fetch(`${ORIGIN}${V}/contents/${big}?ref=main`, { headers: { authorization: basic } }).then((r) => r.json()); return get(`${V}/git/blobs/${t.sha}`); },
    "v3/git-blob-big-raw": async () => { const t = await fetch(`${ORIGIN}${V}/contents/${big}?ref=main`, { headers: { authorization: basic } }).then((r) => r.json()); return get(`${V}/git/blobs/${t.sha}`, "application/vnd.github.raw"); },
  } : {}),
  "history/hot": () => get(`${A}/commits?ref=main&path=${enc(hot)}&limit=50`),
  ...(meta.sparseFile ? { "history/sparse": () => get(`${A}/commits?ref=main&path=${enc(meta.sparseFile)}&limit=50`) } : {}),
  "log/first-page": () => get(`${A}/commits?ref=main&limit=50`),
  ...(deep ? { "log/after-deep": () => get(`${A}/commits?ref=main&limit=50&after=${deep}`) } : {}),
  "blame/hot": () => get(`${A}/blame?ref=main&path=${enc(hot)}`),
  "compare/small": () => get(`${A}/compare?base=main&head=next`),
  ...(deep ? { "compare/deep": () => get(`${A}/compare?base=${deep}&head=main`), "v3/compare-deep": () => get(`${V}/compare/${deep}...main`) } : {}),
  "commit/head": () => get(`${A}/commits/${meta.main}`),
  "archive/tar.gz": () => get(`${A}/archive/main.tar.gz`),
  "branches/page1": () => get(`${A}/branches?page=1&per_page=30`),
  "tags/page1": () => get(`${A}/tags?page=1&per_page=30`),
  // Last: fast-forwards main by one commit (an update, so the push-side protection walk runs).
  "push/ff-main": async () => { const r = await gitPush([`${meta.next}:refs/heads/main`]); return { status: r.ok ? 200 : 500, subrequests: r.subrequests.at(-1), out: r.ok ? undefined : r.out }; },
  "search/code": () => get(`/api/v3/search/code?q=${enc(`w1y repo:acceptance/${NAME}`)}`),
};

results.storageBefore = storage();
save();
for (const [name, fn] of Object.entries(cases)) {
  if (only && !only.some((o) => name.startsWith(o))) continue;
  P = await findPids(serve.pid);
  await waitForLoad((s) => say(s));
  const runs = [];
  for (const pass of ["cold", "warm"]) {
    const r = await sampled(P, fn);
    runs.push({ pass, ...r });
    say(`${name} ${pass}: ${r.status ?? "-"} sub ${r.subrequests} path ${r.path ?? "-"} ${r.bytes ?? "-"} B ${r.ms} ms workerd +${r.workerdDeltaMB} MB (fp +${r.workerdFootprintDeltaMB}) engine +${r.engineDeltaMB} MB (peak ${r.enginePeakMB})${r.error ? " ERR " + r.error : ""}`);
    if (name.startsWith("push/")) break; // a second push would be a no-op
  }
  results.cases[name] = runs;
  save();
}
results.storageAfter = storage();
results.finished = new Date().toISOString();
save();
await stop();
say("done");
process.exit(0);
