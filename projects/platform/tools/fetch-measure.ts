// What partial-clone filters, deepen-not and the Worker's incremental fetches cost on a large
// repository (plat-fetch, 2026-12-13; notebooks/fetch.md has the numbers).
//
//   node fetch-measure.ts <githost checkout> <bare repo to push> <out.json> [rounds=10]
//
// The harness is engine-measure.ts's (serve on a free port, the engine's /memory sampled every
// 100 ms, each operation alone with the engine idle before it). The bare repository is
// many-objects.ts's (2,000 commits, 982k objects). Operations: the push (the receive's cut proof
// is new), filtered and --shallow-exclude clones, and a push-then-fetch loop that records which
// path answered each fetch (x-githost-path) and how long the fetch took. Run it against a checkout
// of main before the change and of the change, for before and after.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [checkoutArg, bareArg, outArg] = process.argv.slice(2);
if (checkoutArg === undefined || bareArg === undefined || outArg === undefined)
  throw new Error("usage: fetch-measure.ts <checkout> <bare repo> <out.json> [rounds]");
const checkout = resolve(checkoutArg);
const bare = resolve(bareArg);
const work = mkdtempSync(join(tmpdir(), "engine-measure-"));

const freePort = (): Promise<number> =>
  new Promise((done, fail) => {
    const s = createServer();
    s.listen(0, "127.0.0.1", () => {
      const a = s.address();
      s.close(() =>
        typeof a === "object" && a !== null ? done(a.port) : fail(new Error("no port")),
      );
    });
  });

const PORT = await freePort();
const TOKEN = `measure-${Date.now()}`;
const SECRET = randomBytes(32).toString("hex");
let engineAddr = "";
/** serve's log lines about repacks: what each merged. */
const repackLines: string[] = [];
const BASE = `http://127.0.0.1:${PORT}`;
const serve = spawn(process.execPath, [join(checkout, "scripts/serve.ts")], {
  cwd: checkout,
  env: { ...process.env, PORT: String(PORT), ACCEPTANCE_TOKEN: TOKEN, INTERNAL_SECRET: SECRET },
  stdio: ["ignore", "pipe", "pipe"],
  detached: true,
});
const stop = (): void => {
  try {
    if (serve.pid !== undefined) process.kill(-serve.pid, "SIGTERM");
  } catch {
    // already gone
  }
};
process.on("exit", () => {
  stop();
  rmSync(work, { recursive: true, force: true });
});
await new Promise<void>((done, fail) => {
  const t = setTimeout(() => fail(new Error("serve: no ready in 15 min")), 900_000);
  const look = (b: Buffer): void => {
    for (const l of b.toString().split("\n")) if (/repack|receive .*: (cut|traversed)/i.test(l)) repackLines.push(l);
    const at = /engine on (127\.0\.0\.1:\d+)/.exec(b.toString());
    if (at?.[1] !== undefined) engineAddr = at[1];
    if (/ready/.test(b.toString())) {
      clearTimeout(t);
      done();
    }
  };
  serve.stdout?.on("data", look);
  serve.stderr?.on("data", look);
  serve.on("exit", (c) => fail(new Error(`serve exited ${String(c)}`)));
});

if (engineAddr === "") throw new Error("serve didn't log the engine's address");
const MiB = 1 << 20;
type Memory = { rss: number; rss_peak: number; anon: number; anon_peak: number };
/**
 * The engine's memory in MiB (main.rs `/memory`): `rss` counts mapped pack pages (file-backed,
 * reclaimable); `anon` doesn't (macOS phys_footprint, Linux RssAnon). `*_peak`: since it started.
 */
const memory = async (): Promise<Memory> => {
  const r = await fetch(`http://${engineAddr}/memory`, { headers: { "x-githost-secret": SECRET } });
  if (!r.ok) throw new Error(`/memory: ${r.status}`);
  const m = (await r.json()) as Memory;
  return { rss: m.rss / MiB, rss_peak: m.rss_peak / MiB, anon: m.anon / MiB, anon_peak: m.anon_peak / MiB };
};

const admin = { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" };
const post = async <T>(path: string, body: unknown): Promise<T> => {
  const r = await fetch(`${BASE}${path}`, { method: "POST", headers: admin, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`);
  return (await r.json()) as T;
};
const agent = await post<{ name: string; token: string }>("/acceptance/agents", { name: "measure" });
const repo = await post<{ url: string }>("/acceptance/repos", {
  name: "big",
  writers: [agent.name],
  readers: [],
});
const authed = repo.url.replace("://", `://${agent.name}:${agent.token}@`);
const api = { authorization: `Bearer ${agent.token}` };
const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
const get = async (path: string): Promise<number> => {
  const r = await fetch(`${BASE}${path}`, { headers: api });
  await r.arrayBuffer();
  return r.status;
};

type Row = {
  op: string;
  ms: number;
  /** RSS and anonymous memory before the operation. */
  rss_before: number;
  anon_before: number;
  /** The highest sampled during the operation and the 2 s after it. */
  rss_peak: number;
  anon_peak: number;
  /** The process's peaks since it started, read after the operation (anon: macOS only). */
  process_rss_peak: number;
  process_anon_peak: number;
  note: string;
};
const rows: Row[] = [];
const idle = async (ms: number): Promise<void> => {
  await new Promise((r) => setTimeout(r, ms));
};
/** Run one operation while sampling the engine's RSS every 100 ms. */
const measure = async (
  op: string,
  run: () => Promise<string> | string,
  settle = 3000,
): Promise<void> => {
  // ONLY_OPS=<regex> measures only the operations it matches (and the push they need).
  const only = process.env.ONLY_OPS;
  if (only !== undefined && !op.startsWith("push:") && !new RegExp(only).test(op)) return;
  await idle(settle);
  const before = await memory();
  let peak = before.rss;
  let anonPeak = before.anon;
  let stopped = false;
  const sampling = (async () => {
    while (!stopped) {
      try {
        const m = await memory();
        peak = Math.max(peak, m.rss);
        anonPeak = Math.max(anonPeak, m.anon);
      } catch {
        // a sample the engine didn't answer: the next one counts
      }
      await idle(100);
    }
  })();
  const t0 = performance.now();
  let note = "";
  try {
    note = await run();
  } catch (e) {
    note = `failed: ${(e as Error).message.slice(0, 200)}`;
  }
  const ms = performance.now() - t0;
  // Work the operation set off after its response (repack, record) shows in the next seconds.
  await idle(2000);
  stopped = true;
  await sampling;
  const after = await memory();
  peak = Math.max(peak, after.rss);
  anonPeak = Math.max(anonPeak, after.anon);
  const row: Row = {
    op,
    ms: Math.round(ms),
    rss_before: Math.round(before.rss),
    anon_before: Math.round(before.anon),
    rss_peak: Math.round(peak),
    anon_peak: Math.round(anonPeak),
    process_rss_peak: Math.round(after.rss_peak),
    process_anon_peak: Math.round(after.anon_peak),
    note,
  };
  rows.push(row);
  process.stdout.write(
    `${op}: ${row.ms} ms; RSS ${row.rss_before} → ${row.rss_peak} MiB, anon ${row.anon_before} → ${row.anon_peak} MiB (process peaks ${row.process_rss_peak}, ${row.process_anon_peak}) ${note}\n`,
  );
};


{
  const m = await memory();
  rows.push({ op: "engine at start", ms: 0, rss_before: Math.round(m.rss), anon_before: Math.round(m.anon), rss_peak: Math.round(m.rss), anon_peak: Math.round(m.anon), process_rss_peak: Math.round(m.rss_peak), process_anon_peak: Math.round(m.anon_peak), note: "" });
}
const ROUNDS = Number(process.argv[5] ?? 10);
const src = join(work, "src.git");
git(work, "clone", "-q", "--bare", bare, src);
const mid = git(src, "rev-parse", "main~1000").trim();
git(src, "tag", "-a", "-m", "mid", "mid", mid);
await measure("push: the repository (one pack) and a tag halfway", () => {
  git(src, "push", "-q", authed, "main", "refs/tags/mid");
  return "";
});
// ONLY_PUSH=1 stops here, with the engine's receive lines (where the push's time went).
if (process.env.ONLY_PUSH === "1") {
  process.stdout.write(`${repackLines.join("\n")}\n`);
  process.exit(0);
}
await measure("after the push: record, search index and tree mirror settle (20 s)", async () => {
  await idle(20_000);
  return "";
});
const clone = join(work, "clone");
await measure("full clone (streamed in the Worker: engine idle)", () => {
  git(work, "clone", "-q", "--no-checkout", authed, clone);
  return "";
});
/** Objects a clone holds. */
const count = (dir: string): string => git(dir, "count-objects", "-v").split("\n").filter((l) => /^(in-pack|size-pack)/.test(l)).join(", ");
for (const [name, args] of [
  ["blob:none", ["--filter=blob:none"]],
  ["blob:limit=1k", ["--filter=blob:limit=1k"]],
  ["tree:0", ["--filter=tree:0"]],
  ["tree:1", ["--filter=tree:1"]],
  ["tree:2", ["--filter=tree:2"]],
  ["tree:3 (every tree, no blob deeper than a directory)", ["--filter=tree:3"]],
  ["object:type=commit", ["--filter=object:type=commit"]],
  ["object:type=tree", ["--filter=object:type=tree"]],
  ["combine:tree:3+blob:limit=1k", ["--filter=tree:3", "--filter=blob:limit=1k"]],
  ["--shallow-exclude=mid (1,000 commits)", ["--shallow-exclude=mid"]],
  ["--shallow-exclude=mid --filter=blob:none", ["--shallow-exclude=mid", "--filter=blob:none"]],
  ["--depth=1 (for comparison)", ["--depth=1"]],
] as const) {
  const d = join(work, `c-${name.replace(/[^a-z0-9]/gi, "_")}`);
  await measure(`clone ${name}`, () => {
    git(work, "clone", "-q", "--no-checkout", ...args, authed, d);
    return count(d);
  });
  rmSync(d, { recursive: true, force: true });
}
// Push-then-fetch: a small push from one clone, a fetch from another, ROUNDS times; each fetch's
// answers (x-githost-path) and wall time.
const side = join(work, "side");
git(work, "clone", "-q", "--no-checkout", authed, side);
git(side, "checkout", "-q", "main");
const loop: { round: number; paths: string[]; ms: number }[] = [];
await measure(`push-then-fetch, ${ROUNDS} rounds (fetches only are timed in the note)`, () => {
  for (let n = 0; n < ROUNDS; n++) {
    writeFileSync(join(side, `measure-${n % 3}.txt`), `${n} ${Date.now()}\n`);
    git(side, "add", "-A");
    git(side, "-c", "user.name=m", "-c", "user.email=m@x", "commit", "-qm", `small ${n}`);
    git(side, "push", "-q", "origin", "main");
    const t = performance.now();
    const r = spawnSync("git", ["fetch", "-q", "origin"], {
      cwd: clone,
      encoding: "utf8",
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_TRACE_CURL: "1", GIT_TRACE_CURL_NO_DATA: "1" },
    });
    if (r.status !== 0) throw new Error(`fetch: ${r.stderr.slice(-300)}`);
    const ms = performance.now() - t;
    const paths = [...r.stderr.matchAll(/x-githost-path: ([\w-]+)/gi)].map((m) => m[1] ?? "").filter((p) => p !== "ls-refs");
    loop.push({ round: n, paths, ms: Math.round(ms) });
    process.stdout.write(`  fetch ${n}: ${Math.round(ms)} ms, ${paths.join(",")}\n`);
  }
  const ms = loop.map((l) => l.ms).sort((a, b) => a - b);
  return `fetch p50 ${ms[Math.floor(ms.length / 2)]} ms, max ${ms.at(-1)} ms; engine answers ${loop.filter((l) => l.paths.includes("engine")).length} of ${loop.length}`;
});
writeFileSync(outArg, JSON.stringify({ at: new Date().toISOString(), rows, loop, serve: repackLines }, null, 2));
stop();
process.exit(0);
