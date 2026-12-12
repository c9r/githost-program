#!/usr/bin/env node
// Server-side commit latency (POST /api/v3/repos/{o}/{r}/files), client-timed over loopback, on a
// repository of `--items` issue files (issues/<n>.md, one directory) plus a few others:
//   mirror: commits one after another on the mirrored tip (the board's drag, the record's edit);
//   cold:   the same with the Repo DO reset before each (the step 0 prototype's bench op "abort";
//           on a host without it, this run measures warm commits);
//   engine: the first commit after a git push, before the alarm catches the mirror up.
// node projects/platform/tools/files-bench.ts --base http://127.0.0.1:PORT --token T [--items 1000] [--n 40] [--out f.json]
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir, loadavg } from "node:os";
import { join } from "node:path";

const arg = (k: string, d?: string): string | undefined => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const BASE = arg("base")!;
const TOKEN = arg("token");
const ITEMS = Number(arg("items", "1000"));
const N = Number(arg("n", "40"));
const admin = { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" };
const j = async (method: string, path: string, body?: unknown, headers: Record<string, string> = admin): Promise<{ status: number; json: any; text: string }> => {
  const r = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  return { status: r.status, json: t ? JSON.parse(t) : null, text: t };
};
const tag = Date.now().toString(36);
const agent = (await j("POST", "/acceptance/agents", { name: `fb-${tag}` })).json;
const R = `fb-${ITEMS}-${tag}`;
await j("POST", "/acceptance/repos", { name: R, writers: [agent.name], readers: [] });
const V = `/api/v3/repos/acceptance/${R}`;
const as = { authorization: `Bearer ${agent.token}`, "content-type": "application/json" };
const remote = `${BASE.replace("://", `://${agent.name}:${encodeURIComponent(agent.token)}@`)}/${R}.git`;
const dir = mkdtempSync(join(tmpdir(), "fb-"));
const git = (...a: string[]) => execFileSync("git", a, { cwd: dir, env: { ...process.env, GIT_AUTHOR_NAME: "b", GIT_AUTHOR_EMAIL: "b@x", GIT_COMMITTER_NAME: "b", GIT_COMMITTER_EMAIL: "b@x" } }).toString().trim();
git("init", "-q", "-b", "main");
mkdirSync(join(dir, "issues"));
mkdirSync(join(dir, "docs"));
for (let i = 0; i < ITEMS; i++) writeFileSync(join(dir, "issues", `${i}.md`), `---\nstate: todo\nrank: ${i}\n---\n\nIssue ${i}: ${"words ".repeat(300)}\n`);
writeFileSync(join(dir, "docs", "STATUS.md"), "status\n");
git("add", "-A");
git("commit", "-q", "-m", "seed");
git("push", "-q", remote, "main");
let tip = git("rev-parse", "HEAD");

const pct = (xs: number[], p: number): number | null => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))] : null;
};
const sum = (xs: number[]) => ({ n: xs.length, p50: pct(xs, 50), p90: pct(xs, 90), p99: pct(xs, 99), max: Math.max(...xs) });
let k = 0;
/** One board drag: an issue's front matter rewritten, with its base. */
async function drag(): Promise<number> {
  const i = k++ % ITEMS;
  const path = `issues/${i}.md`;
  const content = `---\nstate: doing\nrank: ${k}\n---\n\nIssue ${i}: ${"words ".repeat(300)}\n`;
  const t0 = performance.now();
  const r = await j("POST", `${V}/files`, { expect: tip, message: "Reprioritize 1 issue", edits: [{ path, content }] }, as);
  const ms = performance.now() - t0;
  if (r.status !== 201) throw new Error(`${r.status} ${r.text}`);
  tip = r.json.commit.sha;
  return ms;
}
const mirrorState = async () => (await j("GET", `/api/admin/repos/${R}/tree-mirror`)).json;
const caughtUp = async () => {
  for (let t0 = Date.now(); Date.now() - t0 < 60_000; ) {
    const m = await mirrorState();
    if (m.built_from === tip && !m.target) return m;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("mirror didn't catch up");
};

const out: { items: number; load: number; runs: Record<string, unknown>; mirror?: unknown; load_end?: number } = { items: ITEMS, load: loadavg()[0], runs: {} };
await drag(); // enables the mirror
await caughtUp();
const warm: number[] = [];
for (let i = 0; i < N; i++) warm.push(await drag());
out.runs.mirror = sum(warm);
const cold: number[] = [];
for (let i = 0; i < Math.ceil(N / 2); i++) {
  await j("POST", `/acceptance/bench/conv/${R}`, { op: "abort" }).catch(() => {});
  await new Promise((r) => setTimeout(r, 50));
  cold.push(await drag());
}
out.runs.cold = sum(cold);
const engine: number[] = [];
for (let i = 0; i < Math.ceil(N / 4); i++) {
  git("fetch", "-q", remote, "main");
  git("reset", "-q", "--hard", "FETCH_HEAD");
  writeFileSync(join(dir, "docs", "STATUS.md"), `status ${i}\n`);
  git("commit", "-q", "-am", `push ${i}`);
  git("push", "-q", remote, "main");
  tip = git("rev-parse", "HEAD");
  engine.push(await drag());
  await caughtUp();
}
out.runs.engine = sum(engine);
out.mirror = await mirrorState();
out.load_end = loadavg()[0];
console.log(JSON.stringify(out, null, 1));
const outFile = arg("out");
if (outFile) writeFileSync(outFile, JSON.stringify(out, null, 1));
