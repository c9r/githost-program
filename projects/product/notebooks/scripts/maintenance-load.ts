// Does push, fetch and clone speed hold on a busy repository while pack maintenance runs behind?
// (requirements.md §5.) Starts `pnpm serve:system` from a githost checkout, makes one repository
// through /acceptance, seeds it, measures push/fetch/clone quiet, then again while writers push
// all the time (commits, new branches, deletes and force-pushes, which leave garbage for
// maintenance), and prints medians and the worst. Also samples the state directory's size, so
// storage that grows without bound shows.
//
//   node maintenance-load.ts <githost checkout> [load minutes, default 8] [writers, default 4]
//
// Node built-ins and the git binary only.
import { spawn, execFileSync } from "node:child_process";
import { appendFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import { createInterface } from "node:readline";

const checkout = process.argv[2];
if (!checkout) throw new Error("usage: maintenance-load.ts <githost checkout> [minutes] [writers]");
const MINUTES = Number(process.argv[3] ?? 8);
const WRITERS = Number(process.argv[4] ?? 4);
const TOKEN = "load-" + Math.random().toString(36).slice(2) + "x".repeat(16);
const work = mkdtempSync(join(tmpdir(), "mload-"));
const state = join(work, "state");
mkdirSync(state);

const freePort = (): Promise<number> =>
  new Promise((ok) => {
    const s = createServer();
    s.listen(0, "127.0.0.1", () => {
      const p = (s.address() as { port: number }).port;
      s.close(() => ok(p));
    });
  });

const port = await freePort();
const BASE = `http://127.0.0.1:${port}`;
const log = (s: string): void => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);

const serve = spawn("pnpm", ["serve:system"], {
  cwd: checkout,
  env: { ...process.env, PORT: String(port), ACCEPTANCE_TOKEN: TOKEN, GITHOST_STATE_DIR: state },
  stdio: ["ignore", "pipe", "pipe"],
  detached: true,
});
const stop = (): void => {
  try {
    process.kill(-serve.pid!, "SIGTERM");
  } catch {}
};
process.on("exit", stop);
await new Promise<void>((ok, fail) => {
  const t = setTimeout(() => fail(new Error("no ready in 40 min")), 2_400_000);
  for (const s of [serve.stdout!, serve.stderr!])
    createInterface({ input: s }).on("line", (l) => {
      if (process.env.SERVE_LOG) appendFileSync(process.env.SERVE_LOG, l + "\n");
      if (/\bready\b/.test(l)) {
        clearTimeout(t);
        ok();
      }
    });
  serve.on("exit", (c) => fail(new Error(`serve exited ${c} before ready`)));
});
log(`serving on ${port}`);

async function admin(p: string, body: unknown): Promise<any> {
  const r = await fetch(BASE + p, {
    method: "POST",
    headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${p}: ${r.status} ${t.slice(0, 200)}`);
  return JSON.parse(t);
}
const agent = await admin("/acceptance/agents", { name: "loader" });
const repo = await admin("/acceptance/repos", { name: "busy", writers: [agent.name], readers: [] });
const u = new URL(repo.url, BASE);
u.username = agent.name;
u.password = agent.token;
const URL_ = u.toString();

const genv = {
  ...process.env,
  GIT_TERMINAL_PROMPT: "0",
  GIT_CONFIG_GLOBAL: join(work, "gitconfig"),
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "loader",
  GIT_AUTHOR_EMAIL: "loader@example.invalid",
  GIT_COMMITTER_NAME: "loader",
  GIT_COMMITTER_EMAIL: "loader@example.invalid",
};
writeFileSync(genv.GIT_CONFIG_GLOBAL, "[init]\n\tdefaultBranch = main\n[advice]\n\tdetachedHead = false\n");
const git = (args: string[], cwd = work): string =>
  execFileSync("git", args, { cwd, env: genv, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });
const gitAsync = (args: string[], cwd = work): Promise<number> =>
  new Promise((ok) => {
    const p = spawn("git", args, { cwd, env: genv, stdio: "ignore" });
    p.on("exit", (c) => ok(c ?? 1));
  });
const timed = async (f: () => Promise<unknown> | unknown): Promise<number> => {
  const t = performance.now();
  await f();
  return performance.now() - t;
};

// Seed: 2,000 small files, then 300 commits that each change a few.
const seed = join(work, "seed");
git(["init", "-q", seed]);
for (let i = 0; i < 2000; i++) {
  const d = join(seed, `d${i % 40}`);
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, `f${i}.txt`), `file ${i}\n`.repeat(40));
}
git(["add", "-A"], seed);
git(["commit", "-qm", "seed"], seed);
for (let c = 0; c < 300; c++) {
  for (let k = 0; k < 5; k++) {
    const i = (c * 7 + k * 13) % 2000;
    writeFileSync(join(seed, `d${i % 40}`, `f${i}.txt`), `file ${i} rev ${c}\n`.repeat(40));
  }
  git(["commit", "-qam", `c${c}`], seed);
}
git(["remote", "add", "origin", URL_], seed);
log(`seed push: ${(await timed(() => git(["push", "-q", "origin", "main"], seed))).toFixed(0)} ms`);

// One probe: a small push, a fetch of it into a stale clone, and a fresh clone.
const probeDir = join(work, "probe");
git(["clone", "-q", URL_, probeDir]);
git(["checkout", "-qb", "probe"], probeDir);
const staleDir = join(work, "stale");
git(["clone", "-q", URL_, staleDir]);
let n = 0;
type Sample = { push: number; fetch: number; clone: number };
async function probe(): Promise<Sample> {
  n++;
  writeFileSync(join(probeDir, "probe.txt"), `probe ${n}\n`);
  git(["add", "probe.txt"], probeDir);
  git(["commit", "-qm", `probe ${n}`], probeDir);
  const push = await timed(() => gitAsync(["push", "-q", "-f", "origin", "probe"], probeDir));
  const fetch = await timed(() => gitAsync(["fetch", "-q", "origin"], staleDir));
  const c = join(work, `clone-${n}`);
  const clone = await timed(() => gitAsync(["clone", "-q", URL_, c]));
  rmSync(c, { recursive: true, force: true });
  return { push, fetch, clone };
}
const dirSize = (p: string): number => {
  let s = 0;
  // Maintenance retires and removes files while this walks, so a file or folder that's gone counts 0.
  let entries;
  try {
    entries = readdirSync(p, { withFileTypes: true });
  } catch {
    return 0;
  }
  for (const e of entries) {
    const f = join(p, e.name);
    try {
      s += e.isDirectory() ? dirSize(f) : statSync(f).size;
    } catch {}
  }
  return s;
};
const summary = (name: string, xs: Sample[]): void => {
  for (const k of ["push", "fetch", "clone"] as const) {
    const v = xs.map((x) => x[k]).sort((a, b) => a - b);
    const med = v[Math.floor(v.length / 2)];
    console.log(`${name.padEnd(6)} ${k.padEnd(6)} n=${v.length} median ${med.toFixed(0)} ms, worst ${v[v.length - 1].toFixed(0)} ms`);
  }
};

const quiet: Sample[] = [];
for (let i = 0; i < 6; i++) quiet.push(await probe());
log(`quiet done; state ${(dirSize(state) / 1e6).toFixed(1)} MB`);

// Load: each writer has its own clone and loops: commit and push main (rebasing on refusal), make
// and push a branch, force-push it, delete it.
let running = true;
let pushes = 0;
let refused = 0;
async function writer(w: number): Promise<void> {
  const d = join(work, `w${w}`);
  git(["clone", "-q", URL_, d]);
  let c = 0;
  while (running) {
    c++;
    const i = (w * 331 + c * 17) % 2000;
    writeFileSync(join(d, `d${i % 40}`, `f${i}.txt`), `w${w} c${c}\n`.repeat(40));
    git(["commit", "-qam", `w${w} c${c}`], d);
    if ((await gitAsync(["push", "-q", "origin", "HEAD:main"], d)) !== 0) {
      refused++;
      await gitAsync(["pull", "-q", "--rebase", "origin", "main"], d);
      await gitAsync(["push", "-q", "origin", "HEAD:main"], d);
    }
    pushes++;
    const b = `w${w}-b${c % 5}`;
    await gitAsync(["push", "-q", "-f", "origin", `HEAD:refs/heads/${b}`], d);
    git(["commit", "-q", "--amend", "-m", `w${w} c${c} amended`], d);
    await gitAsync(["push", "-q", "-f", "origin", `HEAD:refs/heads/${b}`], d);
    if (c % 3 === 0) await gitAsync(["push", "-q", "origin", `:refs/heads/${b}`], d);
    git(["reset", "-q", "--hard", "HEAD@{1}"], d);
    pushes += 2;
  }
}
const writers = Array.from({ length: WRITERS }, (_, w) => writer(w));
const loaded: Sample[] = [];
const end = Date.now() + MINUTES * 60_000;
while (Date.now() < end) {
  const s = await probe();
  loaded.push(s);
  log(`load push ${s.push.toFixed(0)} fetch ${s.fetch.toFixed(0)} clone ${s.clone.toFixed(0)} ms; pushes ${pushes}; state ${(dirSize(state) / 1e6).toFixed(1)} MB`);
  await new Promise((r) => setTimeout(r, 20_000));
}
running = false;
await Promise.all(writers);
log(`load over: ${pushes} pushes, ${refused} main refusals`);

// After: the repository quiet again, maintenance free to catch up.
await new Promise((r) => setTimeout(r, 60_000));
const after: Sample[] = [];
for (let i = 0; i < 6; i++) after.push(await probe());
summary("quiet", quiet);
summary("load", loaded);
summary("after", after);
console.log(`state ${(dirSize(state) / 1e6).toFixed(1)} MB; fsck of a fresh clone:`);
const fin = join(work, "final");
git(["clone", "-q", URL_, fin]);
console.log(git(["fsck", "--full"], fin) || "clean");
stop();
rmSync(work, { recursive: true, force: true });
process.exit(0);
