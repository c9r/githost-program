#!/usr/bin/env node
// Land the branch you're on onto githost's main: merge main in, check what the change reaches, push.
//
//   node <program clone>/projects/platform/tools/land.ts [--tests "<command>"]... [--all] [--dry-run]     (inside your githost clone)
//
// - For a small change, --tests: it lands on preflight, the parity record, format and lint of the files it touches,
//   types of the packages it touches, and the test commands you name (repeat it, or `--tests none` for a change no
//   test bears on, such as CSS or words). Everything below that's wider is skipped, and main's full run catches what
//   that misses. Three things still run when the change touches them, since a miss there reaches stored data or stops
//   everyone's build: a migration runs rest's suite on the real schema, apps/repo its alarm budgets and export
//   (~10 s), and crates/ clippy. Without --tests, everything below runs.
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
//   would fail can't land. When pages changed (apps/web, tests/web, tests/ui), the web suite too, served here
//   (~7 min). With --all, the Workers' config too and, when crates/ changed, the Rust
//   workspace's tests. api's serve suite isn't run here: platform-lead runs it on main's tip.
// - Landings take turns, and land in batches. Once the checks pass, this waits in line (refs/landing/queue/,
//   in the order waiters came, each place renewed while it waits and pointing at the commit its run
//   checked) for githost.ai's landing lock (refs/landing/lock, created only where it doesn't exist). The holder
//   merges main in again and runs the parity record, the lint and every type check again when that brought
//   anything; then it takes the waiters behind it too, at most 8, merging each onto its own change in turn
//   (one that conflicts is left to its own turn), checks the result once, and pushes it as one move of main
//   that deletes their places in the same atomic push. A batch that fails is halved, the first half kept,
//   until it passes. A waiter whose place goes with a batch sees its commit on main and says it landed; one
//   left behind keeps its place and its turn. While it holds the lock a heartbeat (this file again, as
//   `--hold`) renames its beat (refs/landing/beat/) each minute, so a lock whose beat is 5 minutes old is a
//   dead holder's and is taken as abandoned. The lock and beats point at main's tip and their names carry the
//   rest, so they make no object; a place's first push brings its change's objects, which main will hold.
//   Tests aren't rerun under the lock: each change's own ran before it queued, and the suites on main's tip
//   catch what only they can. (refs/land/ was an earlier land.ts's, which made a commit per renewal; its
//   runs finish there, racing this one's only for main's fast-forward.)
// - Once main holds it, the branch is deleted on githost: a branch is one change. One whose tip there isn't in
//   what landed is kept, and said.
//
// Logs: $TMPDIR/land/. Exit 0 only when it's on main (or, with --dry-run, when it could be).
// platform-lead, 2026-12-15. Why it's here: githost's scripts/gate.ts still checks the old gateway.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, writeSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { dirname, join } from "node:path";

/**
 * `--run <ceiling s> <lander pid> <cmd> <args…>`: one check, supervised. The command runs in a process group of its
 * own, and the whole group is ended (SIGTERM, then SIGKILL 20 s on) when its ceiling passes, or when the lander is
 * gone. A check could hang with no word: runner-cloud's run sat 45 minutes after `rest` on an orphaned vitest and
 * never joined the queue (platform-lead, 2026-12-17). A ceiling passed exits 124, which check() reports as hung; a
 * lander killed mid-check leaves nothing running behind it.
 */
if (process.argv[2] === "--run") {
  const [, , , ceiling = "", lander = "", cmd = "", ...rest] = process.argv;
  const child = spawn(cmd, rest, { stdio: "inherit", detached: true });
  let ended: number | undefined;
  const end = (code: number): void => {
    if (ended !== undefined || child.pid === undefined) return;
    ended = code;
    const group = -child.pid;
    try {
      process.kill(group, "SIGTERM");
    } catch {
      // already gone
    }
    setTimeout(() => {
      try {
        process.kill(group, "SIGKILL");
      } catch {
        // gone
      }
      process.exit(code);
    }, 20_000).unref();
  };
  const deadline = Date.now() + Number(ceiling) * 1000;
  const watch = setInterval(() => {
    if (Date.now() > deadline) {
      console.log(`\nland: this check passed its ceiling of ${ceiling} s; ending it and everything it started.`);
      end(124);
      return;
    }
    // The lander, and the stale copy that handed it the run (LAND_PARENT), if any: a check nobody waits on ends.
    for (const pid of [lander, process.env.LAND_PARENT ?? ""].filter((p) => p !== ""))
      try {
        process.kill(Number(pid), 0);
      } catch {
        end(130);
      }
  }, 2000);
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => end(130));
  const code = await new Promise<number>((done) => {
    child.on("exit", (c, sig) => done(c ?? (sig === null ? 1 : 128)));
    child.on("error", () => done(127));
  });
  clearInterval(watch);
  // What it started and left behind (a test runner's workers) goes with it.
  try {
    if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
  } catch {
    // none left
  }
  process.exit(ended ?? code);
}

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
/**
 * `--first "<why>"`: this landing takes its place ahead of every waiter, for a landing that can't wait its turn
 * (secrets, at platform-lead's or lead's word: landing.md). Chosen at the start, by the lander itself: renaming
 * another waiter's live place would break its renewals. It changes the place, nothing else: the same checks, and
 * the same batch.
 */
const firstAt = hold ? -1 : process.argv.indexOf("--first");
// A stale copy hands its run to the current one with argv, and with LAND_FIRST as well: plat-codespaces' --first was
// lost in that hand-off once (2026-12-17, cause not found), and its landing waited 16th in line.
const firstWhy =
  firstAt >= 0
    ? (process.argv[firstAt + 1] ?? "").trim()
    : !hold && process.env.LAND_PROGRAM !== undefined && (process.env.LAND_FIRST ?? "") !== ""
      ? (process.env.LAND_FIRST ?? "").trim()
      : undefined;
/** `--tests "<command>"`, each one: the tests its author chose, run instead of the packages' whole suites. */
const testsAt = hold ? [] : process.argv.flatMap((a, i) => (a === "--tests" ? [i] : []));
const chosen = testsAt.map((i) => (process.argv[i + 1] ?? "").trim());
/** Whether this landing checks what the change touches, and no more. */
const small = chosen.length > 0;
const noTests = chosen.some((c) => c === "" || c.startsWith("--"));
const unknown = hold
  ? []
  : process.argv.slice(2).filter((a, i) => a !== "--dry-run" && a !== "--all" && i + 2 !== firstAt && i + 2 !== firstAt + 1 && !testsAt.some((t) => i + 2 === t || i + 2 === t + 1));
if (unknown.length > 0 || noTests || firstWhy === "" || firstWhy?.startsWith("--") === true) {
  // Landing is no answer to a mistyped flag, or to --help.
  console.error(
    `land: ${noTests ? '--tests needs a command, or "none"' : firstWhy === "" || firstWhy?.startsWith("--") === true ? "--first needs a reason" : `no such option: ${unknown.join(" ")}`}\n` +
      `usage, inside your githost clone: land.ts [--tests "<command>"]... [--all] [--dry-run] [--first "<why>"]`,
  );
  process.exit(2);
}
// Said at once, by every copy that runs, so a lost --first shows in the first lines and not 16 places later.
if (firstWhy !== undefined && !hold && process.argv[2] !== "--run") console.log(`land: --first: ${firstWhy}`);
const dryRun = process.argv.includes("--dry-run");
const all = process.argv.includes("--all");

function git(...args: string[]): { ok: boolean; out: string } {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
  return { ok: r.status === 0, out: (r.stdout + r.stderr).trim() };
}

/**
 * Coordination makes no objects in githost/githost (platform-lead, 2026-12-17: a commit per renewal and
 * heartbeat was most of r23's pack growth). Every ref below points at an object githost.ai already has,
 * main's tip, and what a ref has to say (who, since when, renewed when) is in its name. A renewal is one
 * atomic push that creates the new name and deletes the old one with a lease, so it moves nothing else.
 */

/**
 * The landing lock: it exists while someone lands, and is created only where it doesn't exist (a lease on
 * "absent"), so two landers can never both take it. Its holder and liveness are its beat, made in the same
 * atomic push.
 */
const LOCK = "refs/landing/lock";
/**
 * The lock holder's beat: `refs/landing/beat/<run>.<login>.<unix seconds>`, renamed each minute by the holder's
 * heartbeat. Exactness rests on it: the heartbeat's rename and a taker's removal of an abandoned lock both
 * delete the old beat with a lease, each in an atomic push, so exactly one of them can win.
 */
const BEATS = "refs/landing/beat/";
/**
 * The earlier land.ts's lock and beats (refs/land/). Stale copies of it still run, and don't know refs/landing/:
 * plat-fetch's day-old copy landed six times past this one's lock (platform-lead, 2026-12-17). So the holder here
 * holds that lock too, as those copies read it: a fresh commit on refs/land/lock (the first copies' age test) and
 * a beat under refs/land/beat/ (the later ones'), both renewed each minute and dropped on release. A stale copy
 * then waits its turn like anyone, until it's replaced.
 */
const OLD_LOCK = "refs/land/lock";
const OLD_BEATS = "refs/land/beat/";
/** A commit made now on `base`, for refs/land/lock: the first copies read a lock's age from its commit time. */
const oldLockCommit = (base: string, who: string): string =>
  must("commit-tree", `${base}^{tree}`, "-p", base, "-m", `land lock: ${who}`);
/**
 * A lock its heartbeat hasn't renewed this long is a dead holder's. It was 30 minutes with no heartbeat,
 * and a holder killed mid-check held the queue for 25 (platform-lead, 2026-12-17); renewed each minute,
 * five misses are a holder gone, not a slow push.
 */
const STALE_S = 5 * 60;
/** Whether this run holds the lock; its heartbeat, while it does. */
let held = false;
/**
 * What one holder may spend under the lock: its own change's re-check if main moved, and one batch, then one
 * half of it. Past this it pushes its own change alone, already checked; a check that would run past it is ended,
 * and the run stops and gives up the lock (to run again is to go to the back). A holder once spent over an hour
 * halving a batch while 20 waited behind it, with a deadline at stake (plat-record, 2026-12-17).
 */
const HOLD_S = 30 * 60;
/** No batch is tried once this much of the hold has gone. */
const BATCH_S = 20 * 60;
/** Whether a batch's checks are running: they're held to BATCH_S, and running out fails the batch, not the run. */
let batching = false;
let heldSince = 0;
let heart: ChildProcess | undefined;

/** Refs under `prefix` on githost.ai, with what they point at; undefined when it can't be asked. */
function listed(prefix: string): { ref: string; sha: string }[] | undefined {
  const r = git("ls-remote", "origin", `${prefix}*`);
  if (!r.ok) return undefined;
  return r.out
    .split("\n")
    .filter((l) => l !== "")
    .map((l) => {
      const [sha = "", ref = ""] = l.split(/\s+/);
      return { ref, sha };
    });
}

/**
 * What the lock and its beat point at: main's tip on githost.ai, an object it has, so a push brings none. Fetched
 * first, since git pushes only what this clone has: main moves while a lander waits, and a tip read with
 * ls-remote alone made every take fail (plat-d1's simulation, 2026-12-17).
 */
function anchor(): string {
  const r = git("fetch", "-q", "origin", "main");
  const sha = r.ok ? git("rev-parse", "FETCH_HEAD").out : "";
  if (!/^[0-9a-f]{40}$/.test(sha)) stop(`couldn't fetch main's tip from githost.ai:\n${r.out}`);
  return sha;
}

/**
 * Wait without blocking the event loop, so a SIGINT or SIGTERM meanwhile reaches its handler and releases this
 * run's queue place and lock. A synchronous wait (Atomics.wait) held signals off until the process was killed,
 * leaving its queue place for others to clear by hand (plat-d1, 2026-12-17).
 */
const pause = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const nowS = (): number => Math.floor(Date.now() / 1000);
/** The seconds at the end of a coordination ref's name (`….<unix seconds>`); NaN when there are none. */
const stamp = (ref: string): number => Number(/\.(\d+)$/.exec(ref)?.[1] ?? NaN);

/** This run's beat on githost.ai, if the lock is still this run's. */
function beatOf(run: string): { ref: string; sha: string } | undefined {
  return listed(BEATS)?.find((b) => b.ref.startsWith(`${BEATS}${run}.`));
}

/**
 * Rename `from` (at `sha`) to `to`, pointing at `sha`, in one atomic push: `to` must not exist and `from`
 * must still be at `sha`, else nothing changes. Whether it did.
 */
function rename(from: string, sha: string, to: string): boolean {
  return git(
    "push", "-q", "--atomic", `--force-with-lease=${from}:${sha}`, `--force-with-lease=${to}:`,
    "origin", `${sha}:${to}`, `:${from}`,
  ).ok;
}

/**
 * Take the lock if nobody holds it, then make this run's beat. Taking is a create where the lock doesn't
 * exist, and git reports a push of a value already there as up to date and succeeds, so it counts as taken
 * only where githost.ai made the ref new (porcelain's `*`). The beat follows in a push of its own: an atomic
 * one would leave a stray beat when the lock wasn't taken. One that can't be made lets the lock go again,
 * since a beatless lock ages toward being taken as abandoned.
 */
/** Why this run's last take() failed, for a waiter that's first and still can't take the lock to say. */
let takeWhy = "";
function take(who: string): boolean {
  const sha = anchor();
  const pushed = git("push", "--porcelain", `--force-with-lease=${LOCK}:`, "origin", `${sha}:${LOCK}`);
  if (!pushed.ok || !pushed.out.split("\n").some((l) => l.startsWith("*\t") && l.includes(`:${LOCK}\t`))) {
    takeWhy = `couldn't create ${LOCK}: ${pushed.out.split("\n").slice(-3).join(" ").trim()}`;
    return false;
  }
  for (let i = 0; i < 3; i++) {
    const beat = `${BEATS}${RUN}.${who}.${String(nowS())}`;
    if (!git("push", "-q", `--force-with-lease=${beat}:`, "origin", `${sha}:${beat}`).ok) continue;
    // The earlier land.ts's lock as well. Where it's there, the caller has already judged it a dead holder's
    // (oldHeld), so it's replaced with a lease on what's there: a stale copy's lock, never renewed, once refused
    // every take and held the queue 75 minutes, silently (platform-lead, 2026-12-17). An old copy that took or
    // renewed it meanwhile moves it, the lease fails, and this lets both of its own go and waits again.
    const there = listed(OLD_LOCK)?.find((l) => l.ref === OLD_LOCK)?.sha ?? "";
    const old = oldLockCommit(sha, who);
    const oldBeat = `${OLD_BEATS}${RUN}.${who}.${String(nowS())}`;
    const mirrored = git(
      "push", "-q", "--atomic", `--force-with-lease=${OLD_LOCK}:${there}`, `--force-with-lease=${oldBeat}:`,
      "origin", `${old}:${OLD_LOCK}`, `${sha}:${oldBeat}`,
    );
    if (mirrored.ok) return true;
    takeWhy = `couldn't hold the earlier land.ts's ${OLD_LOCK} too: ${mirrored.out.split("\n").slice(-3).join(" ").trim()}`;
    git("push", "-q", "--atomic", `--force-with-lease=${LOCK}:${sha}`, `--force-with-lease=${beat}:${sha}`, "origin", `:${LOCK}`, `:${beat}`);
    return false;
  }
  takeWhy = `couldn't make this run's beat under ${BEATS}`;
  git("push", "-q", `--force-with-lease=${LOCK}:${sha}`, "origin", `:${LOCK}`);
  return false;
}

/**
 * `--hold <run> <pid>`: rename this run's beat each minute while process `<pid>` lives; the lander starts
 * this beside itself once it holds the lock, since its own checks block it for minutes. A rename that
 * finds the beat gone means the lock was taken as abandoned: it stops. Unreachable: it tries again next
 * minute, and the beat ages toward STALE_S.
 */
if (hold) {
  const [, , , run = "", pid = ""] = process.argv;
  const who = /^[^.]*\.(.*)\.\d+$/;
  for (;;) {
    await pause(60_000);
    try {
      process.kill(Number(pid), 0);
    } catch {
      process.exit(0);
    }
    const all = listed(BEATS);
    if (all === undefined) continue;
    const mine = all.find((b) => b.ref.startsWith(`${BEATS}${run}.`));
    if (mine === undefined) process.exit(0);
    const login = who.exec(mine.ref.slice(BEATS.length))?.[1] ?? "lander";
    rename(mine.ref, mine.sha, `${BEATS}${run}.${login}.${String(nowS())}`);
    // The earlier land.ts's lock and beat too, while they're this run's: a new commit on the lock (with a lease on
    // the one there) and the beat renamed, in one atomic push.
    const oldMine = listed(OLD_BEATS)?.find((b) => b.ref.startsWith(`${OLD_BEATS}${run}.`));
    const oldLock = listed(OLD_LOCK)?.find((l) => l.ref === OLD_LOCK);
    if (oldMine !== undefined && oldLock !== undefined) {
      const next = oldLockCommit(mine.sha, login);
      const beat = `${OLD_BEATS}${run}.${login}.${String(nowS())}`;
      git(
        "push", "-q", "--atomic", `--force-with-lease=${OLD_LOCK}:${oldLock.sha}`,
        `--force-with-lease=${oldMine.ref}:${oldMine.sha}`, `--force-with-lease=${beat}:`,
        "origin", `${next}:${OLD_LOCK}`, `:${oldMine.ref}`, `${oldMine.sha}:${beat}`,
      );
    }
  }
}
/** Where this lander waits its turn, while it waits (refs/landing/queue/<ms since epoch>-<login>). Declared
 * here, above the stale-copy check, because stop() releases it: a stale copy must stop with its advice,
 * not with a ReferenceError from reading it before its declaration (design-head, 2026-12-16). */
let queued: string | undefined;
/** When this waiter first saw a lock with no beat (one from before beats): its age is counted from then. */
let bare: number | undefined;
/**
 * The earlier land.ts's lock (refs/land/lock), while its runs drain: a holder there moves main too, so this one
 * waits for it rather than lose its checks to the race (platform-lead, 2026-12-17). Its heartbeat makes a new
 * commit each minute, so one whose sha this waiter has seen unchanged for STALE_S is a dead holder's, and ignored.
 */
let oldSeen: { sha: string; since: number } | undefined;
/** Whether the earlier land.ts's lock is held by a live holder. */
function oldHeld(): boolean {
  const sha = listed(OLD_LOCK)?.find((l) => l.ref === OLD_LOCK)?.sha;
  if (sha === undefined) {
    oldSeen = undefined;
    return false;
  }
  if (oldSeen?.sha !== sha) oldSeen = { sha, since: nowS() };
  return nowS() - oldSeen.since <= STALE_S;
}
/** Where this run's checkout goes back to when it leaves a batch's detached HEAD, while it's on one. */
let home: string | undefined;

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

// The checks change as main needs them, and a stale copy lands what the current one would stop. So this run is
// project/platform's current land.ts, always: a copy that isn't runs the current one in its place. A copy that
// can't tell stops. One that said "couldn't compare; carrying on" and ran anyway was how main went red on
// 2026-12-17: a copy kept in $TMPDIR from before the unit tests were added landed a page without them.
// LAND_PROGRAM names the program clone to a current copy run in a stale one's place, from wherever it's kept.
if (!hold) {
  const self = new URL(import.meta.url).pathname;
  const top = process.env.LAND_PROGRAM ?? git("-C", dirname(self), "rev-parse", "--show-toplevel").out;
  // Lands side by side fetch into one program clone at once, and git refuses the second while the first holds its
  // lock: a few tries, a second apart, before a run says it can't compare (plat-d1's two dry runs, 2026-12-17).
  let fetched = false;
  for (let i = 0; i < 5 && top !== "" && !fetched; i++) {
    if (i > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000 + Math.floor(Math.random() * 1000));
    fetched = git("-C", top, "fetch", "-q", "origin", "project/platform").ok;
  }
  const kept = fetched ? git("-C", top, "rev-parse", "FETCH_HEAD:projects/platform/tools/land.ts") : undefined;
  const ours = git("hash-object", self);
  if (kept === undefined || !kept.ok || !ours.ok)
    stop(
      "couldn't compare this land.ts with project/platform's, so it may be stale. Run it from your program clone:\n" +
        "  node <program clone>/projects/platform/tools/land.ts",
    );
  if (kept.out !== ours.out) {
    // Run once at most: the current one, written out, compares equal (unless it moved again meanwhile).
    if (process.env.LAND_PROGRAM !== undefined) stop("project/platform's land.ts moved while this started; run it again.");
    const current = join(tmpdir(), `land-${kept.out.slice(0, 12)}.ts`);
    // stdout alone: a lazy fetch's `remote:` banner arrives on stderr, and mustn't be written into the file.
    const shown = spawnSync("git", ["-C", top, "show", "FETCH_HEAD:projects/platform/tools/land.ts"], {
      encoding: "utf8",
      maxBuffer: 1 << 28,
    });
    if (shown.status !== 0) stop(`git show failed:\n${shown.stderr.trim()}`);
    writeFileSync(current, shown.stdout);
    console.log(`land: this copy isn't project/platform's current land.ts; running that one (${current}).`);
    // Not spawnSync: a stale copy killed while its current one ran left that one running, orphaned, holding its
    // queue place and writing into the same log, so a new run's lines and the orphan's mixed (plat-codespaces'
    // "lost" --first, 2026-12-17). A signal to this copy goes on to the current one; and the current one, on its
    // side, ends itself once this copy is gone (below).
    const child = spawn(process.execPath, [current, ...process.argv.slice(2)], {
      stdio: "inherit",
      env: {
        ...process.env,
        LAND_PROGRAM: top,
        LAND_PARENT: String(process.pid),
        ...(firstWhy === undefined ? {} : { LAND_FIRST: firstWhy }),
      },
    });
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => child.kill(signal));
    const code = await new Promise<number>((done) => child.on("exit", (c, sig) => done(c ?? (sig === null ? 1 : 130))));
    process.exit(code);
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
  if (queued !== undefined) {
    const place = queued;
    const at = listed(QUEUE)?.find((q) => q.ref === place);
    if (at !== undefined) git("push", "-q", `--force-with-lease=${place}:${at.sha}`, "origin", `:${place}`);
  }
  queued = undefined;
  heart?.kill();
  heart = undefined;
  // Off a batch's detached HEAD, back on the branch this run landed from.
  if (home !== undefined && git("symbolic-ref", "-q", "HEAD").out === "") git("checkout", "-q", home);
  if (!held) return;
  held = false;
  // The earlier land.ts's lock and this run's beat there, only while the beat is this run's.
  const oldMine = listed(OLD_BEATS)?.find((b) => b.ref.startsWith(`${OLD_BEATS}${RUN}.`));
  const oldLock = listed(OLD_LOCK)?.find((l) => l.ref === OLD_LOCK);
  if (oldMine !== undefined && oldLock !== undefined)
    git(
      "push", "-q", "--atomic", `--force-with-lease=${OLD_LOCK}:${oldLock.sha}`,
      `--force-with-lease=${oldMine.ref}:${oldMine.sha}`, "origin", `:${OLD_LOCK}`, `:${oldMine.ref}`,
    );
  // The lock and this run's beat go together, in one atomic push, and only while the beat is this run's:
  // one taken as abandoned has lost its beat, so the push fails and the new holder's lock stays. A delete
  // githost refused in passing (a 500) would leave the lock for STALE_S, holding up every landing behind it
  // (plat-record's, 2026-12-17 04:29): so look again, up to three times, until the beat isn't there.
  for (let i = 0; i < 3; i++) {
    const beat = beatOf(RUN);
    const lock = listed(LOCK)?.find((l) => l.ref === LOCK);
    if (beat === undefined || lock === undefined) break;
    git(
      "push", "-q", "--atomic", `--force-with-lease=${LOCK}:${lock.sha}`, `--force-with-lease=${beat.ref}:${beat.sha}`,
      "origin", `:${LOCK}`, `:${beat.ref}`,
    );
  }
}

/**
 * Where waiters hold their places: `refs/landing/queue/<ms since epoch, 15 digits>-<login>.<unix seconds renewed>`,
 * each pointing at the waiter's checked commit, so the lock's holder can land it in its batch. A place's first
 * push brings the change's objects, which main will hold anyway; its renewals are renames, and bring none.
 */
const QUEUE = "refs/landing/queue/";
/** A place without its renewal: the waiter, by when it came and who it is, which orders the queue. */
const waiter = (ref: string): string => ref.replace(/\.\d+$/, "");

/** The queue's live places, oldest first, clearing those whose waiter has gone (read from their names). */
function queue(): { ref: string; sha: string }[] {
  const places = (listed(QUEUE) ?? []).toSorted((a, b) => (a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0));
  return places
    .filter((p) => {
      const at = stamp(p.ref);
      // A place with no renewal in its name is an earlier land.ts's, whose waiter that copy now stops.
      if (p.ref === queued || (Number.isFinite(at) && nowS() - at <= QUEUE_STALE_S)) return true;
      git("push", "-q", `--force-with-lease=${p.ref}:${p.sha}`, "origin", `:${p.ref}`);
      return false;
    });
}

/**
 * Wait for the lock and take it, in turn. Each waiter holds a place in refs/land/queue/, named by when
 * it arrived and renewed while it waits, and tries the lock only when its place is first. Before
 * (2026-12-16), whoever polled at the right moment won, and a waiter could starve for an hour while
 * main was busy (design-head). Each try makes a commit of its own, so two landers never push the same value.
 */
/** Since when this waiter, first in line with no holder, has failed to take the lock; when it last said so. */
let stuckSince: number | undefined;
let stuckSaid = 0;
async function acquire(): Promise<void> {
  const who = must("config", "user.name").replace(/[^A-Za-z0-9_-]/g, "-");
  // A first place's stamp is all zeros: ahead of every waiter's arrival time, and of none that came first too.
  const me = `${QUEUE}${firstWhy === undefined ? String(Date.now()).padStart(15, "0") : "0".repeat(15)}-${who}`;
  if (firstWhy !== undefined) console.log(`land: going first, ahead of every waiter: ${firstWhy}`);
  let waited = "";
  let renewed = 0;
  for (;;) {
    // A place gone from the queue was landed in the holder's batch (its push moves main and deletes the place
    // together), or cleared as stale: made again below, keeping its turn.
    const seen = listed(QUEUE);
    if (queued !== undefined && seen !== undefined && !seen.some((q) => q.ref === queued)) {
      if (git("fetch", "-q", "origin", "main").ok && git("merge-base", "--is-ancestor", mine, "origin/main").ok) {
        queued = undefined;
        console.log(`landed ${mine}, in a batch (main at ${must("rev-parse", "origin/main").slice(0, 9)})`);
        dropLanded();
        rmSync(LOGS, { recursive: true, force: true });
        process.exit(0);
      }
      queued = undefined;
      renewed = 0;
    }
    // Renew this place each minute: the time in its name is how the others know this waiter is still here.
    // A renewal is a rename (one atomic push, no object). One that fails (githost.ai resetting a connection
    // mid-receive, plat-git 2026-12-16; a slow push, plat-d1 2026-12-17) is tried again on the next pass,
    // never the end of the run; a place cleared as stale is made again under its waiter's name, so a
    // waiter that lost it to a slow renewal keeps its turn.
    if (Date.now() - renewed > 60_000) {
      const next = `${me}.${String(nowS())}`;
      const places = listed(QUEUE);
      const at = places?.find((q) => q.ref === queued);
      // Unreadable: try next pass, rather than make a second place beside one that may still be there.
      const ok =
        places === undefined
          ? false
          : at === undefined
            ? git("push", "-q", `--force-with-lease=${next}:`, "origin", `${mine}:${next}`).ok
            : rename(at.ref, at.sha, next);
      if (ok) {
        queued = next;
        renewed = Date.now();
      } else console.log("land: renewing the queue place failed; trying again shortly.");
    }
    const ahead = queue().filter((p) => waiter(p.ref) < me);
    if (ahead.length === 0 && oldHeld()) {
      const now = "land: next in line; waiting for the earlier land.ts's lander (refs/land/lock) to finish.";
      if (now !== waited) console.log(now);
      waited = now;
    } else if (ahead.length === 0) {
      if (take(who)) {
        held = true;
        heldSince = Date.now();
        heart = spawn(process.execPath, [new URL(import.meta.url).pathname, "--hold", RUN, String(process.pid)], {
          stdio: "ignore",
        });
        const place = queued === undefined ? undefined : listed(QUEUE)?.find((q) => q.ref === queued);
        if (place !== undefined) git("push", "-q", `--force-with-lease=${place.ref}:${place.sha}`, "origin", `:${place.ref}`);
        queued = undefined;
        return;
      }
      const lock = listed(LOCK)?.find((l) => l.ref === LOCK);
      const beats = listed(BEATS);
      // Not taken and not there (a holder letting go just then, or githost.ai unreadable): the next pass tries
      // again, after the pause like any other, never in a tight loop.
      if (lock === undefined || beats === undefined) {
        // First in line, nobody holding the lock, and still not taken: say why, loudly, once a few minutes have
        // passed and each minute after. A take that failed silently held the queue 75 minutes (2026-12-17).
        stuckSince ??= Date.now();
        if (Date.now() - stuckSince > 3 * 60_000 && Date.now() - stuckSaid > 60_000) {
          stuckSaid = Date.now();
          console.log(
            `\n!!! land: first in line for ${String(Math.round((Date.now() - stuckSince) / 60_000))} min, nobody holds the lock, and it can't be taken:\n!!!   ${takeWhy}\n!!! Tell plat-d1 and platform-lead.\n`,
          );
        }
        await pause(15_000);
        continue;
      }
      stuckSince = undefined;
      // The freshest beat is the holder's. None: a holder that died between taking the lock and making its
      // beat, or a lock from before beats; taken as abandoned once STALE_S has passed since this waiter first
      // saw it bare.
      const theirs = beats.toSorted((a, b) => stamp(b.ref) - stamp(a.ref))[0];
      const by = theirs === undefined ? "a lander" : (/^[^.]*\.(.*)\.\d+$/.exec(theirs.ref.slice(BEATS.length))?.[1] ?? "a lander");
      if (theirs !== undefined) bare = undefined;
      const since = theirs === undefined ? (bare ??= nowS()) : stamp(theirs.ref);
      if (Number.isFinite(since) && nowS() - since > STALE_S) {
        console.log(`land: ${by}'s lock went ${String(STALE_S / 60)} minutes unrenewed; taking it as abandoned.`);
        // The lock and every beat together, each with a lease: the holder's heartbeat renaming its beat at
        // the same moment makes this push fail, and the holder keeps its lock.
        git(
          "push", "-q", "--atomic", `--force-with-lease=${LOCK}:${lock.sha}`, ...beats.map((b) => `--force-with-lease=${b.ref}:${b.sha}`),
          "origin", `:${LOCK}`, ...beats.map((b) => `:${b.ref}`),
        );
        bare = undefined;
        continue;
      }
      const now = `land: next in line; waiting for ${by} to finish.`;
      if (now !== waited) console.log(now);
      waited = now;
    } else {
      const now = `land: ${String(ahead.length)} ahead in line.`;
      if (now !== waited) console.log(now);
      waited = now;
    }
    await pause(15_000);
  }
}
/** The check running now, if any: a signal ends it with this run (its supervisor ends everything it started). */
let running: ChildProcess | undefined;
// Checks are awaited, never spawnSync'd, so these run within moments of the signal: under back-to-back spawnSync
// they waited for an event loop that never turned, and SIGINT and SIGTERM were ignored for an hour, the lock held
// all the while (plat-record, 2026-12-17).
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.on(signal, () => {
    running?.kill("SIGTERM");
    release();
    process.exit(130);
  });
// Run in a stale copy's place (LAND_PARENT): once that copy is gone, so is whoever started this, and a run nobody
// waits on mustn't keep a queue place or move main. Checked between steps: a check under way runs to its end.
const parentPid = Number(process.env.LAND_PARENT ?? NaN);
/** End this run if the stale copy that started it is gone. Synchronous, so a check's end can ask it too. */
function orphaned(): void {
  if (hold || !Number.isInteger(parentPid) || parentPid <= 0) return;
  try {
    process.kill(parentPid, 0);
  } catch {
    console.log("land: the copy that started this run is gone; stopping, and giving up its place.");
    release();
    process.exit(130);
  }
}
setInterval(orphaned, 5000).unref();

const TRAILER = "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>";

/**
 * How long a check may run before it's taken as hung: well past its slowest run here, so only a hang reaches it.
 * The suites take minutes (unit up to ~20 on 4 CPUs, web ~7, cargo's tests and clippy longer when cold); the rest
 * take seconds.
 */
const CEILING_S: Readonly<Record<string, number>> & { default: number } = {
  default: 20 * 60,
  unit: 60 * 60,
  web: 45 * 60,
  "web-build": 30 * 60,
  rust: 60 * 60,
  "rust-check": 45 * 60,
  "engine-build": 45 * 60,
  install: 30 * 60,
  "cargo-fetch": 30 * 60,
};

/** Run one check with its output in a log; say how it went. */
async function check(
  name: string,
  cmd: string,
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
  cwd: string = process.cwd(),
): Promise<boolean> {
  const log = join(LOGS, `${name}.log`);
  const fd = openSync(log, "w");
  // pnpm's -s (silent) swallows each package's own output in a recursive run, so a failed suite's log held only
  // "ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL" and no test (plat-git, 2026-12-17): never in a check, whose output is
  // only its log.
  const said = cmd === "pnpm" ? args.filter((a) => a !== "-s") : args;
  const left = held
    ? Math.floor((heldSince + (batching ? BATCH_S : HOLD_S) * 1000 - Date.now()) / 1000)
    : Number.POSITIVE_INFINITY;
  if (left < 60 && batching) {
    console.log(`land: no time left for the batch's ${name}; the batch fails.`);
    return false;
  }
  if (left < 60) stop(`this run held the lock for ${String(HOLD_S / 60)} minutes, the most one holder may; it's released. Run it again to queue at the back.`);
  const ceiling = Math.min(CEILING_S[name.replace(/-main$/, "")] ?? CEILING_S.default, left);
  const run = (): Promise<{ status: number }> =>
    new Promise((done) => {
      const child = spawn(
        process.execPath,
        [new URL(import.meta.url).pathname, "--run", String(ceiling), String(process.pid), cmd, ...said],
        { stdio: ["ignore", fd, fd], env: { ...process.env, ...env }, cwd },
      );
      running = child;
      child.on("exit", (c, sig) => {
        running = undefined;
        done({ status: c ?? (sig === null ? 1 : 128) });
      });
      child.on("error", () => {
        running = undefined;
        done({ status: 127 });
      });
    });
  orphaned();
  let r = await run();
  orphaned();
  // A check that hangs once runs once more, said loudly: on a busy 1-CPU container a suite can stall for reasons
  // that aren't the change's (design-head's seven tries, 2026-12-17). A second hang fails, so a real one never hides.
  // Not under the lock: there, a hang ends the turn (above), and those waiting don't pay for a second try.
  if (r.status === 124 && !held) {
    console.log(`!!! HUNG ${name}  ${log}\n!!!   past its ceiling of ${String(ceiling / 60)} minutes; running it once more (a second hang fails)`);
    writeSync(fd, `\n\n===== land: ${name} hung; running it once more =====\n\n`);
    r = await run();
  }
  closeSync(fd);
  if (r.status === 124) {
    console.log(`HUNG ${name}  ${log}\n     it ran past its ceiling of ${String(ceiling / 60)} minutes twice and was ended, with everything it started`);
    return false;
  }
  console.log(`${r.status === 0 ? "ok  " : "FAIL"} ${name}${r.status === 0 ? "" : `  ${log}`}`);
  if (r.status !== 0) console.log(failures(readFileSync(log, "utf8")));
  return r.status === 0;
}

/**
 * What a failed check's log says failed, to print under its FAIL line: the lines that name a failing suite, test
 * or error (vitest's FAIL and ×, node:test's ✖ and `not ok`, tsc's and oxlint's errors, cargo's), at most
 * 40, else its last 30 lines. A FAIL naming only its log made every lander rerun the suite to learn which test
 * (plat-git's walk-backoff, 2026-12-17).
 */
function failures(text: string): string {
  const lines = text.split("\n").map((l) => l.replace(/\x1b\[[0-9;]*m/g, ""));
  const named = lines.filter((l) =>
    /^\s*(FAIL\b|×|✖|✗|not ok\b|error(\[|:| TS)|Error:|AssertionError|thread '.*' panicked|test .* \.\.\. FAILED)|\(\d+,\d+\): error|\berror TS\d+/.test(l),
  );
  const shown = named.length > 0 ? named.slice(0, 40) : lines.filter((l) => l.trim() !== "").slice(-30);
  const more = named.length > 40 ? `\n     … and ${String(named.length - 40)} more in the log` : "";
  return shown.map((l) => `     ${l.trim()}`).join("\n") + more;
}

/**
 * The tests a check's log names as failed (vitest's FAIL and ×, node:test's ✖ and `not ok`, the web suite's
 * FAIL), each without its duration: what a failure is compared with main's by.
 */
function failedTests(text: string): Set<string> {
  return new Set(
    text.split("\n")
      // pnpm's recursive run prefixes each package's lines with it ("apps/repo test: "): without stripping that,
      // no vitest failure was read, so a red main's failure counted against the change (keys-run, 2026-12-17).
      .map((l) => l.replace(/\x1b\[[0-9;]*m/g, "").replace(/^(?:apps|packages|tests|crates|scripts|plugins)\/[\w.-]+ [\w:-]+: /, "").trim())
      .filter((l) => /^(✖|×|FAIL\b|not ok\b)/.test(l) && !/failing tests:|ERR_PNPM|recursive run/.test(l))
      .map((l) =>
        l
          .replace(/\s*\(?\d+(\.\d+)?\s?m?s\)?$/, "")
          .replace(/^not ok \d+ - /, "not ok ")
          // What differs between two checkouts and two servers: the tree's path, the port.
          .replace(/\/\S*?\/(apps|packages|tests|crates|scripts)\//g, "$1/")
          .replace(/:\d{4,5}\b/g, ":<port>"),
      ),
  );
}

/**
 * main's tip, checked out beside the logs and installed, once per commit: where a failing suite runs again to
 * see whether main fails it too. Only the latest is kept.
 */
async function mainTree(sha: string): Promise<string | undefined> {
  const dir = join(LAND_LOGS, `main-${sha.slice(0, 12)}`);
  const ready = join(dir, ".land-ready");
  if (existsSync(ready)) return dir;
  for (const e of readdirSync(LAND_LOGS, { withFileTypes: true }))
    if (e.isDirectory() && e.name.startsWith("main-") && join(LAND_LOGS, e.name) !== dir)
      git("worktree", "remove", "--force", join(LAND_LOGS, e.name));
  git("worktree", "prune");
  if (!existsSync(dir) && !git("worktree", "add", "-q", "--detach", dir, sha).ok) return undefined;
  const prep: [string, string[]][] = [
    ["pnpm", ["install", "--frozen-lockfile", "--prefer-offline"]],
    ["node", ["scripts/astro-types.ts"]],
    ["node", ["--input-type=module-typescript", "-e", 'import { buildWasm } from "./scripts/build.ts"; await buildWasm();']],
  ];
  for (const [cmd, args] of prep)
    if (
      !(await new Promise<boolean>((done) => {
        const child = spawn(cmd, args, { cwd: dir, stdio: "ignore" });
        running = child;
        child.on("exit", (c) => done(c === 0));
        child.on("error", () => done(false));
      }))
    )
      return undefined;
  writeFileSync(ready, sha + "\n");
  return dir;
}

/**
 * A suite that failed on this change, judged against main: run again on main's tip (once per main commit and
 * suite, kept beside the logs), it counts against this change only for tests main doesn't fail too. A failure
 * main already has is someone else's to fix, and holding every landing on it stopped the program (lead, the
 * owner, 2026-12-17). So it passes here, and says loudly that main is red. `args(dirs)`: the suite's command
 * on main, for the packages this change reaches (`dirs`, relative), which main's own diff can't name.
 */
async function onMainToo(
  name: string,
  cmd: string,
  args: (dirs: readonly string[]) => string[],
  env: Readonly<Record<string, string>>,
): Promise<boolean> {
  const log = join(LOGS, `${name}.log`);
  if (!existsSync(log)) return false;
  const ours = failedTests(readFileSync(log, "utf8"));
  if (ours.size === 0) {
    console.log(`land: ${name} failed without naming a test this can read, so it can't be compared with main's; it counts.`);
    return false;
  }
  const sha = must("rev-parse", "origin/main");
  const argv = args(reachedDirs());
  // Keyed by the command too: unit's packages are the ones this change reaches, so another change's run on the
  // same commit may have covered different ones.
  const key = createHash("sha256").update(JSON.stringify([cmd, argv])).digest("hex").slice(0, 12);
  const cache = join(LAND_LOGS, `main-${sha.slice(0, 12)}.results`, `${name}-${key}.txt`);
  // One comparison at a time on this machine: runs side by side shared main's tree, its builds and its serve's
  // state, and one's died of the other (back-page's three lands, 2026-12-17). The next one reads the first's results.
  const unlock = await lockMachine("main", "comparing with main");
  let theirs: Set<string>;
  try {
    if (existsSync(cache)) {
      theirs = new Set(readFileSync(cache, "utf8").split("\n").filter((l) => l !== ""));
    } else {
      console.log(`land: ${name} failed; running it on main's tip ${sha.slice(0, 9)} to see whether main fails it too.`);
      const tree = await mainTree(sha);
      if (tree === undefined) {
        console.log(`land: couldn't run main's ${name} suite: main's tip didn't check out or install. This change's failures count.`);
        return false;
      }
      const passed = await check(`${name}-main`, cmd, argv, env, tree);
      const text = readFileSync(join(LOGS, `${name}-main.log`), "utf8");
      theirs = failedTests(text);
      // A run that failed without naming a test didn't run the suite (a serve that died, a build that broke): it
      // says nothing about main, so it isn't kept, and it isn't read as main passing.
      if (!passed && theirs.size === 0) {
        console.log(
          `land: couldn't run main's ${name} suite, so there's nothing to compare with; this change's failures count:\n` +
            failures(text),
        );
        return false;
      }
      mkdirSync(dirname(cache), { recursive: true });
      writeFileSync(cache, [...theirs].join("\n") + "\n");
    }
  } finally {
    unlock();
  }
  const own = [...ours].filter((t) => !theirs.has(t));
  if (own.length > 0) {
    console.log(`land: ${name} fails beyond what main fails:\n${own.map((t) => `     ${t}`).join("\n")}`);
    return false;
  }
  console.log(
    `\n!!! MAIN IS RED: main's tip ${sha.slice(0, 9)} fails ${name} the same way, so it doesn't count against this change:\n` +
      [...ours].map((t) => `!!!   ${t}`).join("\n") +
      "\n!!! Tell whoever's change broke it, and platform-lead.\n",
  );
  return true;
}

/**
 * Hold one of this machine's locks (LAND_LOGS/<name>.lock, naming its holder's pid) until the returned function is
 * called, saying once what it waits for. A holder that's gone (killed before it let go) loses it.
 */
async function lockMachine(name: string, what: string): Promise<() => void> {
  const dir = join(LAND_LOGS, `${name}.lock`);
  const owner = join(dir, "pid");
  let said = false;
  for (;;) {
    try {
      mkdirSync(dir);
      writeFileSync(owner, String(process.pid));
      return () => rmSync(dir, { recursive: true, force: true });
    } catch {
      const pid = Number(existsSync(owner) ? readFileSync(owner, "utf8") : NaN);
      let alive = true;
      if (Number.isInteger(pid) && pid > 0) {
        try {
          process.kill(pid, 0);
        } catch (e) {
          alive = !(e instanceof Error && "code" in e && e.code === "ESRCH");
        }
      } else {
        // Made but not yet named: give its maker a minute.
        const made = statSync(dir, { throwIfNoEntry: false });
        alive = made !== undefined && Date.now() - made.mtimeMs < 60_000;
      }
      if (!alive) {
        rmSync(dir, { recursive: true, force: true });
        continue;
      }
      if (!said) console.log(`land: another land on this machine is ${what} (pid ${String(pid)}); waiting for it.`);
      said = true;
      await pause(2000);
    }
  }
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
  unmoved();
  must("fetch", "-q", "origin", "main");
  if (git("merge-base", "--is-ancestor", "origin/main", "HEAD").ok) return;
  if (git("merge", "-q", "--no-edit", "-m", `Merge main\n\n${TRAILER}`, "origin/main").ok) {
    mine = must("rev-parse", "HEAD");
    return;
  }
  if (!settled()) {
    const list = must("diff", "--name-only", "--diff-filter=U");
    must("merge", "--abort");
    stop(`Main conflicts with your change; merge origin/main yourself, then run this again:\n  ${list.split("\n").join("\n  ")}`);
  }
  mine = must("rev-parse", "HEAD");
}

/**
 * A merge stopped on conflicts, settled where they're only the parity record's moved lines or pointers (main's
 * side taken; the repoint writes them again) and committed. False, the merge left as it is, on any other.
 */
function settled(): boolean {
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
  if (!moved) return false;
  for (const f of files)
    writeFileSync(f, readFileSync(f, "utf8").replace(CONFLICT, (_all: string, _ours: string, theirs: string) => theirs));
  must("add", "tests/parity");
  must("commit", "-q", "--no-edit");
  return true;
}

/** Point the parity record at where the code is now, and commit it when that changed anything. */
async function repoint(): Promise<boolean> {
  unmoved();
  if (!(await check("parity-repoint", "node", ["scripts/parity-repoint.ts"]))) return false;
  const rows = must("ls-files", "tests/parity/*.ts").split("\n");
  if (!(await check("parity-format", "pnpm", ["-s", "exec", "oxfmt", ...rows]))) return false;
  if (!git("diff", "--quiet", "--", "tests/parity").ok) {
    must("add", "tests/parity");
    must("commit", "-q", "-m", `parity: repoint\n\n${TRAILER}`);
    mine = must("rev-parse", "HEAD");
  }
  return await check("parity-record", "node", ["--test", "apps/web/test/gaps.test.ts"]);
}

const rootTypes = (): Promise<boolean> => check("types-root", "pnpm", ["-s", "exec", "tsc", "--noEmit", "-p", "."]);

process.chdir(must("rev-parse", "--show-toplevel"));
if (!must("remote", "get-url", "origin").endsWith("/githost.git")) stop("Run it inside your githost clone.");
if (must("status", "--porcelain") !== "") stop("The tree isn't clean: commit or drop what's there.");
// What this run lands: the commit checked out now, and nothing else. Another checkout in this clone while
// it ran once had it push main as the branch and report "landed" for a branch that never did (sh-cfdeploy,
// 2026-12-17). So HEAD is pinned: `mine` follows only this run's own merges and repoints, every step that
// reads or moves HEAD checks it first, the push names the commit, and a landing is reported only once main
// holds the pinned commit.
const PIN = must("rev-parse", "HEAD");
/** HEAD's branch, or "" detached; "" too while this run builds a batch on a detached HEAD of its own. */
let ON = git("symbolic-ref", "-q", "HEAD").out;
let mine = PIN;
/** The branch this run lands, by its full ref, or "" detached. */
const LANDS = ON;
/**
 * Delete the landed branch on githost, as delete_branch_on_merge does for a pull request's: a branch is one change,
 * so once main holds it nobody needs it. Only when main holds the tip githost has, and leased on that tip: a commit
 * pushed there since stays. Never main. The local branch stays, checked out as it is. What can't be deleted is said,
 * never a failed landing.
 */
function dropLanded(): void {
  if (LANDS === "" || LANDS === "refs/heads/main") return;
  const name = LANDS.replace("refs/heads/", "");
  const there = listed(LANDS);
  if (there === undefined) return console.log(`land: couldn't read ${name} on githost, so it's still there if you pushed it`);
  const tip = there.find((b) => b.ref === LANDS);
  if (tip === undefined) return;
  if (!git("merge-base", "--is-ancestor", tip.sha, "origin/main").ok)
    return console.log(`land: kept ${name} on githost: its tip, ${tip.sha.slice(0, 9)}, isn't in what landed`);
  const gone = git("push", "-q", `--force-with-lease=${LANDS}:${tip.sha}`, "origin", `:${LANDS}`);
  console.log(gone.ok ? `land: deleted ${name} on githost` : `land: kept ${name} on githost, which refused to delete it:\n${gone.out}`);
}
/** Stop, pushing nothing, if anything but this run moved HEAD or switched the checkout. */
function unmoved(): void {
  const now = git("rev-parse", "HEAD").out;
  const on = git("symbolic-ref", "-q", "HEAD").out;
  if (now === mine && on === ON) return;
  stop(
    `HEAD moved during the run (${ON || "detached"} at ${mine.slice(0, 9)}, now ${on || "detached"} at ${now.slice(0, 9)}): ` +
      "another checkout in this clone. Nothing was pushed. Land from a worktree of its own (git worktree add), and switch nothing there while this runs.",
  );
}
mkdirSync(LOGS, { recursive: true });
for (const e of readdirSync(LAND_LOGS, { withFileTypes: true })) {
  const at = join(LAND_LOGS, e.name);
  // The old shared layout's logs, and another run's logs a day old.
  if (e.isFile() || (e.isDirectory() && e.name !== RUN && Date.now() - statSync(at).mtimeMs > LOGS_KEPT_MS))
    rmSync(at, { recursive: true, force: true });
}

// One cargo target for every worktree of this clone: the clone's own, unless CARGO_TARGET_DIR says otherwise.
// A worktree's own target/ starts cold, and the web suite's serve then built engine and runner in release for
// 598 s against its 600 s ready timeout (projects-ux, 2026-12-17). Worktrees share the clone's build this way,
// and cargo's lock takes two runs' builds in turn.
if (process.env.CARGO_TARGET_DIR === undefined) {
  const common = git("rev-parse", "--path-format=absolute", "--git-common-dir");
  if (common.ok) process.env.CARGO_TARGET_DIR = join(dirname(common.out), "target");
}

// Cargo builds offline here, and a machine whose cargo home lacks a crate the lockfile names (a fresh one, after
// a move) fails every build with "no matching package" (design-head, 2026-12-17). So fetch what's missing once,
// when an offline read of the lockfile misses: nothing to do, and no network, when it's all there.
if (spawnSync("cargo", ["metadata", "--offline", "--locked", "--format-version", "1"], { stdio: "ignore" }).status !== 0)
  await check("cargo-fetch", "cargo", ["fetch", "--locked"]);

mergeMain();
// Not the root, whose own `test` is every package's.
const reach = ["--filter", "...[origin/main]", "--filter", "!githost"];
const files = (): string[] => must("diff", "--name-only", "--diff-filter=d", "origin/main...HEAD").split("\n").filter((f) => f !== "");
const changed = files().filter((f) => /\.tsx?$/.test(f) && !f.startsWith("tests/parity/"));
// web's .astro pages are typechecked by apps/astro-check, which reads them without depending on web, so
// `reach` never includes it: run it whenever web is reached.
/** What the change on HEAD reaches, against origin/main: read again for a batch, whose reach is all its members'. */
/** The packages the change reaches, as paths from the repository's root; null when pnpm can't say. */
function reachedOf(): string[] | null {
  const reached = spawnSync("pnpm", ["-s", ...reach, "ls", "--depth", "-1", "--parseable"], { encoding: "utf8" });
  if (reached.status !== 0) return null;
  const root = process.cwd();
  return reached.stdout.split("\n").filter((d) => d.startsWith(root + "/")).map((d) => d.slice(root.length + 1));
}
/** The same, for a filter on main's tip: every package when pnpm can't say. */
const reachedDirs = (): string[] => reachedOf() ?? ["**"];
function scopeOf(): { pages: boolean; repo: boolean; rest: boolean; engine: boolean } {
  const read = reachedOf();
  const dirs = (read ?? []).map((d) => "/" + d);
  const unread = read === null;
  return {
    pages: unread || dirs.some((d) => d.endsWith("/apps/web")),
    // A Domain's alarm budget is checked by one quick test: a message type costing more than its budget is
    // never run, and nothing else catches that before production (main carried 21 against 17, 2026-12-16).
    // export.test.ts beside it: a table that's neither exported nor left out makes every export answer 500,
    // and a fixture's missing table fails a hundred tests (main carried the mirror's, 2026-12-16).
    repo: unread || dirs.some((d) => d.endsWith("/apps/repo")),
    // packages/rest's own suite seeds a real SQLite with the directory's real migrations, so it catches the
    // schema mismatch the api's fakes hide: forks-mine-1 selected a column the directory's repos never had,
    // and every forks list would have answered 500 (2026-12-17). A few seconds; run whenever rest is
    // reached (the directory's migrations reach it, being its dependency) or apps/api is.
    rest: unread || dirs.some((d) => d.endsWith("/packages/rest") || d.endsWith("/apps/api")),
    // apps/engine's node tests drive the native engine binary in target/debug, whatever is there: a stale one
    // proves nothing (sys-battery found "runs a scan and a repack" red against one, 2026-12-17). So when the
    // engine's Worker or its crate is reached, build the binary first (nothing to do when current, ~1 min
    // cold), then run them (~30 s).
    engine: unread || dirs.some((d) => d.endsWith("/apps/engine")) ||
      must("diff", "--name-only", "origin/main...HEAD").split("\n").some((f) => f.startsWith("crates/engine/")),
  };
}
let scope = scopeOf();
// What cargo builds, or the tests beside it read: the engine, the runner, githostd.
const rust = (): boolean =>
  must("diff", "--name-only", "origin/main...HEAD").split("\n").some((f) => f.startsWith("crates/") || f.startsWith("Cargo."));
/** What a change landing with --tests is checked by, wherever main's tip moves it: read again for a batch. */
const narrow = async (): Promise<boolean[]> => {
  const at = must("diff", "--name-only", "origin/main...HEAD").split("\n").filter((f) => f !== "");
  const code = files().filter((f) => /\.(tsx?|astro)$/.test(f));
  const touched = ["--filter", "[origin/main]", "--filter", "!githost"];
  const web = at.some((f) => f.startsWith("apps/web/"));
  const migration = at.some((f) => f.endsWith(".sql"));
  const repo = at.some((f) => f.startsWith("apps/repo/") && /\.(ts|sql)$/.test(f));
  return [
    (code.length === 0 && !web) || await check("astro-types", "node", ["scripts/astro-types.ts"]),
    code.length === 0 || await check("lint", "pnpm", ["-s", "exec", "oxlint", ...code]),
    // The root's own code: what no package holds.
    !code.some((f) => !/^(apps|packages)\//.test(f)) || await rootTypes(),
    !code.some((f) => /^(apps|packages)\//.test(f)) || await check("types", "pnpm", [...touched, "--if-present", "typecheck"]),
    !code.some((f) => f.startsWith("apps/web/")) || await check("types-pages", "pnpm", ["--filter", "./apps/astro-check", "typecheck"]),
    !(rust() || repo) || await check("cargo-fetch", "cargo", ["fetch", "--locked"]),
    !repo || await check("repo-wasm", "node", [
      "--input-type=module-typescript", "-e", 'import { buildWasm } from "./scripts/build.ts"; await buildWasm();',
    ]),
    !repo || await check("repo-budgets-export", "pnpm", ["--filter", "./apps/repo", "exec", "vitest", "run", "test/alarms.test.ts", "test/export.test.ts"]),
    !migration || await check("rest", "pnpm", ["--filter", "./packages/rest", "test"]),
    !rust() || await check("rust-check", "cargo", ["clippy", "--workspace", "--all-targets", "--offline", "--", "-D", "warnings"]),
  ];
};
/** What main has to pass for everyone to keep landing: lint, every type check the change reaches, and Rust's compile. */
const fast = async (): Promise<boolean[]> => small ? await narrow() : [
  // Astro's generated types, which lint and the pages' check read; nothing to do when they're current.
  await check("astro-types", "node", ["scripts/astro-types.ts"]),
  await check("lint", "pnpm", ["-s", "exec", "oxlint"]),
  await rootTypes(),
  await check("types", "pnpm", ["-s", ...reach, "--if-present", "typecheck"]),
  !scope.pages || await check("types-pages", "pnpm", ["-s", "--filter", "./apps/astro-check", "typecheck"]),
  // Cargo builds below run --offline, and a batch member (or this change) can add a crate the cargo home lacks:
  // engine-build failed "no matching package named `futures-util`" for an hour of halving (plat-record,
  // 2026-12-17), and repo-wasm the same way when a change's new crates reached it first (githost#125).
  // Fetched for the tree being checked, online, before the first cargo build; nothing to do when it's all there.
  (!scope.repo && !scope.engine && !rust()) || await check("cargo-fetch", "cargo", ["fetch", "--locked"]),
  // vitest reads apps/repo/build/commit.wasm, which a fresh worktree lacks, and which is stale after a
  // crates/commit change (44 repo tests failed on a stale one, prod-budget 2026-12-17): stage the wasm
  // these sources build, every time. A copy from the bin cache when it holds them (~0 s), else cargo
  // (~30 s from cold, nothing to do when built); never all of build.ts.
  !scope.repo ||
    await check("repo-wasm", "node", [
      "--input-type=module-typescript", "-e", 'import { buildWasm } from "./scripts/build.ts"; await buildWasm();',
    ]),
  !scope.repo ||
    await check("repo-budgets-export", "pnpm", [
      "-s", "--filter", "./apps/repo", "exec", "vitest", "run", "test/alarms.test.ts", "test/export.test.ts",
    ]),
  !scope.rest || await check("rest", "pnpm", ["-s", "--filter", "./packages/rest", "test"]),
  !scope.engine || await check("engine-build", "cargo", ["build", "-p", "githost-engine", "--offline"]),
  !scope.engine || await check("engine", "pnpm", ["-s", "--filter", "./apps/engine", "test"]),
  // Clippy compiles as `cargo check` does, tests included (a merge that never compiled its tests broke
  // main's engine once), and holds the workspace to the warnings-free state it reached on 2026-12-15.
  !rust() || await check("rust-check", "cargo", ["clippy", "--workspace", "--all-targets", "--offline", "--", "-D", "warnings"]),
];
const quick = [
  await check("install", "pnpm", ["-s", "install", "--frozen-lockfile"]),
  // gate:quick's preflight scans (node_modules, machine paths, TypeScript only), run by the gate's own
  // script so CI and landing can't drift apart: main went red on them unseen (2026-12-17). Seconds.
  await check("preflight", "node", ["scripts/gate.ts", "--preflight"]),
  await repoint(),
  changed.length === 0 || await check("format", "pnpm", ["-s", "exec", "oxfmt", "--check", ...changed]),
  ...(await fast()),
];
if (quick.includes(false)) stop("A check failed, so the tests weren't run; its log is named above.");
if (small)
  for (const [i, command] of chosen.filter((c) => c !== "none").entries())
    if (!(await check(`tests-${String(i + 1)}`, "sh", ["-c", command]))) stop(`Your tests failed: ${command}`);
if (!small) await wide();
/** Everything a change reaches: its packages' whole suites, selfhost's, the pages' and the config's. */
async function wide(): Promise<void> {
// CI's gate runs `pnpm -r test` with apps/web's in-browser checks only when pages changed (scripts/gate.ts's
// unit suite, PAGE_PATHS); main went red on apps/web's unit tests that no landing had run (platform-lead,
// 2026-12-17). The same here for every package the change reaches, so what CI would fail can't land.
const pagesTouched = must("diff", "--name-only", "origin/main...HEAD").split("\n")
  .some((f) => ["apps/web/", "tests/web/", "tests/ui/"].some((p) => f.startsWith(p)));
const unitEnv = { UI_TEST_BROWSER: pagesTouched ? "1" : "0" };
const unit =
  (await check("unit", "pnpm", [...reach, "--if-present", "--no-bail", "test"], unitEnv)) ||
  (await onMainToo("unit", "pnpm", (dirs) => [...dirs.flatMap((d) => ["--filter", `./${d}`]), "--if-present", "--no-bail", "test"], unitEnv));
if (!unit) stop("A package's tests failed; the log is named above.");
// The gate's selfhost suite (scripts/gate.ts, tests/selfhost/run.ts --no-build): pnpm selfhost's refusals, its
// modules' unit tests, and that every image's Dockerfile inputs are hashed into its tag (an unhashed input lets a
// stale image be reused). It builds nothing, 12 s on 2026-12-17. Main went red on it unseen because land.ts didn't
// run it (platform-lead, 2026-12-17). A failure main's tip has too isn't this change's.
if (
  !await check("selfhost", "node", ["tests/selfhost/run.ts", "--no-build"]) &&
  !(await onMainToo("selfhost", "node", () => ["tests/selfhost/run.ts", "--no-build"], {}))
)
  stop("The selfhost suite failed; its log is named above.");
// A page change doesn't reach main without its page tests (platform-lead, 2026-12-17): the web suite against
// the system served here (tests/web/run.ts --serve, Playwright's own Chromium), ~7 minutes for all 155 on
// 2026-12-17. All of it, not a subset: what a page reads is shared (the shell, lib/), so a subset picked by
// path would miss what a change breaks elsewhere. It runs before the queue, so the lock never waits on it.
// Built first, as the gate does (scripts/prebuild.ts), so the serve builds nothing and its ready timeout counts
// only its start: a cold build inside the serve ran into that timeout.
const webBin = join(LOGS, "bin");
const webEnv = { PROGRAM_BROWSER: "", GITHOST_PREBUILT: webBin };
const webRun = 'node scripts/prebuild.ts "$GITHOST_PREBUILT" > /dev/null && node tests/web/run.ts --serve';
// A build that fails is this change's to fix: it stops here, and has no suite to compare with main's.
if (pagesTouched && !(await check("web-build", "node", ["scripts/prebuild.ts", webBin])))
  stop("The web suite's build failed; its log is named above.");
if (
  pagesTouched &&
  !(await check("web", "node", ["tests/web/run.ts", "--serve"], webEnv)) &&
  !(await onMainToo("web", "sh", () => ["-c", webRun], { ...webEnv, GITHOST_PREBUILT: join(LOGS, "bin-main") }))
)
  stop("The web suite failed (a FAIL line above, and its serve log under .web-logs/).");
// The Workers' config checks (config/check.ts: what config reaches, the route tables' bounds, the bindings), on
// every landing: ~96 s. Only --all ran them, and no gate suite did, so main failed "config reaches only data" from
// aa6a25a3d for hours unseen (platform-lead, 2026-12-17). A failure main has too doesn't count, as for unit.
if (
  !await check("config", "node", ["--test", "config/check.ts"]) &&
  !(await onMainToo("config", "node", () => ["--test", "config/check.ts"], {}))
)
  stop("The Workers' config checks failed; the log is named above.");
const slow = !all ? [] : [
  !rust() || await check("rust", "cargo", ["test", "--workspace", "--offline"]),
];
if (slow.includes(false)) stop("A check failed; its log is named above.");
}
// The checks ran on the working tree: a checkout switched under them checked something else.
unmoved();

if (!dryRun) await acquire();

/**
 * Landing in batches (platform-lead, 2026-12-17: 21 waiting at 5 to 15 minutes each). The lock's holder takes
 * the waiters behind it too, at most MAX_BATCH, each a commit its own run already checked: merges them onto its
 * own change one after another (one that conflicts with those before it is left to its own turn), checks the
 * result once, and pushes it as one move of main that deletes their places in the same atomic push. A batch
 * that fails its checks is halved, the first half kept, until it passes; this run's own change alone already
 * has. Whoever is left keeps their place, and their turn.
 */
const MAX_BATCH = 8;
/** A waiter's change in a batch: its place (by waiter, renewals aside), and the commit its run checked. */
interface Member {
  readonly waiter: string;
  readonly sha: string;
}
const loginOf = (w: string): string => w.slice(QUEUE.length).replace(/^\d+-/, "");

/**
 * Paths githost gates beyond a push's own write: a change there is pushed under its own agent's authority, never
 * in another's batch. A batch's push is the holder's, and githost.ai refused eng-flight's whole batch for a
 * member's .githost/register.ts (its grant lacks workflows: write, 2026-12-17); were the holder's grant wider
 * than the member's, the change would land under authority its own agent doesn't hold (platform-lead).
 */
const GATED = [".githost/", ".github/workflows/"];

/** The waiters behind this holder, oldest first, at most MAX_BATCH, with their commits fetched. */
function waiting(): Member[] {
  // A batch's checks on fewer than 4 CPUs take 30 to 40 minutes, too long under the lock (platform-lead, 2026-12-17).
  if (availableParallelism() < 4) {
    console.log(`land: ${String(availableParallelism())} CPUs here, fewer than 4; landing this change alone, with no batch.`);
    return [];
  }
  // A --first place goes next in its own turn, never in a batch behind a holder that isn't --first.
  const places = queue()
    .filter((p) => firstWhy !== undefined || !p.ref.slice(QUEUE.length).startsWith("0".repeat(15)))
    .slice(0, MAX_BATCH);
  if (places.length === 0) return [];
  git("fetch", "-q", "origin", ...places.map((p) => `+${p.ref}:refs/landing-seen/${p.ref.slice(QUEUE.length)}`));
  return places
    .filter((p) => git("cat-file", "-e", `${p.sha}^{commit}`).ok)
    .filter((p) => {
      const files = git("diff", "--name-only", `origin/main...${p.sha}`).out.split("\n");
      const gated = files.find((f) => GATED.some((g) => f.startsWith(g)));
      if (gated !== undefined)
        console.log(`land: ${loginOf(waiter(p.ref))}'s change touches ${gated}; it lands in its own turn, under its own grant.`);
      return gated === undefined;
    })
    .map((p) => ({ waiter: waiter(p.ref), sha: p.sha }));
}

/** HEAD detached at this run's own change, then `members` merged in, in turn: those that merged. */
function build(own: string, members: readonly Member[]): Member[] {
  unmoved();
  must("checkout", "-q", "--detach", own);
  ON = "";
  mine = own;
  const taken: Member[] = [];
  for (const m of members) {
    // By the login its own commit carries (the place's name has it with `/` made `-`).
    const by = git("log", "-1", "--format=%cn", m.sha).out || loginOf(m.waiter);
    if (!git("merge", "-q", "--no-edit", "-m", `Merge ${by}'s landing\n\n${TRAILER}`, m.sha).ok && !settled()) {
      must("merge", "--abort");
      console.log(`land: ${loginOf(m.waiter)}'s change conflicts with the batch before it; it lands in its own turn.`);
      continue;
    }
    mine = must("rev-parse", "HEAD");
    taken.push(m);
  }
  return taken;
}

/**
 * Push `sha` to main and delete the batch's places, in one atomic push with a lease on each place, so main moves
 * only with every member still waiting. A renewal renaming a place meanwhile fails it: read again and tried.
 */
function pushBatch(sha: string, taken: readonly Member[]): { ok: true } | { ok: false; gone: boolean; out: string } {
  let out = "";
  for (let i = 0; i < 3; i++) {
    const places = listed(QUEUE) ?? [];
    const refs = taken.map((m) => places.find((p) => waiter(p.ref) === m.waiter && p.sha === m.sha));
    if (refs.some((r) => r === undefined)) return { ok: false, gone: true, out: "" };
    const at = refs.filter((r) => r !== undefined);
    const pushed = git(
      "push", "-q", "--atomic", ...at.map((r) => `--force-with-lease=${r.ref}:${r.sha}`),
      "origin", `${sha}:refs/heads/main`, ...at.map((r) => `:${r.ref}`),
    );
    if (pushed.ok) return { ok: true };
    out = pushed.out;
    // Only a place renamed under it is worth trying again here; a moved main is the loop's to take in.
    const now = listed(QUEUE) ?? [];
    if (at.every((r) => now.some((p) => p.ref === r.ref))) break;
  }
  return { ok: false, gone: false, out };
}

const OWN_ON = ON;
home = OWN_ON === "" ? undefined : OWN_ON.replace(/^refs\/heads\//, "");
/** This run's own change, with main merged in and checked: every batch is built on it. */
let own = mine;
/** Set once githost.ai refused a batch: what's left is this run's own change, alone. */
let alone = false;
for (let i = 0; i < TRIES; i++) {
  // Back on this run's own change, after a batch that didn't land.
  if (ON !== OWN_ON || mine !== own) {
    must("checkout", "-q", home ?? own);
    ON = OWN_ON;
    mine = own;
  }
  must("fetch", "-q", "origin", "main");
  if (!git("merge-base", "--is-ancestor", "origin/main", "HEAD").ok) {
    mergeMain();
    scope = scopeOf();
    if (!(await repoint()) || (await fast()).includes(false)) stop("Main moved while this was checked, and the two fail together.");
    own = mine;
    continue;
  }
  unmoved();
  if (!git("merge-base", "--is-ancestor", PIN, own).ok) stop(`${own.slice(0, 9)} doesn't hold the commit this run began on, ${PIN}.`);
  if (dryRun) {
    console.log(`could land ${own}`);
    process.exit(0);
  }
  // The batch: as many of those waiting as pass together, halving from the back until they do. None: this
  // run's own change, checked already.
  const members = alone ? [] : waiting();
  let n = members.length;
  let taken = build(own, members);
  let tries = 0;
  while (taken.length > 0) {
    // The whole batch, then its first half; then this change alone, already checked (HOLD_S).
    if (tries++ === 2 || Date.now() - heldSince > BATCH_S * 1000) {
      console.log("land: no batch passed in time; landing this change alone, and the others keep their places.");
      taken = build(own, []);
      break;
    }
    scope = scopeOf();
    console.log(`land: checking a batch of ${String(taken.length + 1)}: this, ${taken.map((m) => loginOf(m.waiter)).join(", ")}.`);
    batching = true;
    const passed = (await repoint()) && !(await fast()).includes(false);
    batching = false;
    if (passed) break;
    n = Math.floor(n / 2);
    taken = build(own, members.slice(0, n));
  }
  const sha = mine;
  const before = must("rev-parse", "origin/main");
  const pushed = pushBatch(sha, taken);
  if (pushed.ok) {
    release();
    must("checkout", "-q", home ?? own);
    // Said only of what main is seen to hold: a push git called fine is not yet a landing.
    const holds = git("fetch", "-q", "origin", "main").ok &&
      [PIN, ...taken.map((m) => m.sha)].every((c) => git("merge-base", "--is-ancestor", c, "origin/main").ok);
    if (!holds) stop(`githost.ai took the push of ${sha}, but main doesn't hold all it carried: look at main before running this again.`);
    const others = taken.length === 0 ? "" : `, with ${taken.map((m) => loginOf(m.waiter)).join(", ")}'s`;
    console.log(`landed ${sha}${others}`);
    dropLanded();
    rmSync(LOGS, { recursive: true, force: true });
    process.exit(0);
  }
  // A member that stopped waiting meanwhile: build again without it.
  if (pushed.gone) {
    console.log("land: a change in the batch stopped waiting; building it again without it.");
    continue;
  }
  // Only a race is worth another try. A refusal while main stood still (a hook such as .githost/register.ts,
  // a grant, a rule) says why in git's words, and trying again can't change it (hooks-flows, 2026-12-16).
  must("fetch", "-q", "origin", "main");
  const moved = git("log", "--format=  %h %an %s", `${before}..origin/main`).out;
  // A connection githost.ai dropped mid-push (an engine object reset by a deploy, runner-reliable 2026-12-16)
  // is the one refusal worth another try while main stands still.
  const dropped = /unpack failed: io:|connection reset|pack was cut short|early EOF|HTTP 50[234]/i.test(pushed.out);
  // A batch refused (a member's change its holder's grant can't push, a hook on its paths): this run's own
  // change goes alone, and the members keep their places and their turns. Never the reason to stop a run.
  if (moved === "" && !dropped && taken.length > 0) {
    console.log(`githost.ai refused the batch; landing this change alone, the others keep their places:\n${pushed.out}`);
    alone = true;
    continue;
  }
  if (moved === "" && !dropped) stop(`githost.ai refused the push:\n${pushed.out}`);
  if (moved === "") {
    console.log(`githost.ai dropped the push (try ${String(i + 1)} of ${String(TRIES)}); trying again:\n${pushed.out}`);
    await pause(20_000);
    continue;
  }
  console.log(`main moved meanwhile, though this held the lock (try ${String(i + 1)} of ${String(TRIES)}):\n${moved}`);
}
stop(`Main kept moving through ${String(TRIES)} tries, though this held the lock; who moved it is printed above.`);
