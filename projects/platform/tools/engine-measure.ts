// What the engine costs per repository, operation by operation: peak resident memory and wall time
// (plat-record, 2026-12-13; notebooks/engine-ceiling.md has the method and the numbers).
//
//   bounded.sh 1800 node engine-measure.ts <githost checkout> <bare repo to push> <out.json>
//
// Starts `scripts/serve.ts` in the checkout on a free port with a known INTERNAL_SECRET and reads
// the engine's address from serve's log. It polls the engine's `/memory` (resident bytes now, and
// the process's peak) every 100 ms, which the engine answers on a thread of its own while it works,
// and runs each operation alone, with the engine idle before it. For each operation it records the
// RSS before it, the highest RSS sampled during it, the process's peak after it, and the wall time. The bare repository is the
// battery's owner-shaped one (tests/battery: 3,000 commits, about 275 MiB). Locally one engine
// process serves every repository; in production each repository gets its own container, so a
// repository's need is the peak while serving it.
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [checkoutArg, bareArg, outArg] = process.argv.slice(2);
if (checkoutArg === undefined || bareArg === undefined || outArg === undefined)
  throw new Error("usage: engine-measure.ts <checkout> <bare repo> <out.json>");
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
    for (const l of b.toString().split("\n")) if (/repack/i.test(l)) repackLines.push(l);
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
  rows.push({
    op: "engine at start",
    ms: 0,
    rss_before: Math.round(m.rss),
    anon_before: Math.round(m.anon),
    rss_peak: Math.round(m.rss),
    anon_peak: Math.round(m.anon),
    process_rss_peak: Math.round(m.rss_peak),
    process_anon_peak: Math.round(m.anon_peak),
    note: "",
  });
}
const src = join(work, "src.git");
git(work, "clone", "-q", "--bare", bare, src);
await measure("push: the large repository (273 MiB, 59k objects)", () => {
  git(src, "push", "-q", authed, "main");
  return "";
});
// Let the record, search and tree-mirror work the push set off finish, then measure it alone.
await measure("after the push: record, search index and repack settle (20 s)", async () => {
  await idle(20_000);
  return "";
});
const clone = join(work, "clone");
await measure("full clone (streamed in the Worker: engine idle)", () => {
  git(work, "clone", "-q", authed, clone);
  return "";
});
// The engine serving every object: a filtered clone goes to upload-pack (git.ts), and a 1 GiB blob
// limit filters nothing. Then a shallow clone, the engine's other common full-tree answer.
await measure("filtered clone, nothing filtered (engine upload-pack: every object)", () => {
  git(work, "clone", "-q", "--filter=blob:limit=1g", "--no-checkout", authed, join(work, "filtered"));
  return "";
});
await measure("shallow clone, depth 1 (engine upload-pack)", () => {
  git(work, "clone", "-q", "--depth=1", "--no-checkout", authed, join(work, "shallow"));
  return "";
});
const files = git(clone, "ls-files").split("\n").filter((f) => f.endsWith(".txt"));
const file = files[0] ?? "README.md";
const shas = git(clone, "rev-list", "--max-count=300", "HEAD").trim().split("\n");
// Acceptance repositories are `/<name>.git`, owned by `acceptance` in the REST API.
const own = `/api/v3/repos/acceptance${new URL(repo.url).pathname.replace(/\.git$/, "")}`;
for (const [op, path] of [
  ["read: root listing (contents/)", `${own}/contents/`],
  ["read: whole tree, recursive (2,040 entries)", `${own}/git/trees/main?recursive=1`],
  ["read: one file's contents", `${own}/contents/${file}`],
  ["read: 100 commits", `${own}/commits?per_page=100`],
  ["read: a path's history (30)", `${own}/commits?path=${encodeURIComponent(file)}&per_page=30`],
  ["read: compare 300 commits", `${own}/compare/${shas.at(-1) ?? "HEAD~1"}...main`],
  ["read: a tarball of the tip", `${own}/tarball/main`],
] as const)
  await measure(op, async () => `HTTP ${await get(path)}`);
// An incremental fetch: a small push, then a fetch from the earlier clone (the engine's upload-pack).
const side = join(work, "side");
git(work, "clone", "-q", authed, side);
await measure("push: one small commit", () => {
  writeFileSync(join(side, "measure.txt"), `${Date.now()}\n`);
  git(side, "add", "-A");
  git(side, "-c", "user.name=m", "-c", "user.email=m@x", "commit", "-qm", "small");
  git(side, "push", "-q", "origin", "main");
  return "";
});
await measure("fetch: incremental, one commit (the engine's upload-pack)", () => {
  git(clone, "fetch", "-q", "origin");
  return "";
});
// Nine more small pushes: past 8 packs, the alarm asks the engine to repack the small ones.
await measure("9 small pushes, then the repack they set off", async () => {
  for (let n = 0; n < 9; n++) {
    writeFileSync(join(side, "measure.txt"), `${n} ${Date.now()}\n`);
    git(side, "add", "-A");
    git(side, "-c", "user.name=m", "-c", "user.email=m@x", "commit", "-qm", `small ${n}`);
    git(side, "push", "-q", "origin", "main");
  }
  await idle(15_000);
  return "";
});
if (process.env.MEASURE_SKIP_BLOBS === "1") {
  writeFileSync(outArg, JSON.stringify({ at: new Date().toISOString(), rows, repack_log: repackLines }, null, 2));
  stop();
  process.exit(0);
}
// Repack memory against the bytes it merges: a repository of nine pushes of one 48 MiB random
// (incompressible) file each, so nine packs of about 48 MiB. The ninth push makes a repack due
// (more than 8 packs), and the plan grows the merge geometrically to all nine (about 432 MiB).
const blobs = await post<{ url: string }>("/acceptance/repos", {
  name: "blobs",
  writers: [agent.name],
  readers: [],
});
const blobDir = join(work, "blobs");
git(work, "init", "-q", "-b", "main", blobDir);
git(blobDir, "remote", "add", "origin", blobs.url.replace("://", `://${agent.name}:${agent.token}@`));
const BLOB = 48 << 20;
for (let n = 0; n < 7; n++) {
  writeFileSync(join(blobDir, `blob-${n}.bin`), randomBytes(BLOB));
  git(blobDir, "add", "-A");
  git(blobDir, "-c", "user.name=m", "-c", "user.email=m@x", "commit", "-qm", `blob ${n}`);
  git(blobDir, "push", "-q", "origin", "main");
}
// The eighth push alone (8 packs: no repack due), then the ninth and the repack it sets off.
const blobPush = (n: number): void => {
  writeFileSync(join(blobDir, `blob-${n}.bin`), randomBytes(BLOB));
  git(blobDir, "add", "-A");
  git(blobDir, "-c", "user.name=m", "-c", "user.email=m@x", "commit", "-qm", `blob ${n}`);
  git(blobDir, "push", "-q", "origin", "main");
};
await measure("push: an eighth 48 MiB blob (one 48 MiB pack; no repack due)", () => {
  blobPush(7);
  return "";
});
const seen = repackLines.length;
await measure("push a ninth 48 MiB blob, and the repack of 9 packs (~432 MiB) it sets off", async () => {
  blobPush(8);
  for (let t = 0; t < 300 && repackLines.length === seen; t++) await idle(1000);
  return repackLines.slice(seen).join(" | ") || "no repack logged in 300 s";
});
writeFileSync(outArg, JSON.stringify({ at: new Date().toISOString(), rows, repack_log: repackLines }, null, 2));
stop();
process.exit(0);
