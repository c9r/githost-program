#!/usr/bin/env node
// Land the branch you're on onto githost's main: merge main in, check what the change reaches, push.
//
//   node <program clone>/projects/platform/tools/land.ts [--all] [--dry-run]     (inside your githost clone)
//
// - The tree must be clean, and what you want to land committed.
// - Main is merged in first. A conflict in tests/parity's `system:` and `anchor:` lines only is settled
//   here, since scripts/parity-repoint.ts writes those again, and so is one where the two sides differ
//   only in a pointer's line number (`apps/x/y.ts:2132` against `…:2067`, line for line): main's side
//   is taken and the repoint rewrites it, failing on any row it can't read again. Any other conflict is
//   left for you.
// - Checked: gate:quick's preflight scans, by its own script (`gate.ts --preflight`: nothing tracked under
//   node_modules, no machine paths in the tree or the commits being landed, TypeScript only);
//   the types of every package the change touches, and of the packages that depend on them
//   (pnpm's `...[origin/main]`), web's .astro pages included; the root's types; the parity record; the
//   changed files' format; when crates/ changed, `cargo clippy --workspace --all-targets -D warnings`; and the whole
//   repository's lint (oxlint's type-aware rules can fail a file the change didn't touch; ~30 s); when apps/repo is
//   reached, its alarm budgets and its export's table classification (test/alarms.test.ts and
//   test/export.test.ts, one vitest run, ~10 s); when packages/rest or apps/api is reached, rest's own
//   suite, which runs the directory's real migrations (~3 s); when apps/engine or crates/engine is
//   reached, the engine binary built and apps/engine's node tests run against it (~30 s, a minute more cold).
// - Then the unit tests of every package the change reaches (`pnpm test` under `...[origin/main]`), as
//   CI's gate runs them (`pnpm -r test`, apps/web's in-browser checks only when pages changed), so what CI
//   would fail can't land. With --all, the Workers' config too and, when crates/ changed, the Rust
//   workspace's tests. The serve suites (api, web) aren't run here: platform-lead runs them on main's tip.
// - Landings take turns. Once the checks pass, this waits for githost.ai's landing lock (the ref
//   refs/land/lock, created only where it doesn't exist), so main holds still while it lands. Waiters take turns
//   in the order they came (refs/land/queue/), each renewing its place while it waits. Then main
//   is merged in again, the parity record, the lint and every type check run again when that brought
//   anything (two changes that pass alone can fail together, and a broken main stops everyone's
//   landing), it's pushed without force, and the lock is let go. While it holds the lock a heartbeat
//   (this file again, as `--hold`) renews it each minute, so a lock unrenewed for 5 minutes is a dead
//   holder's and is taken as abandoned. Tests aren't rerun: the suites on main's tip catch what only they can.
//
// Logs: $TMPDIR/land/. Exit 0 only when it's on main (or, with --dry-run, when it could be).
// platform-lead, 2026-12-15. Why it's here: githost's scripts/gate.ts still checks the old gateway.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { closeSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const TRIES = 5;
/** This run, in every lock commit it makes: its heartbeat and its release touch only a lock that names it. */
const RUN = randomUUID().slice(0, 8);
/**
 * This run's check logs, a directory of its own: runs at once in one TMPDIR overwrote each other's
 * logs in one shared directory, so a failed check's log showed another run's clean output (plat-fetch,
 * 2026-12-17). Kept when a run stops, to be read; removed when it lands; a day-old one is swept.
 */
const LAND_LOGS = join(tmpdir(), "land");
const LOGS = join(LAND_LOGS, RUN);
const LOGS_KEPT_MS = 24 * 3600 * 1000;
const hold = process.argv[2] === "--hold";
const unknown = hold ? [] : process.argv.slice(2).filter((a) => a !== "--dry-run" && a !== "--all");
if (unknown.length > 0) {
  // Landing is no answer to a mistyped flag, or to --help.
  console.error(`land: no such option: ${unknown.join(" ")}\nusage, inside your githost clone: land.ts [--all] [--dry-run]`);
  process.exit(2);
}
const dryRun = process.argv.includes("--dry-run");
const all = process.argv.includes("--all");

function git(...args: string[]): { ok: boolean; out: string } {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
  return { ok: r.status === 0, out: (r.stdout + r.stderr).trim() };
}

/** The landing lock: whoever's commit is at this ref is landing, and nobody else pushes main through land.ts. */
const LOCK = "refs/land/lock";
/**
 * A lock its heartbeat hasn't renewed this long is a dead holder's. It was 30 minutes with no heartbeat,
 * and a holder killed mid-check held the queue for 25 (platform-lead, 2026-12-17); renewed each minute,
 * five misses are a holder gone, not a slow push.
 */
const STALE_S = 5 * 60;
/** Whether this run holds the lock; its heartbeat, while it does. */
let held = false;
let heart: ChildProcess | undefined;

/**
 * The commit at `ref` on githost.ai, fetched into a ref of this process's own (`seen`), with its subject
 * and commit time; undefined when there's none. Never FETCH_HEAD: the lander and its heartbeat run git in
 * the same clone, and the lander fetches main between a heartbeat's fetch and its read, so a renewal
 * could be built on main's commit (platform-lead's read, 2026-12-17).
 */
function remote(ref: string): { sha: string; subject: string; at: number; seen: string } | undefined {
  const seen = `refs/land-seen/${RUN}/${ref.replace(/^refs\//, "")}`;
  const line = git("ls-remote", "origin", ref);
  const sha = line.ok ? (line.out.split(/\s/)[0] ?? "") : "";
  if (sha === "" || !git("fetch", "-q", "origin", `+${ref}:${seen}`).ok) return undefined;
  const [at = "", ...subject] = git("log", "-1", "--format=%ct %s", seen).out.split(" ");
  return { sha: git("rev-parse", seen).out, subject: subject.join(" "), at: Number(at), seen };
}

/**
 * `--hold <ref> <run> <pid>`: renew `ref` each minute while it names run `<run>` and process `<pid>`
 * lives; the lander starts this beside itself once it holds the lock, since its own checks block it
 * for minutes. Renewing is a new commit on the same tree, pushed with a lease, so a lock someone else
 * took is never pushed over. Gone, taken or unreachable: it stops, and the lock ages to STALE_S.
 */
if (hold) {
  const [, , , ref = "", run = "", pid = ""] = process.argv;
  for (;;) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 60_000);
    try {
      process.kill(Number(pid), 0);
    } catch {
      process.exit(0);
    }
    const now = remote(ref);
    if (now === undefined) continue;
    if (!now.subject.endsWith(` ${run}`)) process.exit(0);
    const next = git("commit-tree", `${now.seen}^{tree}`, "-p", now.seen, "-m", now.subject);
    if (next.ok) git("push", "-q", `--force-with-lease=${ref}:${now.sha}`, "origin", `${next.out}:${ref}`);
  }
}
/** Where this lander waits its turn, while it waits (refs/land/queue/<ms since epoch>-<login>). Declared
 * here, above the stale-copy check, because stop() releases it: a stale copy must stop with its advice,
 * not with a ReferenceError from reading it before its declaration (design-head, 2026-12-16). */
let queued: string | undefined;

function must(...args: string[]): string {
  const r = git(...args);
  if (!r.ok) stop(`git ${args[0] ?? ""} failed:\n${r.out}`);
  return r.out;
}

function stop(why: string): never {
  release();
  console.error(`land: not landed. ${why}`);
  process.exit(1);
}

// The checks change as main needs them, and a stale copy lands what the current one would stop. So this
// copy must match project/platform's, where it's kept (git can tell from the file alone, from any clone).
{
  const self = new URL(import.meta.url).pathname;
  const program = git("-C", dirname(self), "rev-parse", "--show-toplevel");
  const fetched = program.ok && git("-C", program.out, "fetch", "-q", "origin", "project/platform").ok;
  const kept = fetched ? git("-C", program.out, "rev-parse", "FETCH_HEAD:projects/platform/tools/land.ts") : undefined;
  const mine = git("hash-object", self);
  if (kept === undefined || !kept.ok || !mine.ok) {
    console.error("land: couldn't compare this land.ts with project/platform's; carrying on.");
  } else if (kept.out !== mine.out) {
    stop(
      "this land.ts isn't project/platform's current one. Run the current one:\n" +
        `  git -C ${program.out} show origin/project/platform:projects/platform/tools/land.ts > ${join(tmpdir(), "land.ts")}\n` +
        `  node ${join(tmpdir(), "land.ts")} ${process.argv.slice(2).join(" ")}`,
    );
  }
}

/**
 * A waiter whose place hasn't been renewed this long has gone (killed, out of budget): skipped and cleared.
 * Places renew each minute; 3 minutes was tight against githost.ai's push times, and a slow renewal lost a
 * live waiter its place (plat-d1, 2026-12-17).
 */
const QUEUE_STALE_S = 10 * 60;

/** Let the lock go, if this run holds it; never fails, since a lock taken as abandoned is someone else's now. */
function release(): void {
  if (queued !== undefined) git("push", "-q", "origin", "--delete", queued);
  queued = undefined;
  heart?.kill();
  heart = undefined;
  if (!held) return;
  held = false;
  // The heartbeat moved it on since it was taken: delete what's there while it's still this run's. A delete
  // githost refused in passing (a 500) would leave the lock for 30 minutes, holding up every landing behind
  // it (plat-record's, 2026-12-17 04:29): so look again, up to three times, until it isn't this run's.
  for (let i = 0; i < 3; i++) {
    const now = remote(LOCK);
    if (now === undefined || !now.subject.endsWith(` ${RUN}`)) break;
    git("push", "-q", `--force-with-lease=${LOCK}:${now.sha}`, "origin", "--delete", LOCK);
  }
  // The refs remote() fetched into, this run's and its heartbeat's: local, and done with.
  const seen = git("for-each-ref", "--format=delete %(refname)", "refs/land-seen/");
  if (seen.ok && seen.out !== "") spawnSync("git", ["update-ref", "--stdin"], { input: seen.out + "\n" });
}

/** The queue's live places, oldest first, clearing those whose waiter has gone. */
function queue(): string[] {
  const listed = git("ls-remote", "origin", "refs/land/queue/*");
  if (!listed.ok || listed.out === "") return [];
  const places = listed.out.split("\n").map((l) => l.split(/\s+/)[1] ?? "").filter((r) => r !== "").sort();
  git("fetch", "-q", "origin", ...places.map((r) => `+${r}:${r}`));
  return places.filter((r) => {
    const at = Number(git("log", "-1", "--format=%ct", r).out);
    if (r === queued || !Number.isFinite(at) || Date.now() / 1000 - at <= QUEUE_STALE_S) return true;
    git("push", "-q", "origin", "--delete", r);
    return false;
  });
}

/**
 * Wait for the lock and take it, in turn. Each waiter holds a place in refs/land/queue/, named by when
 * it arrived and renewed while it waits, and tries the lock only when its place is first. Before
 * (2026-12-16), whoever polled at the right moment won, and a waiter could starve for an hour while
 * main was busy (design-head). Each try makes a commit of its own, so two landers never push the same value.
 */
function acquire(): void {
  const who = must("config", "user.name");
  queued = `refs/land/queue/${String(Date.now()).padStart(15, "0")}-${who.replace(/[^A-Za-z0-9._-]/g, "-")}`;
  let waited = "";
  let renewed = 0;
  for (;;) {
    // Renew this place each minute: its commit's time is how the others know this waiter is still here.
    // A renewal that fails (githost.ai resetting a connection mid-receive, plat-git 2026-12-16; a slow
    // push, plat-d1 2026-12-17) is tried again on the next pass, never the end of the run: a forced push
    // makes the place again under its own name, so a waiter that lost it to a slow renewal keeps its turn.
    if (Date.now() - renewed > 60_000) {
      const place = must("commit-tree", "HEAD^{tree}", "-p", "HEAD", "-m", `land queue: ${who}`);
      const pushed = git("push", "-q", "--force", "origin", `${place}:${queued}`);
      if (pushed.ok) renewed = Date.now();
      else console.log(`land: renewing the queue place failed; trying again shortly:\n${pushed.out}`);
    }
    const ahead = queue().filter((r) => r < (queued ?? ""));
    if (ahead.length === 0) {
      const mine = must("commit-tree", "HEAD^{tree}", "-p", "HEAD", "-m", `land lock: ${who} ${RUN}`);
      if (git("push", "-q", `--force-with-lease=${LOCK}:`, "origin", `${mine}:${LOCK}`).ok) {
        held = true;
        heart = spawn(process.execPath, [new URL(import.meta.url).pathname, "--hold", LOCK, RUN, String(process.pid)], {
          stdio: "ignore",
        });
        git("push", "-q", "origin", "--delete", queued);
        queued = undefined;
        return;
      }
      const theirs = remote(LOCK);
      if (theirs === undefined) continue;
      {
        const at = theirs.at;
        const by = theirs.subject.replace(/^land lock: /, "").replace(/ [0-9a-f]{8}$/, "");
        if (Number.isFinite(at) && Date.now() / 1000 - at > STALE_S) {
          console.log(`land: ${by}'s lock went ${String(STALE_S / 60)} minutes unrenewed; taking it as abandoned.`);
          git("push", "-q", `--force-with-lease=${LOCK}:${theirs.sha}`, "origin", "--delete", LOCK);
          continue;
        }
        const now = `land: next in line; waiting for ${by} to finish.`;
        if (now !== waited) console.log(now);
        waited = now;
      }
    } else {
      const now = `land: ${String(ahead.length)} ahead in line.`;
      if (now !== waited) console.log(now);
      waited = now;
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15_000);
  }
}
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () => {
    release();
    process.exit(130);
  });

const TRAILER = "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>";

/** Run one check with its output in a log; say how it went. */
function check(name: string, cmd: string, args: readonly string[], env: Readonly<Record<string, string>> = {}): boolean {
  const log = join(LOGS, `${name}.log`);
  const fd = openSync(log, "w");
  const r = spawnSync(cmd, args, { stdio: ["ignore", fd, fd], env: { ...process.env, ...env } });
  closeSync(fd);
  console.log(`${r.status === 0 ? "ok  " : "FAIL"} ${name}${r.status === 0 ? "" : `  ${log}`}`);
  return r.status === 0;
}

const CONFLICT = /<<<<<<< [^\n]*\n([\s\S]*?)=======\n([\s\S]*?)>>>>>>> [^\n]*\n/g;

/** A line with each `file.ext:line` pointer's number blanked, so two lines that differ only there match. */
const unpointed = (line: string): string => line.replace(/(\.[A-Za-z]+):\d+\b/g, "$1:#");

/** One side of a conflict against the other: the same lines, where any that differ do so only in a pointer's line. */
const pointersOnly = (ours: string, theirs: string): boolean => {
  const a = ours.split("\n");
  const b = theirs.split("\n");
  return a.length === b.length && a.every((l, i) => l === b[i] || unpointed(l) === unpointed(b[i] ?? ""));
};

/** Merge main in, settling the parity record's moved lines and pointers; stops on any other conflict. */
function mergeMain(): void {
  must("fetch", "-q", "origin", "main");
  if (git("merge-base", "--is-ancestor", "origin/main", "HEAD").ok) return;
  if (git("merge", "-q", "--no-edit", "-m", `Merge main\n\n${TRAILER}`, "origin/main").ok) return;
  const files = must("diff", "--name-only", "--diff-filter=U").split("\n").filter((f) => f !== "");
  const moved = files.length > 0 && files.every((f) => {
    if (!f.startsWith("tests/parity/")) return false;
    for (const [, ours = "", theirs = ""] of readFileSync(f, "utf8").matchAll(CONFLICT))
      if (
        (ours + theirs).split("\n").some((l) => !/^\s*((system|anchor):|$)/.test(l)) &&
        !pointersOnly(ours, theirs)
      )
        return false;
    return true;
  });
  if (!moved) {
    const list = files.join("\n  ");
    must("merge", "--abort");
    stop(`Main conflicts with your change; merge origin/main yourself, then run this again:\n  ${list}`);
  }
  for (const f of files)
    writeFileSync(f, readFileSync(f, "utf8").replace(CONFLICT, (_all: string, _ours: string, theirs: string) => theirs));
  must("add", "tests/parity");
  must("commit", "-q", "--no-edit");
}

/** Point the parity record at where the code is now, and commit it when that changed anything. */
function repoint(): boolean {
  if (!check("parity-repoint", "node", ["scripts/parity-repoint.ts"])) return false;
  const rows = must("ls-files", "tests/parity/*.ts").split("\n");
  if (!check("parity-format", "pnpm", ["-s", "exec", "oxfmt", ...rows])) return false;
  if (!git("diff", "--quiet", "--", "tests/parity").ok) {
    must("add", "tests/parity");
    must("commit", "-q", "-m", `parity: repoint\n\n${TRAILER}`);
  }
  return check("parity-record", "node", ["--test", "apps/web/test/gaps.test.ts"]);
}

const rootTypes = (): boolean => check("types-root", "pnpm", ["-s", "exec", "tsc", "--noEmit", "-p", "."]);

process.chdir(must("rev-parse", "--show-toplevel"));
if (!must("remote", "get-url", "origin").endsWith("/githost.git")) stop("Run it inside your githost clone.");
if (must("status", "--porcelain") !== "") stop("The tree isn't clean: commit or drop what's there.");
mkdirSync(LOGS, { recursive: true });
for (const e of readdirSync(LAND_LOGS, { withFileTypes: true })) {
  const at = join(LAND_LOGS, e.name);
  // The old shared layout's logs, and another run's logs a day old.
  if (e.isFile() || (e.isDirectory() && e.name !== RUN && Date.now() - statSync(at).mtimeMs > LOGS_KEPT_MS))
    rmSync(at, { recursive: true, force: true });
}

mergeMain();
// Not the root, whose own `test` is every package's.
const reach = ["--filter", "...[origin/main]", "--filter", "!githost"];
const changed = must("diff", "--name-only", "--diff-filter=d", "origin/main...HEAD").split("\n")
  .filter((f) => /\.tsx?$/.test(f) && !f.startsWith("tests/parity/"));
// web's .astro pages are typechecked by apps/astro-check, which reads them without depending on web, so
// `reach` never includes it: run it whenever web is reached.
const reached = spawnSync("pnpm", ["-s", ...reach, "ls", "--depth", "-1", "--parseable"], { encoding: "utf8" });
const pages = reached.status !== 0 || reached.stdout.split("\n").some((d) => d.endsWith("/apps/web"));
// A Domain's alarm budget is checked by one quick test: a message type costing more than its budget is
// never run, and nothing else catches that before production (main carried 21 against 17, 2026-12-16).
// export.test.ts beside it: a table that's neither exported nor left out makes every export answer 500,
// and a fixture's missing table fails a hundred tests (main carried the mirror's, 2026-12-16).
const repo = reached.status !== 0 || reached.stdout.split("\n").some((d) => d.endsWith("/apps/repo"));
// packages/rest's own suite seeds a real SQLite with the directory's real migrations, so it catches the
// schema mismatch the api's fakes hide: forks-mine-1 selected a column the directory's repos never had,
// and every forks list would have answered 500 (2026-12-17). A few seconds; run whenever rest is
// reached (the directory's migrations reach it, being its dependency) or apps/api is.
const rest = reached.status !== 0 ||
  reached.stdout.split("\n").some((d) => d.endsWith("/packages/rest") || d.endsWith("/apps/api"));
// apps/engine's node tests drive the native engine binary in target/debug, whatever is there: a stale one
// proves nothing (sys-battery found "runs a scan and a repack" red against one, 2026-12-17). So when the
// engine's Worker or its crate is reached, build the binary first (nothing to do when current, ~1 min
// cold), then run them (~30 s).
const engine = reached.status !== 0 ||
  reached.stdout.split("\n").some((d) => d.endsWith("/apps/engine")) ||
  must("diff", "--name-only", "origin/main...HEAD").split("\n").some((f) => f.startsWith("crates/engine/"));
// What cargo builds, or the tests beside it read: the engine, the runner, githostd.
const rust = (): boolean =>
  must("diff", "--name-only", "origin/main...HEAD").split("\n").some((f) => f.startsWith("crates/") || f.startsWith("Cargo."));
/** What main has to pass for everyone to keep landing: lint, every type check the change reaches, and Rust's compile. */
const fast = (): boolean[] => [
  // Astro's generated types, which lint and the pages' check read; nothing to do when they're current.
  check("astro-types", "node", ["scripts/astro-types.ts"]),
  check("lint", "pnpm", ["-s", "exec", "oxlint"]),
  rootTypes(),
  check("types", "pnpm", ["-s", ...reach, "--if-present", "typecheck"]),
  !pages || check("types-pages", "pnpm", ["-s", "--filter", "./apps/astro-check", "typecheck"]),
  // vitest reads apps/repo/build/commit.wasm, which a fresh worktree lacks, and which is stale after a
  // crates/commit change (44 repo tests failed on a stale one, prod-budget 2026-12-17): stage the wasm
  // these sources build, every time. A copy from the bin cache when it holds them (~0 s), else cargo
  // (~30 s from cold, nothing to do when built); never all of build.ts.
  !repo ||
    check("repo-wasm", "node", [
      "--input-type=module-typescript", "-e", 'import { buildWasm } from "./scripts/build.ts"; await buildWasm();',
    ]),
  !repo ||
    check("repo-budgets-export", "pnpm", [
      "-s", "--filter", "./apps/repo", "exec", "vitest", "run", "test/alarms.test.ts", "test/export.test.ts",
    ]),
  !rest || check("rest", "pnpm", ["-s", "--filter", "./packages/rest", "test"]),
  !engine || check("engine-build", "cargo", ["build", "-p", "githost-engine", "--offline"]),
  !engine || check("engine", "pnpm", ["-s", "--filter", "./apps/engine", "test"]),
  // Clippy compiles as `cargo check` does, tests included (a merge that never compiled its tests broke
  // main's engine once), and holds the workspace to the warnings-free state it reached on 2026-12-15.
  !rust() || check("rust-check", "cargo", ["clippy", "--workspace", "--all-targets", "--offline", "--", "-D", "warnings"]),
];
const quick = [
  check("install", "pnpm", ["-s", "install", "--frozen-lockfile"]),
  // gate:quick's preflight scans (node_modules, machine paths, TypeScript only), run by the gate's own
  // script so CI and landing can't drift apart: main went red on them unseen (2026-12-17). Seconds.
  check("preflight", "node", ["scripts/gate.ts", "--preflight"]),
  repoint(),
  changed.length === 0 || check("format", "pnpm", ["-s", "exec", "oxfmt", "--check", ...changed]),
  ...fast(),
];
if (quick.includes(false)) stop("A check failed, so the tests weren't run; its log is named above.");
// CI's gate runs `pnpm -r test` with apps/web's in-browser checks only when pages changed (scripts/gate.ts's
// unit suite, PAGE_PATHS); main went red on apps/web's unit tests that no landing had run (platform-lead,
// 2026-12-17). The same here for every package the change reaches, so what CI would fail can't land.
const pagesTouched = must("diff", "--name-only", "origin/main...HEAD").split("\n")
  .some((f) => ["apps/web/", "tests/web/", "tests/ui/"].some((p) => f.startsWith(p)));
const unit = check("unit", "pnpm", ["-s", ...reach, "--if-present", "--no-bail", "test"], {
  UI_TEST_BROWSER: pagesTouched ? "1" : "0",
});
if (!unit) stop("A package's tests failed; the log is named above.");
const slow = !all ? [] : [
  !rust() || check("rust", "cargo", ["test", "--workspace", "--offline"]),
  check("config", "pnpm", ["-s", "check:workers"]),
];
if (slow.includes(false)) stop("A check failed; its log is named above.");

if (!dryRun) acquire();
for (let i = 0; i < TRIES; i++) {
  must("fetch", "-q", "origin", "main");
  if (!git("merge-base", "--is-ancestor", "origin/main", "HEAD").ok) {
    mergeMain();
    if (!repoint() || fast().includes(false)) stop("Main moved while this was checked, and the two fail together.");
    continue;
  }
  const sha = must("rev-parse", "HEAD");
  if (dryRun) {
    console.log(`could land ${sha}`);
    process.exit(0);
  }
  const before = must("rev-parse", "origin/main");
  const pushed = git("push", "-q", "origin", "HEAD:main");
  if (pushed.ok) {
    release();
    console.log(`landed ${sha}`);
    rmSync(LOGS, { recursive: true, force: true });
    process.exit(0);
  }
  // Only a race is worth another try. A refusal while main stood still (a hook such as .githost/register.ts,
  // a grant, a rule) says why in git's words, and trying again can't change it (hooks-flows, 2026-12-16).
  must("fetch", "-q", "origin", "main");
  const moved = git("log", "--format=  %h %an %s", `${before}..origin/main`).out;
  // A connection githost.ai dropped mid-push (an engine object reset by a deploy, runner-reliable 2026-12-16)
  // is the one refusal worth another try while main stands still.
  const dropped = /unpack failed: io:|connection reset|pack was cut short|early EOF|HTTP 50[234]/i.test(pushed.out);
  if (moved === "" && !dropped) stop(`githost.ai refused the push:\n${pushed.out}`);
  if (moved === "") {
    console.log(`githost.ai dropped the push (try ${String(i + 1)} of ${String(TRIES)}); trying again:\n${pushed.out}`);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20_000);
    continue;
  }
  console.log(`main moved meanwhile, though this held the lock (try ${String(i + 1)} of ${String(TRIES)}):\n${moved}`);
}
stop(`Main kept moving through ${String(TRIES)} tries, though this held the lock; who moved it is printed above.`);
