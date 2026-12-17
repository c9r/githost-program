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
// - Checked: the types of every package the change touches, and of the packages that depend on them
//   (pnpm's `...[origin/main]`), web's .astro pages included; the root's types; the parity record; the
//   changed files' format; when crates/ changed, `cargo clippy --workspace --all-targets -D warnings`; and the whole
//   repository's lint (oxlint's type-aware rules can fail a file the change didn't touch; ~30 s); when apps/repo is
//   reached, its alarm budgets and its export's table classification (test/alarms.test.ts and
//   test/export.test.ts, one vitest run, ~10 s).
// - Not checked here: tests. Run the ones your change reaches before you land; you know which they are.
//   With --all, every suite the change reaches runs too, with the Workers' config and, when crates/
//   changed, the Rust workspace. platform-lead runs that on main's tip for everyone, one at a time, and
//   takes what fails to whoever landed it: the machine can't carry a full run for every landing.
// - Landings take turns. Once the checks pass, this waits for githost.ai's landing lock (the ref
//   refs/land/lock, created only where it doesn't exist), so main holds still while it lands. Waiters take turns
//   in the order they came (refs/land/queue/), each renewing its place while it waits. Then main
//   is merged in again, the parity record, the lint and every type check run again when that brought
//   anything (two changes that pass alone can fail together, and a broken main stops everyone's
//   landing), it's pushed without force, and the lock is let go. A lock older than 30 minutes is
//   taken as abandoned. Tests aren't rerun: the suites on main's tip catch what only they can.
//
// Logs: $TMPDIR/land/. Exit 0 only when it's on main (or, with --dry-run, when it could be).
// platform-lead, 2026-12-15. Why it's here: githost's scripts/gate.ts still checks the old gateway.
import { spawnSync } from "node:child_process";
import { mkdirSync, openSync, closeSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const LOGS = join(tmpdir(), "land");
const TRIES = 5;
const unknown = process.argv.slice(2).filter((a) => a !== "--dry-run" && a !== "--all");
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
const STALE_S = 30 * 60;
let held: string | undefined;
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

/** A waiter whose place hasn't been renewed this long has gone (killed, out of budget): skipped and cleared. */
const QUEUE_STALE_S = 3 * 60;

/** Let the lock go, if this run holds it; never fails, since a lock taken as abandoned is someone else's now. */
function release(): void {
  if (queued !== undefined) git("push", "-q", "origin", "--delete", queued);
  queued = undefined;
  if (held === undefined) return;
  // A delete githost refused in passing (a 500) would leave the lock for 30 minutes, holding up every
  // landing behind it (plat-record's, 2026-12-17 04:29): try again until the lock isn't this run's.
  for (let i = 0; i < 3; i++) {
    git("push", "-q", `--force-with-lease=${LOCK}:${held}`, "origin", "--delete", LOCK);
    const now = git("ls-remote", "origin", LOCK);
    if (now.ok && !now.out.startsWith(held)) break;
  }
  held = undefined;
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
    // A renewal that fails (githost.ai resetting a connection mid-receive, plat-git 2026-12-16) is tried
    // again on the next pass rather than ending the run: the place stays live for QUEUE_STALE_S.
    if (Date.now() - renewed > 60_000) {
      const place = must("commit-tree", "HEAD^{tree}", "-p", "HEAD", "-m", `land queue: ${who}`);
      const pushed = git("push", "-q", "--force", "origin", `${place}:${queued}`);
      if (pushed.ok) renewed = Date.now();
      else if (renewed === 0 || Date.now() - renewed > (QUEUE_STALE_S - 60) * 1000)
        stop(`couldn't hold a place in the queue:\n${pushed.out}`);
      else console.log(`land: renewing the queue place failed; trying again shortly:\n${pushed.out}`);
    }
    const ahead = queue().filter((r) => r < (queued ?? ""));
    if (ahead.length === 0) {
      const mine = must("commit-tree", "HEAD^{tree}", "-p", "HEAD", "-m", `land lock: ${who}`);
      if (git("push", "-q", `--force-with-lease=${LOCK}:`, "origin", `${mine}:${LOCK}`).ok) {
        held = mine;
        git("push", "-q", "origin", "--delete", queued);
        queued = undefined;
        return;
      }
      const line = git("ls-remote", "origin", LOCK);
      const theirs = line.ok ? (line.out.split(/\s/)[0] ?? "") : "";
      if (theirs === "") continue;
      if (git("fetch", "-q", "origin", LOCK).ok) {
        const at = Number(git("log", "-1", "--format=%ct", "FETCH_HEAD").out);
        const by = git("log", "-1", "--format=%s", "FETCH_HEAD").out.replace(/^land lock: /, "");
        if (Number.isFinite(at) && Date.now() / 1000 - at > STALE_S) {
          console.log(`land: ${by}'s lock is over ${String(STALE_S / 60)} minutes old; taking it as abandoned.`);
          git("push", "-q", `--force-with-lease=${LOCK}:${theirs}`, "origin", "--delete", LOCK);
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
function check(name: string, cmd: string, args: readonly string[]): boolean {
  const log = join(LOGS, `${name}.log`);
  const fd = openSync(log, "w");
  const r = spawnSync(cmd, args, { stdio: ["ignore", fd, fd] });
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

mergeMain();
// Not the root, whose own `test` is every package's.
const reach = ["--filter", "...[origin/main]", "--filter", "!githost"];
// The old gateway's suite says nothing about the system.
const tested = [...reach, "--filter", "!@githost/gateway"];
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
  !repo ||
    check("repo-budgets-export", "pnpm", [
      "-s", "--filter", "./apps/repo", "exec", "vitest", "run", "test/alarms.test.ts", "test/export.test.ts",
    ]),
  // Clippy compiles as `cargo check` does, tests included (a merge that never compiled its tests broke
  // main's engine once), and holds the workspace to the warnings-free state it reached on 2026-12-15.
  !rust() || check("rust-check", "cargo", ["clippy", "--workspace", "--all-targets", "--offline", "--", "-D", "warnings"]),
];
const quick = [
  check("install", "pnpm", ["-s", "install", "--frozen-lockfile"]),
  repoint(),
  changed.length === 0 || check("format", "pnpm", ["-s", "exec", "oxfmt", "--check", ...changed]),
  ...fast(),
];
if (quick.includes(false)) stop("A check failed, so the tests weren't run; its log is named above.");
const slow = !all ? [] : [
  !rust() || check("rust", "cargo", ["test", "--workspace", "--offline"]),
  check("tests", "pnpm", [...tested, "--if-present", "--no-bail", "test"]),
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
