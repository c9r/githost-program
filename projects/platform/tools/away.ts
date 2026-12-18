#!/usr/bin/env node
// Run suites on GitHub's machines instead of this one: each command gets a machine of its own.
//
//   node $CARGO_HOME/../away.ts                                   the suites your change reaches
//   node $CARGO_HOME/../away.ts --gate -- --only web,ui           the gate's suites you name
//   node $CARGO_HOME/../away.ts -- '<command>' ['<command>' ...]  your own commands, a machine each
//   node $CARGO_HOME/../away.ts --gate -- --all                   every suite: 14 machines or so, so only for main
//
// That copy, in the shared cache, is the current one; projects/platform/tools/away.ts is its source.
// Options before `--`: --ref <commit>; --keep (below); --all (the deployed system's suites, listed below).
// With no command it's --gate: githost's gate (scripts/gate.ts) there instead of here, as `gate.ts --plan`
// cuts it into machines. The plan is read from your checkout, so commit first.
//
// THE LINE. GitHub runs about 20 machines for all of us, in the order asked, and can't put one run
// ahead of another. So runs wait here (<cache>/away-line) and go to GitHub one at a time, while at most
// AHEAD runs there still wait for a machine. Agents named in <cache>/away-first (one a line) go
// straight away: platform-head keeps that file, for live bugs and lead's top items. Nobody waits here
// longer than LONGEST; after that GitHub's own order decides.
// - A run replaces your own older one, waiting or running, for the same git branch when it runs every
//   command that one did. It takes over that one's place if it was still waiting. Never anyone else's,
//   and never one it can't tell: those it lists, for you to cancel. --keep leaves yours alone.
// - Asked again for the same commit and commands, it follows the run already going: after a restart, or
//   a background limit that stopped this command, just run it again. (Give it the longest background
//   limit you have: the line counts toward it.)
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
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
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
const gate = options.includes("--gate") || (dashes < 0 && !options.includes("--all"));
const commands = gate
  ? gatePlan(dashes < 0 ? [] : argv.slice(dashes + 1))
  : options.includes("--all")
    ? ALL
    : dashes < 0
      ? []
      : argv.slice(dashes + 1);
if (gate && commands.length === 0) {
  console.log("away: the change reaches no suite beyond what the plan leaves out; nothing to run");
  process.exit(0);
}
if (commands.length === 0) stop("no command after --");
const refAt = options.indexOf("--ref");
const ref = refAt < 0 ? "HEAD" : (options[refAt + 1] ?? stop("--ref needs a commit"));
if (refAt < 0 && must("git", "status", "--porcelain") !== "")
  console.error("away: your tree has changes that aren't committed, and they won't be tested");

const sha = must("git", "rev-parse", `${ref}^{commit}`);
const who = /\/agents\/([^/]+)\//.exec(`${process.cwd()}/`)?.[1] ?? "unknown";
/** The git branch being tested, which is what makes a later run the same work; undefined on a bare commit. */
const work = /^refs\/(?:heads|remotes\/[^/]+)\/(.+)$/.exec(run("git", ["rev-parse", "--symbolic-full-name", ref]).out)?.[1];
let stamp = Date.now().toString(36);
const tryBranch = (commit: string, at: string): string => `try/${who}-${commit}-${at}`;
const title = `${who}: ${sha.slice(0, 10)} ${stamp}${work === undefined ? "" : ` ${work}`}`;

// The record of this machine's folders is private; everything pushed here is public.
must("git", "fetch", "-q", "origin", "main");
if (must("git", "log", "-p", "--format=%B", `origin/main..${sha}`).includes(homedir()))
  stop("a commit that isn't on main names this machine's home folder. Take it out of the history first");

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
interface Run {
  id: number;
  display_title: string;
  html_url: string;
  status: string;
  created_at: string;
}
interface Job {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
  started_at: string;
  completed_at: string | null;
}

const keep = options.includes("--keep");
const covers = (mine: readonly string[], theirs: readonly string[]): boolean => theirs.length > 0 && theirs.every((c) => mine.includes(c));

// --- The line: a file per ask, named by when it was asked for, touched every BEAT while its asker lives.
const BEAT = 5_000;
// Longer than one call to gh or git may take (run's timeout), which holds up the beat.
const STALE = 240_000;
const KEPT = 3_600_000;
const LONGEST = 45 * 60_000;
/** How many runs may wait at GitHub: enough that a machine coming free always has work, few enough that one that skips the line starts soon. */
const AHEAD = 2;
const cache = process.env.CARGO_HOME === undefined ? stop("CARGO_HOME isn't set, so the shared cache can't be found") : join(process.env.CARGO_HOME, "..");
const LINE = join(cache, "away-line");
mkdirSync(LINE, { recursive: true });

interface Ask {
  file: string;
  at: number;
  who: string;
  work?: string;
  commands: string[];
  live: boolean;
  silent: number;
}

/** Everyone in line, those who go first ahead, then by when they asked. */
function line(): Ask[] {
  let first: string[] = [];
  try {
    first = readFileSync(join(cache, "away-first"), "utf8").split("\n").map((l) => l.replace(/#.*/, "").trim());
  } catch {
    // No such file: nobody goes first.
  }
  const asks: Ask[] = [];
  for (const name of readdirSync(LINE)) {
    const file = join(LINE, name);
    try {
      const silent = Date.now() - statSync(file).mtimeMs;
      if (silent > 24 * KEPT) rmSync(file, { force: true });
      else asks.push({ ...(JSON.parse(readFileSync(file, "utf8")) as Ask), file, silent, live: silent <= STALE });
    } catch {
      // Gone, or being written, since the folder was read.
    }
  }
  const rank = (a: Ask): number => (first.includes(a.who) ? 0 : 1);
  return asks.sort((a, b) => rank(a) - rank(b) || a.at - b.at || (a.file < b.file ? -1 : 1));
}
const goesFirst = (): boolean => {
  try {
    return readFileSync(join(cache, "away-first"), "utf8").split("\n").some((l) => l.replace(/#.*/, "").trim() === who);
  } catch {
    return false;
  }
};

const asked = Date.now();
let place = asked;
let follow: Run | undefined;

// What I already have going: follow it, replace it, or say it's there.
if (!keep && who !== "unknown") {
  const r = run("gh", ["api", `repos/${REPO}/actions/workflows/suites.yml/runs?per_page=100`, "--jq", '[.workflow_runs[]|select(.status!="completed")|{id,display_title,html_url,status,created_at}]']);
  if (!r.ok) console.error("away: GitHub didn't say what you have going, so nothing of yours is replaced");
  for (const old of r.ok ? (JSON.parse(r.out) as Run[]) : []) {
    const named = /^(\S+): ([0-9a-f]{10}) (\S+)(?: (.+))?$/.exec(old.display_title);
    if (named === null || named[1] !== who) continue;
    const [, , oldSha, oldStamp, oldWork] = named as unknown as [string, string, string, string, string | undefined];
    const j = run("gh", ["api", `repos/${REPO}/actions/runs/${String(old.id)}/jobs?per_page=100`, "--jq", "[.jobs[].name]"]);
    const its = j.ok ? (JSON.parse(j.out) as string[]) : [];
    if (follow === undefined && oldSha === sha.slice(0, 10) && covers(its, commands) && covers(commands, its)) {
      follow = old;
      stamp = oldStamp;
    } else if (work !== undefined && oldWork === work && covers(commands, its)) {
      if (!run("gh", ["run", "cancel", String(old.id), "-R", REPO]).ok) continue;
      console.error(`away: replaces your older run for ${work}: ${old.html_url}`);
      if (old.status === "queued") place = Math.min(place, Date.parse(old.created_at));
      github("push", "-q", MIRROR, `:refs/heads/${tryBranch(oldSha, oldStamp)}`);
    } else
      console.error(`away: you also have ${old.html_url} (${oldSha}${oldWork === undefined ? "" : ` ${oldWork}`}, ${String(its.length)} machines). If you don't need it: gh run cancel ${String(old.id)} -R ${REPO}`);
  }
  for (const old of line()) {
    if (old.who !== who || work === undefined || old.work !== work || !covers(commands, old.commands)) continue;
    if (old.live || old.silent < KEPT) place = Math.min(place, old.at);
    // Its asker, if it lives, sees its file gone and stops.
    rmSync(old.file, { force: true });
    console.error("away: takes the place of your older ask in line");
  }
}

const leave = (): void => {
  github("push", "-q", MIRROR, `:refs/heads/${tryBranch(sha.slice(0, 10), stamp)}`);
};
let going: number | undefined;
let mine: string | undefined;
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.on(signal, () => {
    // Nobody is waiting for the answer any more, so it gives up its machines.
    if (going !== undefined) run("gh", ["run", "cancel", String(going), "-R", REPO]);
    process.exit(1);
  });

/** Waits until it's my turn to go to GitHub. */
async function inLine(): Promise<void> {
  const file = join(LINE, `${String(place)}-${who}-${String(process.pid)}`);
  writeFileSync(file, JSON.stringify({ at: place, who, work, commands }));
  mine = file;
  process.on("exit", () => {
    rmSync(file, { force: true });
  });
  setInterval(() => {
    try {
      utimesSync(file, new Date(), new Date());
    } catch {
      // Replaced, which the loop sees.
    }
  }, BEAT).unref();
  for (let said = -1; ; ) {
    if (goesFirst()) return;
    const live = line().filter((a) => a.live);
    const ahead = live.findIndex((a) => a.file === file);
    if (ahead < 0) replaced();
    if (Date.now() - asked > LONGEST) return;
    if (ahead === 0) {
      // Only the first in line asks GitHub, so the line costs one question at a time however long it is.
      const r = run("gh", ["api", `repos/${REPO}/actions/workflows/suites.yml/runs?status=queued&per_page=1`, "--jq", ".total_count"]);
      if (r.ok && Number(r.out) <= AHEAD) return;
      if (said !== 0) console.error(`away: next to go, once at most ${String(AHEAD)} wait at GitHub (${r.ok ? r.out : "?"} now)`);
    } else if (ahead !== said) console.error(`away: number ${String(ahead + 1)} in line`);
    said = ahead;
    await wait(ahead === 0 ? 8_000 : 4_000);
  }
}
function replaced(): never {
  console.log("away: replaced by a newer run of yours for the same branch; its answer is the one to read");
  process.exit(2);
}

if (follow === undefined) {
  await inLine();
  const pushed = github("push", "-q", MIRROR, `${sha}:refs/heads/${tryBranch(sha.slice(0, 10), stamp)}`);
  if (!pushed.ok) stop(`the push to GitHub failed:\n${pushed.out}`);
}
process.on("exit", leave);

// We all ask GitHub as one account, whose 5,000 questions an hour can run out: the start waits for more.
while (follow === undefined) {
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

const started = follow ?? (await ours());
going = started.id;
if (mine !== undefined) {
  // A newer ask of mine took this one's place while GitHub was starting it.
  if (statSync(mine, { throwIfNoEntry: false }) === undefined) {
    run("gh", ["run", "cancel", String(going), "-R", REPO]);
    replaced();
  }
  rmSync(mine, { force: true });
}
console.log(`away: ${follow === undefined ? "" : "follows the run you already have: "}${started.html_url}`);
const told = new Set<number>();
let failed = 0;
let cancelled = 0;
for (;;) {
  const r = run("gh", ["api", `repos/${REPO}/actions/runs/${String(started.id)}/jobs?per_page=100`, "--jq", ".jobs"]);
  // A refused or dropped answer is asked again: the run goes on without us.
  const jobs = r.ok ? (JSON.parse(r.out) as Job[]) : [];
  for (const job of jobs) {
    if (job.status !== "completed" || told.has(job.id)) continue;
    told.add(job.id);
    const took = Math.round((Date.parse(job.completed_at ?? job.started_at) - Date.parse(job.started_at)) / 1000);
    if (job.conclusion === "cancelled") {
      cancelled++;
      continue;
    }
    let log = "";
    if (job.conclusion !== "success") {
      failed++;
      mkdirSync(LOGS, { recursive: true });
      log = join(LOGS, `${sha.slice(0, 10)}-${String(job.id)}.log`);
      writeFileSync(log, run("gh", ["api", "--allow-escape-sequences", `repos/${REPO}/actions/jobs/${String(job.id)}/logs`]).out);
    }
    console.log(`${job.conclusion === "success" ? "ok  " : "FAIL"} ${String(took).padStart(4)} s  ${job.name}${log === "" ? "" : `  ${log}`}`);
  }
  if (jobs.length > 0 && told.size >= jobs.length) break;
  // One question each time, from everyone who waits: rarely while it's only in line.
  await wait(jobs.some((job) => job.status !== "queued") ? 40_000 : 90_000);
}
if (cancelled > 0) {
  console.log(`away: ${String(cancelled)} of ${String(told.size)} were cancelled on GitHub (by a newer run of yours, or by hand), ${String(failed)} failed`);
  process.exit(failed === 0 ? 2 : 1);
}
console.log(failed === 0 ? `away: all ${String(commands.length)} passed` : `away: ${String(failed)} of ${String(commands.length)} failed`);
process.exit(failed === 0 ? 0 : 1);
