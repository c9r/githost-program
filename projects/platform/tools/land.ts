#!/usr/bin/env node
// Land the branch you're on onto githost's main: merge main in, check what the change bears on, push.
//
//   node <program clone>/projects/platform/tools/land.ts [--tests "<command>"]... [--away] [--dry-run]     (inside your githost clone)
//
// It isn't the only way in. When GitHub's run of what your change bears on is green on a recent main, a plain
// fast-forward push does the same; run scripts/parity-repoint.ts first, which this does for you.
//
// - The tree must be clean, and what you want to land committed.
// - Main is merged in first. A conflict in tests/parity's `system:` and `anchor:` lines only is settled
//   here, since scripts/parity-repoint.ts writes those again, and so is one where the two sides differ
//   only in a pointer's line number (`apps/x/y.ts:2132` against `...:2067`, line for line): main's side
//   is taken and the repoint rewrites it, failing on any row it can't read again. Any other conflict is
//   left for you.
// - Checked: the source scans (`gate.ts --preflight`), the parity record, and githost's own check of a change
//   (scripts/check.ts, which a pull request runs too): format and lint of the files it touches, types of the
//   packages it touches and of those that import them, and the tests that bear on it. A couple of minutes.
//   `node scripts/check.ts --list` says what it would run.
// - To choose the tests yourself, --tests: repeat it, or `--tests none`. The rest of the check still runs.
// - --away: the check (and your --tests) run on GitHub with away.ts, on the exact commit this would push, instead of
//   here; the scans and the parity record still run here, as they're light. For when this machine is loaded.
//   A run on any other commit doesn't count. The look at the types after main moves stays here: it takes seconds.
// - It runs no suite that serves githost, and no test it can't see a link to. Every suite runs on main's tip on
//   GitHub, nobody waiting on it, and a red there is fixed on main (gate-green watches it).
// - Nobody waits in line. When main moved meanwhile, this merges it in, checks the types of the exact commit it
//   will push, and pushes. Types are a whole-program check: two changes that touch no file in common can still
//   break them together (a message type one adds, a dispatch the other makes exhaustive), so every move that
//   changed code is checked, however many came before. Main moving faster than that check means trying again
//   (for up to CATCHING_UP_MS), never pushing unchecked. What the types can't see two changes break together is found by the
//   check of each push to main and by main's full run.
// - What passed is remembered for a day. Stopped halfway (a restart, a signal), run it again on the branch as it left
//   it, with the same --tests or `--tests none`, and it goes on from there.
// - Your branch stays on githost, if you pushed it: branches are kept until the repository's older history is settled.
//
// Logs: $TMPDIR/land/. Exit 0 only when it's on main (or, with --dry-run, when it could be).
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

/**
 * How long this keeps merging main and pushing again before it gives up. A time, not a count: each look at the types
 * takes about a minute, and with main this busy a count of 8 ran out on changes nobody else touched (own-runner,
 * runner-download); a look that fast just tries again.
 */
const CATCHING_UP_MS = 60 * 60_000;
/** How long one check may run before it's taken as hung: well past the slowest, so only a hang reaches it. */
const CEILING_MS = 30 * 60_000;
/** This run's logs, a folder of its own: kept when it stops, to be read; removed when it lands; swept after a day. */
const LAND_LOGS = join(tmpdir(), "land");
const LOGS = join(LAND_LOGS, randomUUID().slice(0, 8));
const LOGS_KEPT_MS = 24 * 3600 * 1000;
const TRAILER = "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>";

const argv = process.argv.slice(2);
/** `--tests "<command>"`, each one: the tests its author chose, run instead of those scripts/check.ts would. */
const chosen = argv.flatMap((a, i) => (a === "--tests" ? [(argv[i + 1] ?? "").trim()] : []));
const dryRun = argv.includes("--dry-run");
/** The check runs on GitHub (away.ts), on the commit this would push. */
const away = argv.includes("--away");
const AWAY_TS = join(process.env.CARGO_HOME ?? "", "..", "away.ts");
if (away && (process.env.CARGO_HOME === undefined || !existsSync(AWAY_TS))) {
  console.error("land: --away needs away.ts at $CARGO_HOME/../away.ts");
  process.exit(2);
}
/** How long a check on GitHub may take, its wait for a machine included. */
const AWAY_CEILING_MS = 75 * 60_000;

function git(...args: string[]): { ok: boolean; out: string } {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
  return { ok: r.status === 0, out: (r.stdout + r.stderr).trim() };
}

function must(...args: string[]): string {
  const r = git(...args);
  if (!r.ok) stop(`git ${args[0] ?? ""} failed:\n${r.out}`);
  return r.out;
}

function stop(why: string): never {
  console.error(`land: not landed. ${why}`);
  process.exit(1);
}

// The checks change as main needs them, and a stale copy lands what the current one would stop. So this run is
// project/platform's current land.ts, always: a copy that isn't runs the current one in its place, and one that
// can't tell stops. LAND_PROGRAM names the program clone to a current copy run in a stale one's place.
{
  const self = new URL(import.meta.url).pathname;
  const top = process.env.LAND_PROGRAM ?? git("-C", dirname(self), "rev-parse", "--show-toplevel").out;
  // Two runs may fetch into one program clone at once, and git refuses the second while the first holds its lock.
  let fetched = false;
  for (let i = 0; i < 5 && top !== "" && !fetched; i++) {
    if (i > 0) await new Promise((done) => setTimeout(done, 1000 + Math.random() * 1000));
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
    if (process.env.LAND_PROGRAM !== undefined) stop("project/platform's land.ts moved while this started; run it again.");
    const current = join(tmpdir(), `land-${kept.out.slice(0, 12)}.ts`);
    // stdout alone: a fetch's `remote:` banner arrives on stderr, and mustn't be written into the file.
    const shown = spawnSync("git", ["-C", top, "show", "FETCH_HEAD:projects/platform/tools/land.ts"], {
      encoding: "utf8",
      maxBuffer: 1 << 28,
    });
    if (shown.status !== 0) stop(`git show failed:\n${shown.stderr.trim()}`);
    writeFileSync(current, shown.stdout);
    console.log(`land: this copy isn't project/platform's current land.ts; running that one (${current}).`);
    // A signal to this copy goes on to the current one, which also ends itself once this copy is gone (below).
    const child = spawn(process.execPath, [current, ...argv], {
      stdio: "inherit",
      env: { ...process.env, LAND_PROGRAM: top, LAND_PARENT: String(process.pid) },
    });
    for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => child.kill(signal));
    process.exit(await new Promise<number>((done) => child.on("exit", (c, sig) => done(c ?? (sig === null ? 1 : 130)))));
  }
}

// Read only once this is the current copy: an older one would refuse an option the current one has.
const unknown = argv.filter((a, i) => a !== "--dry-run" && a !== "--away" && a !== "--tests" && argv[i - 1] !== "--tests");
const noTests = chosen.some((c) => c === "" || c.startsWith("--"));
if (unknown.length > 0 || noTests) {
  // Landing is no answer to a mistyped flag, or to --help.
  console.error(
    `land: ${noTests ? '--tests needs a command, or "none"' : `no such option: ${unknown.join(" ")}`}\n` +
      `usage, inside your githost clone: land.ts [--tests "<command>"]... [--away] [--dry-run]`,
  );
  process.exit(2);
}

/**
 * Main's tip as this run last read it, by a ref of its own and not origin/main: another fetch in the same clone
 * moves that one under a run, or holds its lock just when this wants it. One trip to the server each time: under
 * load each has taken 15 to 45 s, most of a landing.
 */
let main = "";
const MAIN = `refs/landing-main/${LOGS.slice(-8)}`;
function readMain(): void {
  must("fetch", "-q", "--refmap=", "--no-write-fetch-head", "origin", `+refs/heads/main:${MAIN}`);
  main = must("rev-parse", MAIN);
}
process.on("exit", () => git("update-ref", "-d", MAIN));

/** The check running now, if any: a process group of its own, ended whole with this run. */
let running: ChildProcess | undefined;
function end(signal: "SIGTERM" | "SIGKILL"): void {
  if (running?.pid === undefined) return;
  try {
    process.kill(-running.pid, signal);
  } catch {
    // already gone
  }
}
function quit(): never {
  end("SIGKILL");
  process.exit(130);
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, quit);
// Run in a stale copy's place: once that copy is gone, so is whoever started this, and main mustn't move for nobody.
const parent = Number(process.env.LAND_PARENT ?? 0);
function orphaned(): void {
  if (!(parent > 0)) return;
  try {
    process.kill(parent, 0);
  } catch {
    console.log("land: the copy that started this run is gone; stopping.");
    quit();
  }
}
setInterval(orphaned, 5000).unref();

/** Run one check with its output in a log; say how it went, and how long it took. */
/** How often a running check looks at main for a commit this change can't merge with. */
const WATCH_MS = 2 * 60_000;
/**
 * The files where main, as it is now, conflicts with this change (the parity record's aside, which a merge settles):
 * empty where it merges, or hasn't moved. Read with merge-tree, so nothing here changes.
 */
function clashes(): { at: string; files: string[] } {
  const ahead = `${MAIN}-ahead`;
  if (!git("fetch", "-q", "--refmap=", "--no-write-fetch-head", "origin", `+refs/heads/main:${ahead}`).ok) return { at: "", files: [] };
  const at = git("rev-parse", ahead).out;
  if (at === main) return { at, files: [] };
  const r = git("merge-tree", "--write-tree", "--name-only", "HEAD", ahead);
  if (r.ok) return { at, files: [] };
  const files = (r.out.split("\n\n")[0] ?? "").split("\n").slice(1).filter((f) => f !== "" && !f.startsWith("tests/parity/"));
  return { at, files: [...new Set(files)] };
}
process.on("exit", () => git("update-ref", "-d", `${MAIN}-ahead`));

async function check(
  name: string,
  cmd: string,
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
  ceilingMs = CEILING_MS,
): Promise<boolean> {
  orphaned();
  const log = join(LOGS, `${name}.log`);
  const fd = openSync(log, "w");
  const began = Date.now();
  let hung = false;
  // A check that would pass on a merge main has since made impossible is time spent for nothing (own-runner's
  // computer-conditions: 13 minutes on GitHub, then the conflict): look now and then, and stop at once.
  let clash: { at: string; files: string[] } | undefined;
  const watch = setInterval(() => {
    const c = clashes();
    if (c.files.length === 0) return;
    clash = c;
    end("SIGKILL");
  }, WATCH_MS);
  const status = await new Promise<number>((done) => {
    const child = spawn(cmd, args, { stdio: ["ignore", fd, fd], env: { ...process.env, ...env }, detached: true });
    running = child;
    const ceiling = setTimeout(() => {
      hung = true;
      end("SIGKILL");
    }, ceilingMs);
    const over = (code: number): void => {
      clearTimeout(ceiling);
      // What it started and left behind (a test runner's workers) goes with it.
      end("SIGKILL");
      running = undefined;
      done(code);
    };
    child.on("exit", (c) => over(c ?? 1));
    child.on("error", () => over(127));
  });
  clearInterval(watch);
  closeSync(fd);
  if (clash !== undefined)
    stop(
      `Main moved to ${clash.at.slice(0, 9)} while ${name} ran, and conflicts with your change; it was stopped. Merge origin/main yourself, then run this again:\n  ${clash.files.join("\n  ")}`,
    );
  const took = `${String(Math.round((Date.now() - began) / 1000))} s`;
  if (hung) {
    console.log(`HUNG ${name}  ${log}\n     ended after ${took}: that says nothing about your change yet; run this again`);
    return false;
  }
  console.log(`${status === 0 ? "ok  " : "FAIL"} ${name} ${took}${status === 0 ? "" : `  ${log}`}`);
  if (status !== 0) console.log(failures(readFileSync(log, "utf8")));
  return status === 0;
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
  if (git("merge-base", "--is-ancestor", main, "HEAD").ok) return;
  if (!git("merge", "-q", "--no-edit", "-m", `Merge main\n\n${TRAILER}`, main).ok && !settled()) {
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

process.chdir(must("rev-parse", "--show-toplevel"));
if (!must("remote", "get-url", "origin").endsWith("/githost.git"))
  stop(
    `Run it inside your githost clone, whose origin is the program's server (it pushes main there): origin is ${must("remote", "get-url", "origin")}. ` +
      "To point it there: git remote set-url origin http://127.0.0.1:7711/git/githost.git",
  );
if (must("status", "--porcelain") !== "") stop("The tree isn't clean: commit or drop what's there.");
// What this run lands: the commit checked out now, and nothing else. `mine` follows only this run's own merges and
// repoints, every step that reads or moves HEAD checks it first, the push names the commit, and a landing is
// reported only once main holds the pinned commit.
const PIN = must("rev-parse", "HEAD");
/** The branch this run lands, by its full ref, or "" detached. */
const LANDS = git("symbolic-ref", "-q", "HEAD").out;
let mine = PIN;
/** Stop, pushing nothing, if anything but this run moved HEAD or switched the checkout. */
function unmoved(): void {
  const now = git("rev-parse", "HEAD").out;
  const on = git("symbolic-ref", "-q", "HEAD").out;
  if (now === mine && on === LANDS) return;
  stop(
    `HEAD moved during the run (${LANDS || "detached"} at ${mine.slice(0, 9)}, now ${on || "detached"} at ${now.slice(0, 9)}): ` +
      "another checkout in this clone. Nothing was pushed. Switch nothing here while this runs.",
  );
}
mkdirSync(LOGS, { recursive: true });
for (const e of readdirSync(LAND_LOGS, { withFileTypes: true })) {
  const at = join(LAND_LOGS, e.name);
  if (Date.now() - statSync(at).mtimeMs > LOGS_KEPT_MS) rmSync(at, { recursive: true, force: true });
}

/**
 * The web checks that request the pages this change reaches, as githost's gate plans them (scripts/gate.ts --plan:
 * WEB_FOR, or the whole web suite where a change reaches too many pages or none it can name): none where it reaches
 * no page. Only with --away; here, serving githost for the web suite is what a loaded machine can't spare.
 */
function webChecks(): string[] {
  if (!away) return [];
  const files = changed(`${main}...${mine}`);
  const r = spawnSync(process.execPath, ["scripts/gate.ts", "--plan"], {
    encoding: "utf8",
    maxBuffer: 1 << 26,
    env: { ...process.env, GATE_FILES: files.join(",") },
  });
  const last = r.stdout.trim().split("\n").pop() ?? "";
  if (r.status !== 0 || !last.startsWith("[")) stop(`scripts/gate.ts --plan failed:\n${r.stderr}${r.stdout}`);
  return (JSON.parse(last) as string[]).filter((c) => /--only web\b/.test(c));
}
/**
 * githost's check of the change on HEAD against main: here, or with --away on GitHub, on exactly HEAD's commit.
 * `web`: with it, on machines of their own at the same time, the web checks of the pages the change reaches.
 */
const checked = (flags: readonly string[], web: readonly string[] = []): Promise<boolean> =>
  away
    ? check("check", process.execPath, [AWAY_TS, "--ref", mine, "--", `node scripts/check.ts ${flags.join(" ")}`.trim(), ...web], {}, AWAY_CEILING_MS)
    : check("check", "node", ["scripts/check.ts", ...flags], { GATE_BASE: main });
/** The files a range changes, words aside. */
const changed = (range: string): string[] =>
  must("diff", "--name-only", "--no-renames", range).split("\n").filter((f) => f !== "" && !f.endsWith(".md"));
/** What's left to do for a commit whose checks have passed, so a run that was stopped needn't begin again. */
interface Passed {
  /** The main it was merged with. */
  main: string;
  tests: string[];
  /** Whether the types of the merge with `main` are still to be checked. */
  owed: boolean;
}
const passedAt = (sha: string): string => join(LAND_LOGS, `passed-${sha}.json`);
const remember = (p: Passed): void => writeFileSync(passedAt(mine), JSON.stringify(p));
function remembered(): Passed | undefined {
  try {
    const p = JSON.parse(readFileSync(passedAt(mine), "utf8")) as Passed;
    const same = chosen.join("\n") === p.tests.join("\n") || (chosen.length > 0 && chosen.every((c) => c === "none"));
    return same ? p : undefined;
  } catch {
    return undefined;
  }
}

let tested: string[] = chosen;
/** The look after a merge: the types of the two together, on the commit that would be pushed. */
async function lookAgain(): Promise<void> {
  if (!(await check("install", "pnpm", ["install", "--frozen-lockfile"]))) stop("The install failed; see above.");
  // Here, even with --away: the types alone take seconds here, where a GitHub machine is minutes away in its line,
  // and main moving meanwhile means checking again (projects-list's archive request went round for half an hour).
  if (!(await check("types", "node", ["scripts/check.ts", "--types"], { GATE_BASE: main }))) stop("With main's newest commits merged in, the types don't hold; see above.");
  remember({ main, tests: tested, owed: false });
}
/** Merge in what main gained since `before`, and look again at the types if it changed any code. */
async function catchUp(before: string): Promise<void> {
  // The parity record's pointers move with every change; the repoint settles those and checks the record itself.
  const ours = new Set(changed(`${before}...${mine}`).filter((f) => !f.startsWith("tests/parity/")));
  const moved = changed(`${before}..${main}`);
  const met = moved.filter((f) => ours.has(f));
  mergeMain();
  if (!(await repoint())) stop("With main's newest commits merged in, the parity record doesn't hold; see above.");
  const owed = moved.length > 0;
  remember({ main, tests: tested, owed });
  console.log(
    `land: main moved to ${main.slice(0, 9)}, ` +
      (!owed
        ? "in words alone: pushing"
        : `changing ${String(moved.length)} file${moved.length === 1 ? "" : "s"}` +
          (met.length > 0 ? `, ${met.slice(0, 3).join(", ")}${met.length > 3 ? ` and ${String(met.length - 3)} more` : ""} among this change's` : "") +
          ": checking the types again"),
  );
  if (owed) await lookAgain();
}

readMain();
if (git("merge-base", "--is-ancestor", mine, main).ok) {
  console.log(`landed already: main holds ${mine}`);
  process.exit(0);
}
/** main's web failures in its last whole run, each its whole FAIL line (check and why): web-watch.ts writes them. */
const REDS = join(dirname(AWAY_TS), "web-reds.json");
function mainsReds(): Set<string> {
  try {
    return new Set((JSON.parse(readFileSync(REDS, "utf8")) as { failing: string[] }).failing);
  } catch {
    return new Set();
  }
}
/**
 * Whether the check failed only in web checks that fail on main too: each command away.ts marks FAIL is a web run,
 * and every failure its log names failed the same way (the same line, check and why) in main's last whole run. Those are reported, not this change's to
 * fix: only a check red here and green on main holds a landing back (platform-head, after keys-lead's fix waited).
 */
function onlyMainsReds(): boolean {
  if (!away) return false;
  const failed = readFileSync(join(LOGS, "check.log"), "utf8")
    .split("\n")
    .filter((l) => /^FAIL\s+\d+ s {2}/.test(l));
  if (failed.length === 0) return false;
  const reds = mainsReds();
  const named = new Set<string>();
  for (const line of failed) {
    const log = /\s(\/\S+\.log)\s*$/.exec(line)?.[1];
    if (!/--only web\b/.test(line) || log === undefined) return false;
    const here = readFileSync(log, "utf8")
      .split("\n")
      .map((l) => /^(?:\S+Z )?(FAIL .+)$/.exec(l)?.[1])
      .filter((n): n is string => n !== undefined);
    if (here.length === 0 || here.some((n) => !reds.has(n))) return false;
    for (const n of here) named.add(n);
  }
  console.log(`land: the web checks that failed fail on main too, in its last whole run: ${[...named].join("; ")}. Not this change's; going on.`);
  return true;
}

const before = remembered();
if (before === undefined) {
  mergeMain();
  const quick = [
    await check("install", "pnpm", ["install", "--frozen-lockfile"]),
    await check("preflight", "node", ["scripts/gate.ts", "--preflight"]),
    await repoint(),
    await checked(chosen.length > 0 ? ["--no-tests"] : [], webChecks()),
  ];
  const mainsOnly = quick.slice(0, -1).every(Boolean) && quick.at(-1) === false && onlyMainsReds();
  if (quick.includes(false) && !mainsOnly) stop("A check failed; its log is named above.");
  for (const [i, command] of chosen.filter((c) => c !== "none").entries())
    if (
      !(await (away
        ? check(`tests-${String(i + 1)}`, process.execPath, [AWAY_TS, "--ref", mine, "--", command], {}, AWAY_CEILING_MS)
        : check(`tests-${String(i + 1)}`, "sh", ["-c", command])))
    )
      stop(`Your tests failed: ${command}`);
  unmoved();
  remember({ main, tests: tested, owed: false });
} else {
  console.log(`land: ${mine.slice(0, 9)} passed its checks in an earlier run; going on from there`);
  ({ tests: tested } = before);
  const newest = main;
  if (before.owed) {
    main = before.main;
    await lookAgain();
    main = newest;
  }
  if (newest !== before.main) await catchUp(before.main);
}

const catchingUntil = Date.now() + CATCHING_UP_MS;
let tries = 0;
while (Date.now() < catchingUntil) {
  tries++;
  // The checks ran on the working tree: a checkout switched under them checked something else.
  unmoved();
  const was = main;
  if (!git("merge-base", "--is-ancestor", PIN, mine).ok) stop(`${mine.slice(0, 9)} doesn't hold the commit this run began on, ${PIN}.`);
  if (dryRun) {
    console.log(`could land ${mine}`);
    process.exit(0);
  }
  orphaned();
  const pushed = git("push", "-q", "origin", `${mine}:refs/heads/main`);
  if (!pushed.ok) readMain();
  // Read again on a failure: a connection can drop after githost took the push.
  if (pushed.ok || git("merge-base", "--is-ancestor", mine, main).ok) {
    console.log(`landed ${mine}`);
    rmSync(LOGS, { recursive: true, force: true });
    process.exit(0);
  }
  if (main === was) {
    // Main stood still, so githost refused it (a hook, a grant, a rule), or the connection dropped.
    if (!/unpack failed: io:|connection reset|pack was cut short|early EOF|HTTP 50[234]/i.test(pushed.out)) stop(`githost refused the push:\n${pushed.out}`);
    console.log(`land: the connection dropped; trying again:\n${pushed.out}`);
    await new Promise((done) => setTimeout(done, 15_000));
    continue;
  }
  await catchUp(was);
}
stop(`Main moved through ${String(tries)} tries in an hour. Run this again.`);
