#!/usr/bin/env node
// Wait for a turn on this machine, then run something heavy: a suite, a serve, a build.
//
//   node <program clone>/projects/platform/tools/turn.ts [--first] -- <command> [args...]
//   node <program clone>/projects/platform/tools/turn.ts --list
//
// A few turns run at once (TURNS); the rest wait in the order they asked. One run of yours at a time:
// chain what belongs together in one command (`sh -c "a && b"`), so a serve and the checks on it
// take one turn. --first goes ahead of those waiting; it's for what decides a deploy.
//
// A turn is a file in the program's shared cache, named by when it was asked for, and kept fresh
// while its owner lives. One not touched for STALE is an owner that died, and is cleared away. So
// nothing has to be released by hand, and nobody has to say when the machine is free.
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { constants } from "node:os";
import { join } from "node:path";

const TURNS = 4;
const BEAT = 5_000;
const STALE = 90_000;

const cache = process.env.CARGO_HOME;
if (cache === undefined) throw new Error("turn: CARGO_HOME isn't set, so the shared cache can't be found");
const DIR = join(cache, "..", "turns");
mkdirSync(DIR, { recursive: true });

/** Who asks: the agent whose folder this runs in. */
const who = /\/agents\/([^/]+)\//.exec(process.cwd() + "/")?.[1] ?? "unknown";

/** The live turns, first to last. */
function turns(): string[] {
  const live: string[] = [];
  for (const name of readdirSync(DIR).sort()) {
    const path = join(DIR, name);
    const touched = statSync(path, { throwIfNoEntry: false })?.mtimeMs;
    if (touched === undefined) continue;
    if (Date.now() - touched > STALE) rmSync(path, { force: true });
    else live.push(name);
  }
  return live;
}

const args = process.argv.slice(2);
if (args[0] === "--list") {
  turns().forEach((name, i) => {
    console.log(`${i < TURNS ? "running" : "waiting"}  ${name.slice(2)}`);
  });
  process.exit(0);
}
const at = args.indexOf("--");
const [command, ...rest] = at < 0 ? [] : args.slice(at + 1);
if (command === undefined) {
  console.error("usage: turn.ts [--first] -- <command> [args...]   |   turn.ts --list");
  process.exit(2);
}

const first = args.slice(0, at).includes("--first");
const mine = `${first ? "0" : "1"}-${new Date().toISOString().replace(/[:.]/g, "-")}-${who}-${String(process.pid)}`;
const path = join(DIR, mine);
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
  const place = turns().indexOf(mine);
  if (place >= 0 && place < TURNS) break;
  if (place !== said) console.error(`turn: waiting, number ${String(place - TURNS + 1)} in line`);
  said = place;
  await wait(2_000);
}
console.error(`turn: ${who} runs, after ${String(Math.round((Date.now() - asked) / 1000))} s`);

const child = spawn(command, rest, { stdio: "inherit" });
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.on(signal, () => child.kill(signal));
child.on("error", (error) => {
  console.error(`turn: ${error.message}`);
  process.exit(127);
});
child.on("exit", (code, signal) => {
  process.exit(code ?? (signal === null ? 1 : 128 + constants.signals[signal]));
});
