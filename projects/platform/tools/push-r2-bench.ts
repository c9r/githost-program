#!/usr/bin/env node
// Push wall times on a local serve:system, for push-via-r2.md's gate: pushes of 5, 50 and 95 MB
// (one commit of one incompressible file each, so the pack is about that size), a few times each,
// and 20 pushes of 50 MB at once to one repository, each to its own branch.
//
//   node <program>/projects/platform/tools/push-r2-bench.ts <githost clone> [--sizes 5,50,95] [--reps 3] [--crowd 20]
//
// Run it once in a clone of main and once in the branch, on the same machine, nothing else heavy
// running; it starts its own serve (the clone's), and prints one JSON line per push and a summary.
// plat-git, 2026-12-16.
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const clone = resolve(process.argv[2] ?? ".");
const arg = (name: string, d: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? (process.argv[i + 1] ?? d) : d;
};
const sizes = arg("sizes", "5,50,95").split(",").map(Number);
const reps = Number(arg("reps", "3"));
const crowd = Number(arg("crowd", "20"));

const { startSystem } = (await import(
  join(clone, "tests/api/system.ts")
)) as typeof import("../../../../githost/tests/api/system.ts");
const { servePort } = (await import(
  join(clone, "tests/port.ts")
)) as typeof import("../../../../githost/tests/port.ts");

function run(
  cwd: string,
  args: string[],
): Promise<{ code: number; out: string; ms: number }> {
  const t = performance.now();
  return new Promise((done) => {
    execFile(
      "git",
      args,
      { cwd, maxBuffer: 1 << 24, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } },
      (e, stdout, stderr) => {
        const code = e === null ? 0 : typeof e.code === "number" ? e.code : 1;
        done({ code, out: stdout + stderr, ms: performance.now() - t });
      },
    );
  });
}

async function must(cwd: string, ...args: string[]): Promise<void> {
  const r = await run(cwd, args);
  if (r.code !== 0) throw new Error(`git ${args.join(" ")}: ${r.out}`);
}

/** A work tree on `branch` of `url`, with one commit of `mb` MB of random bytes ready to push. */
async function prepared(
  root: string,
  url: string,
  name: string,
  mb: number,
): Promise<string> {
  const dir = join(root, name);
  await must(root, "init", "-q", "-b", name, dir);
  await must(dir, "remote", "add", "origin", url);
  await must(dir, "config", "user.name", "bench");
  await must(dir, "config", "user.email", "bench@example.invalid");
  await must(dir, "config", "http.postBuffer", "1048576");
  writeFileSync(join(dir, "blob.bin"), randomBytes(Math.round(mb * 1e6)));
  await must(dir, "add", "blob.bin");
  await must(dir, "commit", "-qm", `${String(mb)} MB`);
  return dir;
}

function pct(xs: number[], p: number): number {
  const s = [...xs].sort((a, b) => a - b);
  if (s.length === 0) return NaN;
  const i = (s.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return (s[lo] ?? NaN) + ((s[hi] ?? NaN) - (s[lo] ?? NaN)) * (i - lo);
}

const tmp = mkdtempSync(join(tmpdir(), "push-r2-bench-"));
const token = randomBytes(16).toString("hex");
process.chdir(clone);
const system = await startSystem({
  tmp,
  port: await servePort(),
  token,
  env: { GITHOST_STATE_DIR: join(tmp, "state") },
});
const head = await run(clone, ["rev-parse", "--short", "HEAD"]);
const summary: Record<string, unknown> = { clone, head: head.out.trim() };
try {
  const agent = await system.acceptanceAgent(`bench-${Date.now().toString(36)}`);
  for (const mb of sizes) {
    const times: number[] = [];
    for (let i = 0; i < reps; i++) {
      const name = `s${String(mb)}-${String(i)}`;
      const repo = await system.repo(agent, name);
      const dir = await prepared(tmp, system.remote(repo, agent), name, mb);
      const r = await run(dir, ["push", "-q", "origin", `HEAD:refs/heads/main`]);
      console.log(JSON.stringify({ case: `${String(mb)}MB`, i, ms: Math.round(r.ms), code: r.code, out: r.code === 0 ? "" : r.out.slice(-400) }));
      if (r.code === 0) times.push(r.ms);
      rmSync(dir, { recursive: true, force: true });
    }
    summary[`${String(mb)}MB`] = { ok: times.length, of: reps, p50: Math.round(pct(times, 0.5)), max: Math.round(Math.max(...times)) };
  }
  if (crowd > 0) {
    const repo = await system.repo(agent, "crowd");
    const url = system.remote(repo, agent);
    const dirs = [];
    for (let i = 0; i < crowd; i++) dirs.push(await prepared(tmp, url, `c${String(i)}`, 50));
    const t = performance.now();
    const results = await Promise.all(
      dirs.map((d, i) => run(d, ["push", "-q", "origin", `HEAD:refs/heads/c${String(i)}`])),
    );
    const wall = performance.now() - t;
    results.forEach((r, i) => console.log(JSON.stringify({ case: "crowd", i, ms: Math.round(r.ms), code: r.code, out: r.code === 0 ? "" : r.out.slice(-400) })));
    const ok = results.filter((r) => r.code === 0).map((r) => r.ms);
    summary["crowd"] = { ok: ok.length, of: crowd, p50: Math.round(pct(ok, 0.5)), p99: Math.round(pct(ok, 0.99)), wall: Math.round(wall) };
  }
} finally {
  console.log(JSON.stringify({ summary }));
  await system.stop();
  rmSync(tmp, { recursive: true, force: true });
}
