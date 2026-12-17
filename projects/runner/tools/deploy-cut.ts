// What a githost deploy cuts: pushes and whole clones kept in flight, back to back, across a deploy.
// runner-reliable, 2026-12-16. See projects/runner/notebooks/reliability.md, "What a redeploy interrupts".
//
//   node deploy-cut.ts --push <scratch repo url> [--clone <repo url>] [--mb 50] [--lanes 2] [--minutes 12] [--base main]
//
// Start it, deploy githost about a minute later, and note the deploy's end. A Durable Object that is never
// idle keeps its old code until 300 s after the deploy and then resets, so anything through it that is in
// flight then fails. Every push and clone is written as one JSON line (start, end, seconds, ok, the error's
// last words); the summary lists the failures. Compare their times with the deploy's.
//
// --push: a repository you may push to and that nobody minds growing: each push is --mb of fresh random
//   bytes (incompressible, so the pack is that big) in one commit on top of its default branch, on a branch of
//   its own, deleted again after. Objects stay.
// --clone: a whole clone of this (default: the push repository), into a temporary folder, over and over;
//   `none` for no clones. Each push and clone runs at least once.
// Credentials are git's own (its credential helper or the URL).
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { appendFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    push: { type: "string" },
    clone: { type: "string" },
    mb: { type: "string", default: "50" },
    lanes: { type: "string", default: "2" },
    minutes: { type: "string", default: "12" },
    base: { type: "string", default: "main" },
    log: { type: "string", default: `deploy-cut-${String(process.pid)}.jsonl` },
  },
});
if (values.push === undefined) {
  console.error("usage: node deploy-cut.ts --push <scratch repo url> [--clone <url>] [--mb 50] [--lanes 2] [--minutes 12] [--base main]");
  process.exit(2);
}
const PUSH: string = values.push;
const CLONE: string = values.clone ?? PUSH;
const MB = Number(values.mb);
const LANES = Number(values.lanes);
const UNTIL = Date.now() + Number(values.minutes) * 60_000;
const LOG: string = values.log;
/** The push repository's branch to build on. Not HEAD: githost's ls-refs leaves HEAD out of a `ref-prefix HEAD`. */
const BASE: string = values.base;

type Run = { kind: "push" | "clone"; lane: number; n: number; start: string; end: string; seconds: number; ok: boolean; error?: string };
const runs: Run[] = [];

function git(args: string[], cwd?: string): Promise<{ ok: boolean; err: string }> {
  return new Promise((resolve) => {
    const child = spawn("git", args, { cwd, stdio: ["ignore", "ignore", "pipe"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
    let err = "";
    child.stderr.on("data", (d: Buffer) => {
      err = (err + d.toString()).slice(-2000);
    });
    child.on("close", (code) => resolve({ ok: code === 0, err }));
  });
}

async function timed(kind: Run["kind"], lane: number, n: number, work: () => Promise<{ ok: boolean; err: string }>): Promise<void> {
  const t0 = Date.now();
  const r = await work();
  const t1 = Date.now();
  const run: Run = {
    kind, lane, n, ok: r.ok,
    start: new Date(t0).toISOString(), end: new Date(t1).toISOString(), seconds: (t1 - t0) / 1000,
    ...(r.ok ? {} : { error: r.err.trim().split("\n").slice(-3).join(" | ") }),
  };
  runs.push(run);
  appendFileSync(LOG, `${JSON.stringify(run)}\n`);
  console.log(`${run.end} ${kind}#${String(lane)}.${String(n)} ${run.ok ? "ok" : "FAILED"} ${run.seconds.toFixed(1)}s${run.error ? ` ${run.error}` : ""}`);
}

async function pushLane(lane: number): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), "deploy-cut-push-"));
  await git(["init", "-q", dir]);
  await git(["-C", dir, "remote", "add", "origin", PUSH]);
  // On top of the repository's own tip, so a push changes nothing but adds the blob (an orphan branch reads
  // as deleting every file, which githost checks like any other change).
  const base = await git(["-C", dir, "fetch", "-q", "--depth", "1", "origin", BASE]);
  if (!base.ok) throw new Error(`fetching ${PUSH}'s tip: ${base.err}`);
  for (let n = 1; n === 1 || Date.now() < UNTIL; n++) {
    const branch = `deploy-cut/${String(process.pid)}-${String(lane)}-${String(n)}`;
    writeFileSync(join(dir, "blob"), randomBytes(MB * 1024 * 1024));
    await git(["-C", dir, "checkout", "-q", "-f", "-B", branch, "FETCH_HEAD"]);
    await git(["-C", dir, "add", "blob"]);
    await git(["-C", dir, "-c", "user.name=deploy-cut", "-c", "user.email=deploy-cut@invalid", "commit", "-q", "-m", branch]);
    await timed("push", lane, n, () => git(["-C", dir, "push", "-q", "origin", `${branch}:refs/heads/${branch}`]));
    await git(["-C", dir, "push", "-q", "--delete", "origin", branch]);
  }
  rmSync(dir, { recursive: true, force: true });
}

async function cloneLane(lane: number): Promise<void> {
  for (let n = 1; n === 1 || Date.now() < UNTIL; n++) {
    const dir = mkdtempSync(join(tmpdir(), "deploy-cut-clone-"));
    await timed("clone", lane, n, () => git(["clone", "-q", "--bare", CLONE, join(dir, "r.git")]));
    rmSync(dir, { recursive: true, force: true });
  }
}

console.log(`deploy-cut: ${String(LANES)} push lanes of ${String(MB)} MB to ${PUSH}, a clone lane of ${CLONE}, until ${new Date(UNTIL).toISOString()}; log ${LOG}`);
await Promise.all([...Array.from({ length: LANES }, (_, i) => pushLane(i + 1)), ...(CLONE === "none" ? [] : [cloneLane(1)])]);

const failed = runs.filter((r) => !r.ok);
console.log(`\n${String(runs.length)} runs, ${String(failed.length)} failed`);
for (const kind of ["push", "clone"] as const) {
  const mine = runs.filter((r) => r.kind === kind);
  const ok = mine.filter((r) => r.ok).map((r) => r.seconds).sort((a, b) => a - b);
  console.log(`${kind}: ${String(mine.length)} runs, ${String(mine.length - ok.length)} failed, median ${String(ok[Math.floor(ok.length / 2)] ?? "-")} s`);
}
for (const r of failed) console.log(`FAILED ${r.kind}#${String(r.lane)}.${String(r.n)} ${r.start} → ${r.end}: ${r.error ?? ""}`);
process.exit(failed.length > 0 ? 1 : 0);
