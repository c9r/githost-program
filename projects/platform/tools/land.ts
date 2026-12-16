#!/usr/bin/env node
// Land the branch you're on onto githost's main: merge main in, check what the change reaches, push.
//
//   node <program clone>/projects/platform/tools/land.ts [--all] [--dry-run]     (inside your githost clone)
//
// - The tree must be clean, and what you want to land committed.
// - Main is merged in first. A conflict in tests/parity's `system:` and `anchor:` lines only is settled
//   here, since scripts/parity-repoint.ts writes those again; any other conflict is left for you.
// - Checked: the types of every package the change touches, and of the packages that depend on them
//   (pnpm's `...[origin/main]`), web's .astro pages included; the root's types; the parity record; the
//   changed files' format; when crates/ changed, `cargo clippy --workspace --all-targets -D warnings`; and the whole
//   repository's lint (oxlint's type-aware rules can fail a file the change didn't touch; ~30 s).
// - Not checked here: tests. Run the ones your change reaches before you land; you know which they are.
//   With --all, every suite the change reaches runs too, with the Workers' config and, when crates/
//   changed, the Rust workspace. platform-lead runs that on main's tip for everyone, one at a time, and
//   takes what fails to whoever landed it: the machine can't carry a full run for every landing.
// - Pushed without force. When main moved meanwhile, main is merged in again and the parity record, the
//   lint and every type check are run again before the next try (two changes that pass alone can fail
//   together, and a broken main stops everyone's landing). Tests aren't rerun: the suites on main's tip
//   catch what only they can.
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

function must(...args: string[]): string {
  const r = git(...args);
  if (!r.ok) stop(`git ${args[0] ?? ""} failed:\n${r.out}`);
  return r.out;
}

function stop(why: string): never {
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

/** Merge main in, settling the parity record's moved lines; stops on any other conflict. */
function mergeMain(): void {
  must("fetch", "-q", "origin", "main");
  if (git("merge-base", "--is-ancestor", "origin/main", "HEAD").ok) return;
  if (git("merge", "-q", "--no-edit", "-m", `Merge main\n\n${TRAILER}`, "origin/main").ok) return;
  const files = must("diff", "--name-only", "--diff-filter=U").split("\n").filter((f) => f !== "");
  const moved = files.length > 0 && files.every((f) => {
    if (!f.startsWith("tests/parity/")) return false;
    for (const [, ours = "", theirs = ""] of readFileSync(f, "utf8").matchAll(CONFLICT))
      if ((ours + theirs).split("\n").some((l) => !/^\s*((system|anchor):|$)/.test(l))) return false;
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
  if (git("push", "-q", "origin", "HEAD:main").ok) {
    console.log(`landed ${sha}`);
    process.exit(0);
  }
}
stop(`Main kept moving through ${String(TRIES)} tries; run it again.`);
