#!/usr/bin/env node
// Wait for a turn on this machine, then run something heavy: a suite, a serve, a build.
//
//   node <program clone>/projects/platform/tools/turn.ts [--first] -- <command> [args...]
//   node <program clone>/projects/platform/tools/turn.ts --list
//
// A few turns run at once (four, or the number in the cache's turns-at-once); the rest wait in the order they asked. One run of yours at a time:
// chain what belongs together in one command (`sh -c "a && b"`), so a serve and the checks on it
// take one turn. --first goes ahead of those waiting, never of those running; it's for what decides a
// deploy.
//
// A turn is a file in the program's shared cache, named by when it was asked for (0-, or 1- without
// --first), renamed r- once it runs, and kept fresh while its owner lives. One not touched for STALE is
// an owner that died: it no longer counts, so nothing has to be released by hand, and nobody has to say
// when the machine is free. Its place is kept for KEPT, for the same agent's next ask, so a restart of
// the platform, which ends every run and every wait, doesn't send everyone to the back.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { availableParallelism, constants } from "node:os";
import { join } from "node:path";

const BEAT = 5_000;
const STALE = 90_000;
const KEPT = 3_600_000;

const cache = process.env.CARGO_HOME;
if (cache === undefined) throw new Error("turn: CARGO_HOME isn't set, so the shared cache can't be found");
const cacheDir: string = cache;
const DIR = join(cacheDir, "..", "turns");
mkdirSync(DIR, { recursive: true });

/** How many run at once: lowered while something that measures time needs the machine quieter. */
function atOnce(): number {
  try {
    return Number(readFileSync(join(cacheDir, "..", "turns-at-once"), "utf8"));
  } catch {
    return 4;
  }
}

/** Who asks: the agent whose folder this runs in. */
const who = /\/agents\/([^/]+)\//.exec(process.cwd() + "/")?.[1] ?? "unknown";

/** The live turns: those waiting, first to last, then those running. */
function turns(): string[] {
  const live: string[] = [];
  for (const name of readdirSync(DIR).sort()) {
    const path = join(DIR, name);
    const touched = statSync(path, { throwIfNoEntry: false })?.mtimeMs;
    if (touched === undefined) continue;
    const silent = Date.now() - touched;
    if (silent > KEPT) rmSync(path, { force: true });
    else if (silent <= STALE) live.push(name);
  }
  return live;
}

const isRunning = (name: string): boolean => name.startsWith("r-");

const args = process.argv.slice(2);
if (args[0] === "--list") {
  const live = turns();
  for (const name of live.filter(isRunning)) console.log(`running  ${name.slice(2)}`);
  for (const name of live.filter((name) => !isRunning(name)))
    console.log(`waiting  ${name.slice(2)}${name.startsWith("0-") ? "  --first" : ""}`);
  process.exit(0);
}
const at = args.indexOf("--");
const [command, ...rest] = at < 0 ? [] : args.slice(at + 1);
if (command === undefined) {
  console.error("usage: turn.ts [--first] -- <command> [args...]   |   turn.ts --list");
  process.exit(2);
}

const first = args.slice(0, at).includes("--first");

/** When this ask counts from: now, or when my oldest run or wait that was cut off was asked for. */
function asOf(): string {
  const live = new Set(turns());
  const lost = readdirSync(DIR)
    .filter((name) => !live.has(name) && /^[01r]-[^Z]+Z-(.+)-\d+$/.exec(name)?.[1] === who)
    // A place that went first is taken up only by an ask that goes first.
    .filter((name) => first || !name.startsWith("0-"))
    .sort((a, b) => (a.slice(2) < b.slice(2) ? -1 : 1))[0];
  if (lost === undefined) return new Date().toISOString().replace(/[:.]/g, "-");
  rmSync(join(DIR, lost), { force: true });
  console.error("turn: taking up the place of one of yours that was cut off");
  return lost.slice(2, lost.indexOf("Z-") + 1);
}

const mine = `${first ? "0" : "1"}-${asOf()}-${who}-${String(process.pid)}`;
let path = join(DIR, mine);
writeFileSync(path, "");
const beat = setInterval(() => {
  // Written again if it was cleared while this process was held up.
  try {
    utimesSync(path, new Date(), new Date());
  } catch {
    writeFileSync(path, "");
  }
}, BEAT);
const leave = (): void => {
  clearInterval(beat);
  rmSync(path, { force: true });
};
process.on("exit", leave);

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const asked = Date.now();
// Those who asked in the same moment have their files down by then, so the order is settled.
await wait(1_500);
for (let said = -1; ; ) {
  const live = turns();
  // Those waiting sort ahead of those running, so this is how many wait before me.
  const ahead = live.indexOf(mine);
  // The first in line takes the free place, the second waits for the next: they can't take the same one.
  if (ahead >= 0 && live.filter(isRunning).length + ahead < atOnce()) break;
  if (ahead !== said) console.error(`turn: waiting, number ${String(ahead + 1)} in line`);
  said = ahead;
  await wait(2_000);
}
const running = join(DIR, `r-${mine.slice(2)}`);
renameSync(path, running);
path = running;
console.error(`turn: ${who} runs, after ${String(Math.round((Date.now() - asked) / 1000))} s`);

// Vitest, cargo and Rust's tests each start one worker per core, so four turns ask for four machines.
// Each turn gets its share instead, unless its owner has said otherwise.
const share = String(Math.max(2, Math.floor(availableParallelism() / atOnce())));
const child = spawn(command, rest, {
  stdio: "inherit",
  // GITHOST_TURN_HELD: githost's own gate and serve (scripts/turns.ts) share this queue, and take no
  // turn of their own inside this one, so `turn.ts -- pnpm gate:quick` can't wait on itself.
  env: { VITEST_MAX_WORKERS: share, CARGO_BUILD_JOBS: share, RUST_TEST_THREADS: share, ...process.env, GITHOST_TURN_HELD: "1" },
});
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.on(signal, () => child.kill(signal));
child.on("error", (error) => {
  console.error(`turn: ${error.message}`);
  process.exit(127);
});
child.on("exit", (code, signal) => {
  process.exit(code ?? (signal === null ? 1 : 128 + constants.signals[signal]));
});
