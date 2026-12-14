// What the CI runner fetches per push (LANDING #107), measured through a real local host.
//
//   node dispatch-fetch.mjs <githost checkout> <runner binary> <label> [MiB=300]
//
// Serves githost (scripts/serve.mjs) with RUNNER_URL pointing at a shim here. The shim learns the
// gateway's internal secret from the first dispatch, starts <runner binary> with it, and forwards
// dispatches to it. The runner reaches the gateway through a counting proxy here: per push, the
// bytes of every upload-pack answer, their wall time, and the workflow reads.
//
// Loads one repository per case with a large tip (<MiB> of incompressible 1 MiB files, pushed in
// pieces of ≤ 64 MiB), then measures a one-file push on top:
//   none     no workflow files
//   nochk    a workflow on push whose job runs `true` (no checkout)
//   paths    a workflow with a `paths` filter the push misses (nothing runs)
//   checkout a workflow whose job checks out (the job's own fetch is counted too)
// Prints a Markdown table row per case. ci-runner, 2026-12-10.
import { spawn, execFileSync } from "node:child_process";
import { createServer, request as httpRequest } from "node:http";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { createInterface } from "node:readline";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [root, runnerBin, label, mibArg] = process.argv.slice(2);
const MIB = Number(mibArg ?? 300);
const work = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), "dispatch-fetch-"));
console.error(`work dir ${work}`);
const TOKEN = randomBytes(16).toString("hex");

// ---- the counting proxy (runner → gateway) ----
let gatewayBase = null;
const counts = new Map(); // repo → {reads, fetches, bytes, ms}
const stat = (repo) => counts.get(repo) ?? (counts.set(repo, { reads: 0, fetches: 0, bytes: 0, ms: 0, last: 0, inflight: 0 }), counts.get(repo));
const proxy = createServer((req, res) => {
  const m = /^\/internal\/ci\/(git|workflows)\/([^/]+)\/([^/]+)/.exec(req.url);
  const s = m ? stat(`${m[2]}/${m[3]}`) : null;
  const pack = m && req.url.endsWith("/git-upload-pack");
  if (m && m[1] === "workflows") s.reads++;
  if (pack) s.fetches++;
  const t0 = performance.now();
  if (s) (s.inflight++, (s.last = Date.now()));
  const u = new URL(req.url, gatewayBase);
  const out = httpRequest(u, { method: req.method, headers: { ...req.headers, host: u.host } }, (r) => {
    res.writeHead(r.statusCode, r.headers);
    let n = 0;
    if (pack) r.on("data", (d) => ((s.bytes += d.length), (n += d.length)));
    r.on("end", () => {
      if (m) console.error(`[proxy] ${req.method} ${req.url} → ${r.statusCode} ${n} bytes ${Math.round(performance.now() - t0)} ms`);
      if (pack) s.ms += performance.now() - t0;
      if (s) (s.inflight--, (s.last = Date.now()));
    });
    r.pipe(res);
  });
  out.on("error", (e) => res.destroy(e));
  req.pipe(out);
});
await new Promise((r) => proxy.listen(0, "127.0.0.1", r));
const via = `http://127.0.0.1:${proxy.address().port}`;

// ---- the shim (gateway → runner) ----
let runner = null;
const startRunner = (secret) => {
  runner ??= new Promise((resolve, reject) => {
    const c = spawn(runnerBin, ["--listen", "127.0.0.1:0", "--data", join(work, "runner"), "--gateway", via], {
      env: { ...process.env, GITHOST_INTERNAL_SECRET: secret },
      stdio: ["ignore", "pipe", "inherit"],
    });
    process.on("exit", () => c.kill("SIGTERM"));
    createInterface({ input: c.stdout }).once("line", (l) => {
      const m = /listening on (\S+)/.exec(l);
      m ? resolve(`http://${m[1]}`) : reject(new Error(l));
    });
  });
  return runner;
};
const shim = createServer(async (req, res) => {
  const base = await startRunner(req.headers["x-githost-secret"] ?? "");
  const u = new URL(req.url, base);
  const out = httpRequest(u, { method: req.method, headers: { ...req.headers, host: u.host } }, (r) => {
    res.writeHead(r.statusCode, r.headers);
    r.pipe(res);
  });
  out.on("error", (e) => res.destroy(e));
  req.pipe(out);
});
await new Promise((r) => shim.listen(0, "127.0.0.1", r));

// ---- the host ----
const freePort = await new Promise((r) => {
  const t = createServer().listen(0, "127.0.0.1", () => {
    const p = t.address().port;
    t.close(() => r(p));
  });
});
const serve = spawn("node", ["scripts/serve.mjs"], {
  cwd: root,
  env: { ...process.env, PORT: String(freePort), ACCEPTANCE_TOKEN: TOKEN, GITHOST_STATE_DIR: join(work, "state"), RUNNER_URL: `http://127.0.0.1:${shim.address().port}` },
  stdio: ["ignore", "pipe", "inherit"],
  detached: true,
});
const stop = () => {
  try {
    process.kill(-serve.pid, "SIGTERM");
  } catch {}
};
process.on("exit", stop);
gatewayBase = await new Promise((resolve, reject) => {
  createInterface({ input: serve.stdout }).on("line", (l) => {
    const m = /ready on (http:\/\/\S+)/.exec(l);
    if (m) resolve(m[1]);
  });
  serve.once("exit", (c) => reject(new Error(`serve exited ${c}`)));
});
console.error(`host ${gatewayBase}`);
const admin = async (path, body) => {
  const r = await fetch(gatewayBase + path, { method: "POST", headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path} → ${r.status} ${await r.text()}`);
  return r.json();
};
const agent = await admin("/acceptance/agents", { name: `m${Date.now() % 1e6}` });
const git = (cwd, ...args) =>
  execFileSync("git", args, { cwd, env: { ...process.env, GIT_AUTHOR_NAME: "m", GIT_AUTHOR_EMAIL: "m@x", GIT_COMMITTER_NAME: "m", GIT_COMMITTER_EMAIL: "m@x", GIT_CONFIG_GLOBAL: "/dev/null" }, maxBuffer: 1 << 26 })
    .toString()
    .trim();

const WF = {
  none: null,
  nochk: "on: push\njobs:\n  a:\n    runs-on: x\n    steps:\n      - run: 'true'\n",
  paths: "on:\n  push:\n    paths: ['docs/**']\njobs:\n  a:\n    runs-on: x\n    steps:\n      - run: 'true'\n",
  checkout: "on: push\njobs:\n  a:\n    runs-on: x\n    steps:\n      - uses: actions/checkout@v4\n      - run: ls | wc -l\n",
};
const rows = [];
for (const [name, wf] of Object.entries(WF)) {
  const repo = `big-${name}-${Date.now() % 1e6}`;
  const { url } = await admin("/acceptance/repos", { name: repo, writers: [agent.name], readers: [] });
  const remote = url.replace("://", `://${agent.name}:${agent.token}@`);
  const full = `acceptance/${repo}`;
  const w = join(work, repo);
  git(work, "init", "-q", "-b", "main", w);
  if (wf) {
    mkdirSync(join(w, ".github/workflows"), { recursive: true });
    writeFileSync(join(w, ".github/workflows/ci.yml"), wf);
  }
  // The large tip, ≤ 64 MiB a push (each push dispatches; those are the load, not measured).
  for (let i = 0; i < MIB; i += 64) {
    mkdirSync(join(w, `data/${i}`), { recursive: true });
    for (let k = i; k < Math.min(MIB, i + 64); k++) writeFileSync(join(w, `data/${i}/f${k}.bin`), randomBytes(1 << 20));
    git(w, "add", ".");
    git(w, "commit", "-qm", `data ${i}`);
    git(w, "push", "-q", remote, "main");
  }
  // Let the load's dispatches finish, then measure one small push.
  const quiet = async () => {
    for (let t0 = Date.now(); Date.now() - t0 < 600_000; await new Promise((r) => setTimeout(r, 500))) {
      const s = counts.get(full);
      if (!s || (s.inflight === 0 && Date.now() - s.last > 5000)) return;
    }
  };
  await new Promise((r) => setTimeout(r, 3000));
  await quiet();
  const before = { ...stat(full) };
  writeFileSync(join(w, "README.md"), `# ${name}\n`);
  git(w, "add", ".");
  git(w, "commit", "-qm", "small change");
  const t0 = performance.now();
  git(w, "push", "-q", remote, "main");
  const pushMs = performance.now() - t0;
  // Wait for its dispatch: the workflow read, then quiet.
  for (let t1 = Date.now(); Date.now() - t1 < 60_000 && stat(full).reads === before.reads && stat(full).fetches === before.fetches; ) await new Promise((r) => setTimeout(r, 200));
  await new Promise((r) => setTimeout(r, 2000));
  await quiet();
  const s = stat(full);
  const d = { reads: s.reads - before.reads, fetches: s.fetches - before.fetches, mb: (s.bytes - before.bytes) / 2 ** 20, ms: s.ms - before.ms };
  rows.push(`| ${label} | ${name} | ${MIB} MiB | ${d.reads} | ${d.fetches} | ${d.mb.toFixed(1)} MiB | ${(d.ms / 1000).toFixed(2)} s | ${(pushMs / 1000).toFixed(2)} s |`);
  console.error(rows.at(-1));
  rmSync(w, { recursive: true, force: true });
}
console.log("| runner | case | tip | workflow reads | fetches | bytes fetched | fetch time | push time |");
console.log("|---|---|---|---|---|---|---|---|");
for (const r of rows) console.log(r);
stop();
proxy.close();
shim.close();
rmSync(work, { recursive: true, force: true });
process.exit(0);
