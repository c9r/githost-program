#!/usr/bin/env node
// load.ts BASE_URL REPO AGENTS_DIR BASE_CLONE WORK [N]
//
// Does one big request hold up the others on one repository? (selfhost-lead, 2026-12-15: a
// Durable Object takes its next request only when the last has returned its Response, so a pack
// built before the Response rather than streamed after it serializes every request to that
// repository.) N agents (l01…, enrolled by record-enroll.ts, default 25) each get a clone that shares
// BASE_CLONE's objects, and their git reads its credential through the folder's gitconfig. Timed:
//   info/refs  GET <repo>.git/info/refs?service=git-upload-pack (the header in-process, never argv)
//   ls-remote  git ls-remote origin refs/heads/main
//   push       an empty commit on load/<agent>, pushed (receive-pack)
//   fetch      the neighbor's load branch, counted as upload-pack only when it brought a new commit
// Phases: idle (one client), idle (N at once, 3 rounds), during a full anonymous mirror clone (one
// client throughout, and N at once), during the admin connectivity check (OWNER_TOKEN from
// GITHOST_SECRETS_DIR/githost.ai-owner.env; skipped without it). Prints median and worst per phase
// and path, and writes WORK/load.json. Node built-ins only. sh-sysdog, 2026-12-15.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const [base, repo, agentsArg, baseClone, workArg, nArg] = process.argv.slice(2);
if (base === undefined || repo === undefined || agentsArg === undefined || baseClone === undefined || workArg === undefined) {
  console.error("usage: node load.ts BASE_URL REPO AGENTS_DIR BASE_CLONE WORK [N]");
  process.exit(2);
}
const agentsDir = resolve(agentsArg);
const work = resolve(workArg);
const n = Number(nArg ?? 25);
const url = `${base}/${repo}.git`;
const names = Array.from({ length: n }, (_, i) => `l${String(i + 1).padStart(2, "0")}`);

type Path = "info/refs" | "ls-remote" | "push" | "fetch" | "fetch (no new)";
interface Sample {
  phase: string;
  path: Path;
  ms: number;
  ok: boolean;
  /** The last line git or the server said, on a failure. */
  err?: string;
  /** The pack job running when it started (reclaim state's `job`), if any. */
  job?: string;
}
const samples: Sample[] = [];
let phase = "setup";
/** The pack job running now, polled every second from the reclaim state (with OWNER_TOKEN). */
let jobNow: string | undefined;

function run(cmd: string, args: string[], env: NodeJS.ProcessEnv): Promise<{ code: number; out: string }> {
  return new Promise((done) => {
    const c = spawn(cmd, args, { env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    c.stdout.on("data", (d: Buffer) => (out += d.toString()));
    c.stderr.on("data", (d: Buffer) => (out += d.toString()));
    c.on("close", (code) => done({ code: code ?? 1, out }));
  });
}

interface Agent {
  name: string;
  dir: string;
  env: NodeJS.ProcessEnv;
  auth: string;
  round: number;
}
const agents: Agent[] = [];
rmSync(join(work, "agents"), { recursive: true, force: true });
mkdirSync(join(work, "agents"), { recursive: true });
for (const name of names) {
  const g = join(agentsDir, name, ".githost");
  const token = readFileSync(join(g, "token"), "utf8").trim();
  const dir = join(work, "agents", name);
  const cfg = join(work, "agents", `${name}.gitconfig`);
  const env = { ...process.env, GIT_CONFIG_GLOBAL: cfg, GIT_TERMINAL_PROMPT: "0" };
  await run("git", ["config", "--file", cfg, "include.path", join(g, "gitconfig")], env);
  await run("git", ["config", "--file", cfg, "user.name", `githost/${name}`], env);
  await run("git", ["config", "--file", cfg, "user.email", `${name}@load.invalid`], env);
  const c = await run("git", ["clone", "-q", "--shared", "--no-checkout", baseClone, dir], env);
  if (c.code !== 0) throw new Error(`clone for ${name}: ${c.out}`);
  await run("git", ["-C", dir, "remote", "set-url", "origin", url], env);
  agents.push({ name, dir, env, auth: `Basic ${Buffer.from(`githost/${name}:${token}`).toString("base64")}`, round: 0 });
}

const lastLine = (s: string): string => s.trim().split("\n").filter((l) => !l.startsWith("remote: .githost")).at(-1) ?? "";
async function timed(path: Path, f: () => Promise<true | string>): Promise<void> {
  const t0 = performance.now();
  const job = jobNow;
  let r: true | string;
  try {
    r = await f();
  } catch (e) {
    r = e instanceof Error ? e.message : String(e);
  }
  samples.push({ phase, path, ms: performance.now() - t0, ok: r === true, ...(r === true ? {} : { err: r }), ...(job !== undefined ? { job } : {}) });
}
const gitOk = (r: { code: number; out: string }): true | string => (r.code === 0 ? true : lastLine(r.out));
const infoRefs = (a: Agent): Promise<void> =>
  timed("info/refs", async () => {
    const r = await fetch(`${url}/info/refs?service=git-upload-pack`, { headers: { authorization: a.auth, "git-protocol": "version=2" } });
    const body = await r.text();
    return r.ok ? true : `${String(r.status)} ${body.slice(0, 120)}`;
  });
const lsRemote = (a: Agent): Promise<void> => timed("ls-remote", async () => gitOk(await run("git", ["-C", a.dir, "ls-remote", "origin", "refs/heads/main"], a.env)));
const push = async (a: Agent): Promise<void> => {
  a.round++;
  await run("git", ["-C", a.dir, "commit", "-q", "--allow-empty", "-m", `load ${a.name} ${String(a.round)}`], a.env);
  await timed("push", async () => gitOk(await run("git", ["-C", a.dir, "push", "-q", "--force", "origin", `HEAD:refs/heads/load/${a.name}`], a.env)));
};
const fetchNeighbor = async (a: Agent, i: number): Promise<void> => {
  const nb = agents[(i + 1) % agents.length]?.name ?? a.name;
  const ref = `refs/remotes/origin/load/${nb}`;
  const before = (await run("git", ["-C", a.dir, "rev-parse", "-q", "--verify", ref], a.env)).out.trim();
  const job = jobNow;
  const t0 = performance.now();
  const r = await run("git", ["-C", a.dir, "fetch", "-q", "origin", `+refs/heads/load/${nb}:${ref}`], a.env);
  const ms = performance.now() - t0;
  const after = (await run("git", ["-C", a.dir, "rev-parse", "-q", "--verify", ref], a.env)).out.trim();
  samples.push({ phase, path: after !== before ? "fetch" : "fetch (no new)", ms, ok: r.code === 0, ...(r.code === 0 ? {} : { err: lastLine(r.out) }), ...(job !== undefined ? { job } : {}) });
};
async function agentRound(a: Agent, i: number): Promise<void> {
  await infoRefs(a);
  await lsRemote(a);
  await push(a);
  await fetchNeighbor(a, i);
}
const single = async (): Promise<void> => {
  const a = agents[0];
  if (a !== undefined) await agentRound(a, 0);
};
const burst = async (rounds: number): Promise<void> => {
  for (let r = 0; r < rounds; r++) await Promise.all(agents.map((a, i) => agentRound(a, i)));
};
/** One client's probes, over and over, until `until` settles; then N at once, once, if `withBurst`. */
async function during(until: Promise<unknown>, withBurst: boolean): Promise<void> {
  let done = false;
  void until.finally(() => (done = true));
  let burstDone = !withBurst;
  while (!done) {
    if (!burstDone) {
      await burst(1);
      burstDone = true;
    } else await single();
  }
}

const secrets = process.env.GITHOST_SECRETS_DIR ?? join(homedir(), ".config/githost/secrets");
const ownerFile = join(secrets, "githost.ai-owner.env");
// A local instance's owner only: never the real owner's token, on any other address.
const owner = ["127.0.0.1", "localhost"].includes(new URL(base).hostname) && existsSync(ownerFile) ? (readFileSync(ownerFile, "utf8").split("\n").find((l) => l.startsWith("OWNER_TOKEN="))?.slice("OWNER_TOKEN=".length).trim() ?? "") : "";
const api = process.env.GITHOST_AI_API_URL ?? base;
const admin = `${api}/api/admin/repos/${encodeURIComponent(repo)}`;
const jobLog: { t: number; job: string | null }[] = [];
const t00 = performance.now();
let polling = owner !== "";
const poller = (async () => {
  while (polling) {
    try {
      const r = await fetch(`${admin}/reclaim`, { headers: { authorization: `Bearer ${owner}` } });
      const j = (await r.json()) as { job?: string | null };
      jobNow = j.job ?? undefined;
      if ((jobLog.at(-1)?.job ?? null) !== (j.job ?? null)) jobLog.push({ t: (performance.now() - t00) / 1000, job: j.job ?? null });
    } catch {
      // not answering: keep the last
    }
    await new Promise((res) => setTimeout(res, 1000));
  }
})();

// Each branch exists once before anything is measured, so every fetch has something to fetch.
phase = "warm";
await burst(1);
phase = "idle, one client";
for (let i = 0; i < 10; i++) await single();
phase = `idle, ${String(n)} at once`;
await burst(3);

phase = "during a full clone";
const big = join(work, "big.git");
rmSync(big, { recursive: true, force: true });
const t0 = performance.now();
const clone = run("git", ["clone", "-q", "--mirror", url, big], { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_TERMINAL_PROMPT: "0" });
await during(clone, true);
const cloneMs = performance.now() - t0;
const cloneOk = (await clone).code === 0;

let checkMs: number | undefined;
if (owner !== "") {
  // GET starts a check (409 while another pack job runs: wait for it); then GET ?id= until it ends.
  const call = async (q = ""): Promise<{ status: number; id?: string; running?: boolean }> => {
    const r = await fetch(`${admin}/check${q}`, { headers: { authorization: `Bearer ${owner}` } });
    return { status: r.status, ...((await r.json()) as { id?: string; running?: boolean }) };
  };
  let started = await call();
  for (let i = 0; started.status === 409 && i < 600; i++) {
    await new Promise((res) => setTimeout(res, 1000));
    started = await call();
  }
  if (started.id === undefined) console.log(`the check didn't start: ${String(started.status)}`);
  else {
    phase = "during the connectivity check";
    const c0 = performance.now();
    const id = started.id;
    const finished = (async () => {
      for (;;) {
        const s2 = await call(`?id=${id}`);
        if (s2.running !== true) return;
        await new Promise((res) => setTimeout(res, 500));
      }
    })();
    void finished.then(() => (checkMs = performance.now() - c0));
    await during(finished, false);
  }
}
polling = false;
await poller;

const pct = (xs: number[], p: number): number => xs[Math.min(xs.length - 1, Math.floor((xs.length - 1) * p))] ?? NaN;
const rows: string[] = [];
for (const ph of [...new Set(samples.map((s) => s.phase))]) {
  for (const path of ["info/refs", "ls-remote", "push", "fetch", "fetch (no new)"] as const) {
    const xs = samples.filter((s) => s.phase === ph && s.path === path).map((s) => s.ms).sort((a, b) => a - b);
    if (xs.length === 0) continue;
    const failed = samples.filter((s) => s.phase === ph && s.path === path && !s.ok).length;
    rows.push(`| ${ph} | ${path} | ${String(xs.length)} | ${pct(xs, 0.5).toFixed(0)} | ${pct(xs, 0.9).toFixed(0)} | ${(xs.at(-1) ?? NaN).toFixed(0)} | ${String(failed)} |`);
  }
}
console.log(`full mirror clone: ${(cloneMs / 1000).toFixed(1)} s, ${cloneOk ? "ok" : "FAILED"}${checkMs !== undefined ? `; connectivity check: ${(checkMs / 1000).toFixed(1)} s` : ""}`);
console.log("| phase | path | n | median ms | p90 ms | worst ms | failed |\n|---|---|---|---|---|---|---|");
console.log(rows.join("\n"));
const errs = new Map<string, number>();
for (const s of samples) if (s.err !== undefined) errs.set(`${s.phase} / ${s.path}: ${s.err.replace(/l\d\d/g, "lNN").replace(/[0-9a-f]{40}/g, "<sha>")}`, (errs.get(`${s.phase} / ${s.path}: ${s.err.replace(/l\d\d/g, "lNN").replace(/[0-9a-f]{40}/g, "<sha>")}`) ?? 0) + 1);
for (const [e, k] of errs) console.log(`failed ${String(k)}×  ${e}`);
// Each path's latency with a pack job running against without one, over every phase.
for (const path of ["info/refs", "ls-remote", "push", "fetch"] as const)
  for (const j of [...new Set(samples.filter((x) => x.path === path).map((x) => x.job ?? "none"))]) {
    const xs = samples.filter((x) => x.path === path && (x.job ?? "none") === j).map((x) => x.ms).sort((a, b) => a - b);
    console.log(`job ${j}: ${path} n=${String(xs.length)} median ${pct(xs, 0.5).toFixed(0)} ms, worst ${(xs.at(-1) ?? NaN).toFixed(0)} ms`);
  }
console.log(`pack jobs seen (s from start): ${jobLog.map((x) => `${x.t.toFixed(0)}:${x.job ?? "none"}`).join(" ")}`);
writeFileSync(join(work, "load.json"), JSON.stringify({ cloneMs, cloneOk, checkMs, jobLog, samples }, null, 1));
rmSync(big, { recursive: true, force: true });
