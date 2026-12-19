#!/usr/bin/env node
// Run a command on this machine, now. There's no line any more.
//
//   node <program clone>/projects/platform/tools/turn.ts [--first] -- <command> [args...]
//
// This used to let a few heavy runs go at once and keep the rest waiting. It's kept only so that commands
// written with it still work: run yours without it. Why the line went (2026-12-18): the load average it was
// meant to hold down is high here whatever the agents do, the operating system shares busy processors better than
// a line kept by hand, and finished work stood waiting behind runs that were themselves waiting for a compile.
import { spawn } from "node:child_process";
import { constants } from "node:os";

const args = process.argv.slice(2);
if (args[0] === "--list") {
  console.log("no line: everything runs when it's asked for");
  process.exit(0);
}
const at = args.indexOf("--");
const [command, ...rest] = at < 0 ? [] : args.slice(at + 1);
if (command === undefined) {
  console.error("usage: turn.ts -- <command> [args...]");
  process.exit(2);
}
// GITHOST_TURN_HELD: githost's gate and serve (scripts/turns.ts) wait for no turn of their own.
const child = spawn(command, rest, { stdio: "inherit", env: { ...process.env, GITHOST_TURN_HELD: "1" } });
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => child.kill(signal));
child.on("error", (error) => {
  console.error(`turn: ${error.message}`);
  process.exit(127);
});
child.on("exit", (code, signal) => {
  process.exit(code ?? (signal === null ? 1 : 128 + constants.signals[signal]));
});
