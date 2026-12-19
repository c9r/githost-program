#!/usr/bin/env node
// githost main's whole web suite, on GitHub, for two things a change's own checks leave to it:
// - Its failures, each with the pages its check requests and who last changed each page, so whoever runs this can
//   send it on. A change's web checks run only the checks of the pages it reaches, and the subrequests check's
//   whole-suite rules (every page requested) only hold in a whole run, so a break between them is found here.
// - tests/web/pages.json, the map of which checks request each page that a change's web checks are chosen from.
//   A stale map sends a change to the whole suite or, worse, misses a check that has started requesting its page.
//   Where this run's map differs from main's, it's landed (land.ts --away) on a branch of its own.
//
//   node <program clone>/projects/platform/tools/web-watch.ts            inside a githost clone, on a clean tree
//   node <program clone>/projects/platform/tools/web-watch.ts --no-land  the report alone
//
// gate-green runs it every few hours; anyone may. It switches the clone to a branch of its own while it lands.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const MAIN_URL = process.env.AWAY_MAIN ?? "http://127.0.0.1:7711/git/githost.git";
const AWAY_TS = join(process.env.CARGO_HOME ?? "", "..", "away.ts");
const LAND_TS = join(dirname(new URL(import.meta.url).pathname), "land.ts");
const PAGES = "tests/web/pages.json";
const land = !process.argv.includes("--no-land");

function run(cmd: string, args: readonly string[], env: Record<string, string> = {}): { ok: boolean; out: string } {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, ...env } });
  return { ok: r.status === 0, out: `${r.stdout}${r.stderr}`.trim() };
}
function stop(why: string): never {
  console.error(`web-watch: ${why}`);
  process.exit(2);
}
const git = (...args: string[]): string => {
  const r = run("git", args, { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "gc.auto", GIT_CONFIG_VALUE_0: "0" });
  if (!r.ok) stop(`git ${args[0] ?? ""} failed:\n${r.out}`);
  return r.out;
};

if (git("status", "--porcelain", "--untracked-files=no") !== "") stop("the clone has changes; commit or stash them first.");
git("fetch", "-q", "--refmap=", "--no-write-fetch-head", MAIN_URL, "+refs/heads/main:refs/web-watch/main");
const main = git("rev-parse", "refs/web-watch/main");
console.log(`web-watch: main ${main.slice(0, 10)}'s whole web suite, on GitHub`);

// The map is written only by a whole run, and a failing one still writes it. Written to a file and printed after the
// suite: gate.ts shortens a failing suite's output, which cut a map printed inside it. The command's exit is the suite's.
const away = run(process.execPath, [
  AWAY_TS,
  "--logs",
  "--keep",
  "--ref",
  main,
  "--",
  "s=0; WEB_PAGES=\"$PWD/web-pages.json\" node scripts/gate.ts --only web || s=$?; echo '--- tests/web/pages.json'; cat web-pages.json; echo '--- end'; exit $s",
]);
console.log(away.out.split("\n").filter((l) => /^(ok|FAIL|away: https)/.test(l)).join("\n"));
const logPath = /\s(\/\S+\.log)\s*$/m.exec(away.out)?.[1];
if (logPath === undefined) stop(`no log from the run:\n${away.out}`);
// GitHub's log: each line after a timestamp.
const lines = readFileSync(logPath, "utf8").split("\n").map((l) => l.replace(/^\S+Z /, ""));

// The failures, once each: "FAIL <check>: <why>", whole (a check's name holds colons too).
const failLines = [...new Set(lines.filter((l) => l.startsWith("FAIL ")))];

// The map, between its markers (the last pair: the command's own echo may hold the first).
const begin = lines.lastIndexOf("--- tests/web/pages.json");
const end = lines.indexOf("--- end", begin);
const fresh = begin >= 0 && end > begin ? (JSON.parse(lines.slice(begin + 1, end).join("\n")) as Record<string, string[]>) : undefined;
const kept = JSON.parse(git("show", `${main}:${PAGES}`)) as Record<string, string[]>;
const map = fresh ?? kept;

const pagesOf = (check: string): string[] => Object.keys(map).filter((p) => map[p]?.includes(check));
// Each failure's check: the longest name the map knows that the line begins with, else up to its first colon.
const known = [...new Set(Object.values(map).flat())].sort((a, b) => b.length - a.length);
const failed = new Map<string, string>();
for (const l of failLines) {
  const body = l.slice("FAIL ".length);
  const name = known.find((n) => body.startsWith(`${n}: `)) ?? body.split(": ")[0] ?? body;
  if (!failed.has(name)) failed.set(name, body.slice(name.length + 2));
}
const lastBy = (page: string): string => {
  const at = join("apps/web/src/pages", page);
  return run("git", ["log", "-1", "--format=%an, %ar", main, "--", at]).out || "nobody (not a page file)";
};
if (failed.size === 0) console.log("web-watch: every web check passed");
// For land.ts: a web check that fails on main as well is reported in a landing, not held against it.
writeFileSync(join(dirname(AWAY_TS), "web-reds.json"), `${JSON.stringify({ main, at: new Date().toISOString(), failing: failLines }, null, 2)}\n`);
for (const [check, why] of failed) {
  console.log(`\nFAIL ${check}\n     ${why.slice(0, 400)}`);
  for (const p of pagesOf(check).slice(0, 8)) console.log(`     ${p}: last changed by ${lastBy(p)}`);
}

if (fresh === undefined) {
  console.log("\nweb-watch: the run printed no map (it ended early), so tests/web/pages.json stays as it is");
  process.exit(failed.size > 0 ? 1 : 0);
}
const same = JSON.stringify(fresh) === JSON.stringify(kept);
const moved = Object.keys({ ...fresh, ...kept }).filter((p) => JSON.stringify(fresh[p]) !== JSON.stringify(kept[p]));
console.log(`\nweb-watch: tests/web/pages.json ${same ? "matches this run" : `differs in ${String(moved.length)} pages`}`);
if (!same && land) {
  const branch = `chore/web-pages-${main.slice(0, 10)}`;
  git("checkout", "-q", "-B", branch, main);
  writeFileSync(PAGES, `${JSON.stringify(fresh, null, 2)}\n`);
  // As whoever runs this: the clone's git identity, or GIT_AUTHOR_NAME and the like.
  git("commit", "-q", "-m",
    `tests/web/pages.json: as main's whole web run at ${main.slice(0, 10)} requested them\n\n${String(moved.length)} pages changed which checks request them.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, "--", PAGES);
  const landed = spawnSync(process.execPath, [LAND_TS, "--away", "--tests", "none"], { stdio: "inherit" });
  console.log(landed.status === 0 ? "web-watch: the map landed" : "web-watch: landing the map failed; see above");
}
process.exit(failed.size > 0 ? 1 : 0);
