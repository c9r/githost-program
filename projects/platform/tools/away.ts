#!/usr/bin/env node
// Run suites on GitHub's machines instead of this one: each command gets a machine of its own.
//
//   node <program clone>/projects/platform/tools/away.ts [--ref <commit>] -- '<command>' ['<command>' ...]
//   node <program clone>/projects/platform/tools/away.ts [--ref <commit>] --all        (every suite below)
//   node <program clone>/projects/platform/tools/away.ts [--ref <commit>] --gate [-- --all | -- --only a,b]
//
// --gate runs githost's gate (scripts/gate.ts) there instead of here: the suites your change reaches,
// as `gate.ts --plan` cuts them into machines (unit in its parts, short suites together). That's how a
// full gate runs now: this machine is shared by ~30 agents, and a full gate here loads it for an hour.
// The plan is read from your checkout, so commit first. `-- --all` for every suite.
//
// - Run it in your githost clone, with what you want to test committed. No turn, and no local push needed.
// - It puts the commit on a branch of the public mirror (try/<you>-<commit>), starts
//   .github/workflows/suites.yml there, waits, says how each command went, keeps the logs of those that
//   failed in $TMPDIR/away/, and deletes the branch. Exit 0 only when all passed.
// - The mirror is public: anyone can read the branch and the logs. Commit nothing you wouldn't put on
//   main. It refuses a change that names this machine's home folder.
// - Each machine has Node 26, pnpm, Rust stable with wasm32, bubblewrap and Docker, with `pnpm install`
//   and `pnpm build` done. It's Linux on x86; here is a Mac.
// - A machine takes about half a minute to start, or about three when crates/ changed, since nobody has
//   built that yet. So put short suites in one command, and split only what runs for minutes. About 20
//   run at once for all of us, so stop a run whose answer you no longer need (a newer commit, say):
//   stopping this command cancels it there.
//
// platform-lead, 2026-12-15.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const REPO = "c9r/githost";
const MIRROR = `https://github.com/${REPO}.git`;
const LOGS = join(tmpdir(), "away");

/** Every suite of the system we deploy, cut so that none runs much longer than the rest. */
const ALL: readonly string[] = [
  ...[1, 2].map((n) => `pnpm --filter @githost/repo exec vitest run --shard ${String(n)}/2`),
  "pnpm --filter @githost/git --filter @githost/api --filter @githost/mcp --filter @githost/auth test",
  "pnpm --filter @githost/web test",
  "pnpm --filter @githost/engine --filter @githost/hooks --filter './packages/*' test && pnpm check:workers",
  "cargo test --workspace --locked",
  "pnpm test:system",
  "pnpm test:web",
];

function run(cmd: string, args: readonly string[]): { ok: boolean; out: string } {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, timeout: 180_000 });
  return { ok: r.status === 0, out: `${r.stdout}${r.status === 0 ? "" : r.stderr}`.trim() };
}

function stop(why: string): never {
  console.error(`away: ${why}`);
  process.exit(1);
}

function must(cmd: string, ...args: string[]): string {
  const r = run(cmd, args);
  if (!r.ok) stop(`${cmd} ${args[0] ?? ""} failed:\n${r.out}`);
  return r.out;
}

/** git, signed in to GitHub as gh is. */
const github = (...args: string[]): { ok: boolean; out: string } =>
  run("git", ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential", ...args]);

const argv = process.argv.slice(2);
const dashes = argv.indexOf("--");
const options = dashes < 0 ? argv : argv.slice(0, dashes);
/** --gate: githost's own gate, as its `--plan` cuts it into machines, for what this commit reaches. */
function gatePlan(gateArgs: readonly string[]): string[] {
  const r = spawnSync(process.execPath, ["scripts/gate.ts", "--plan", ...gateArgs], { encoding: "utf8" });
  const last = r.stdout.trim().split("\n").pop() ?? "";
  if (r.status !== 0 || !last.startsWith("[")) stop(`scripts/gate.ts --plan failed (a githost clone from 12-17 on has it):\n${r.stderr}${r.stdout}`);
  console.error(r.stdout.trim().split("\n").slice(0, -1).join("\n"));
  return JSON.parse(last) as string[];
}
const commands = options.includes("--gate")
  ? gatePlan(dashes < 0 ? [] : argv.slice(dashes + 1))
  : options.includes("--all")
    ? ALL
    : dashes < 0
      ? []
      : argv.slice(dashes + 1);
if (options.includes("--gate") && commands.length === 0) {
  console.log("away: the change reaches no suite beyond what the plan leaves out; nothing to run");
  process.exit(0);
}
if (commands.length === 0)
  stop("usage: away.ts [--ref <commit>] -- '<command>' ...   |   away.ts [--ref <commit>] --all   |   away.ts [--ref <commit>] --gate [-- <gate.ts args>]");
const refAt = options.indexOf("--ref");
const ref = refAt < 0 ? "HEAD" : (options[refAt + 1] ?? stop("--ref needs a commit"));
if (refAt < 0 && must("git", "status", "--porcelain") !== "")
  console.error("away: your tree has changes that aren't committed, and they won't be tested");

const sha = must("git", "rev-parse", `${ref}^{commit}`);
const who = /\/agents\/([^/]+)\//.exec(`${process.cwd()}/`)?.[1] ?? "unknown";
const branch = `try/${who}-${sha.slice(0, 10)}-${Date.now().toString(36)}`;
const title = `${who}: ${sha.slice(0, 10)} ${branch.slice(-8)}`;

// The record of this machine's folders is private; everything pushed here is public.
must("git", "fetch", "-q", "origin", "main");
if (must("git", "log", "-p", "--format=%B", `origin/main..${sha}`).includes(homedir()))
  stop("a commit that isn't on main names this machine's home folder. Take it out of the history first");

const pushed = github("push", "-q", MIRROR, `${sha}:refs/heads/${branch}`);
if (!pushed.ok) stop(`the push to GitHub failed:\n${pushed.out}`);
const leave = (): void => {
  github("push", "-q", MIRROR, `:refs/heads/${branch}`);
};
let going: number | undefined;
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.on(signal, () => {
    // Nobody is waiting for the answer any more, so it gives up its machines.
    if (going !== undefined) run("gh", ["run", "cancel", String(going), "-R", REPO]);
    process.exit(1);
  });
process.on("exit", leave);

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
interface Run {
  id: number;
  display_title: string;
  html_url: string;
  status: string;
}
interface Job {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  started_at: string;
  completed_at: string | null;
}

// We all ask GitHub as one account, whose 5,000 questions an hour can run out: the start waits for more.
for (;;) {
  const r = run("gh", ["workflow", "run", "suites.yml", "-R", REPO, "-f", `title=${title}`, "-f", `sha=${sha}`, "-f", `commands=${JSON.stringify(commands)}`]);
  if (r.ok) break;
  if (!r.out.includes("rate limit")) stop(`gh workflow failed:\n${r.out}`);
  console.error("away: our GitHub account has asked too much this hour; trying again in 5 minutes");
  await wait(300_000);
}

/** Our run, once GitHub lists it. */
async function ours(): Promise<Run> {
  for (let i = 0; i < 30; i++) {
    await wait(4_000);
    const r = run("gh", ["api", `repos/${REPO}/actions/workflows/suites.yml/runs?per_page=50`, "--jq", ".workflow_runs"]);
    const found = r.ok ? (JSON.parse(r.out) as Run[]).find((x) => x.display_title === title) : undefined;
    if (found !== undefined) return found;
  }
  return stop("GitHub never listed the run");
}

const started = await ours();
going = started.id;
console.log(`away: ${started.html_url}`);
const told = new Set<number>();
let failed = 0;
for (;;) {
  const r = run("gh", ["api", `repos/${REPO}/actions/runs/${String(started.id)}/jobs?per_page=100`, "--jq", ".jobs"]);
  // A refused or dropped answer is asked again: the run goes on without us.
  const jobs = r.ok ? (JSON.parse(r.out) as Job[]) : [];
  for (const job of jobs) {
    if (job.status !== "completed" || told.has(job.id)) continue;
    told.add(job.id);
    const took = Math.round((Date.parse(job.completed_at ?? job.started_at) - Date.parse(job.started_at)) / 1000);
    let log = "";
    if (job.conclusion !== "success") {
      failed++;
      mkdirSync(LOGS, { recursive: true });
      log = join(LOGS, `${sha.slice(0, 10)}-${String(job.id)}.log`);
      writeFileSync(log, run("gh", ["api", "--allow-escape-sequences", `repos/${REPO}/actions/jobs/${String(job.id)}/logs`]).out);
    }
    console.log(`${job.conclusion === "success" ? "ok  " : "FAIL"} ${String(took).padStart(4)} s  ${job.name}${log === "" ? "" : `  ${log}`}`);
  }
  if (told.size >= commands.length) break;
  // One question each time, from everyone who waits: rarely while it's only in line.
  await wait(jobs.some((job) => job.status !== "queued") ? 40_000 : 90_000);
}
console.log(failed === 0 ? `away: all ${String(commands.length)} passed` : `away: ${String(failed)} of ${String(commands.length)} failed`);
process.exit(failed === 0 ? 0 : 1);
