// Time githost's `pnpm install --frozen-lockfile` on a clean checkout, line by line
// (plat-record, 2026-12-13; notebooks/install.md has the method and the numbers).
//
//   node install-timing.ts <checkout> <log> [cold|warm]
//
// Runs `pnpm install --frozen-lockfile --reporter=append-only` in <checkout> and writes every
// output line to <log>, prefixed with the seconds since the install started. Then it prints when
// each phase ended, read from the markers pnpm, cargo and scripts/build.ts print.
// `cold` points CARGO_HOME, the pnpm store and CARGO_TARGET_DIR at empty folders beside <log>, so
// nothing is downloaded or built ahead of time. `warm` (the default) uses the environment as it is.
// GITHOST_BIN_CACHE is always unset: a person setting up githost has none.
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";

const [checkoutArg, logArg, modeArg = "warm"] = process.argv.slice(2);
if (checkoutArg === undefined || logArg === undefined)
  throw new Error("usage: install-timing.ts <checkout> <log> [cold|warm]");
if (modeArg !== "cold" && modeArg !== "warm")
  throw new Error(`mode is cold or warm, not ${modeArg}`);
const checkout = resolve(checkoutArg);
const logPath = resolve(logArg);

const env: NodeJS.ProcessEnv = { ...process.env };
delete env.GITHOST_BIN_CACHE;
const args = ["install", "--frozen-lockfile", "--reporter=append-only"];
if (modeArg === "cold") {
  const fresh = (name: string): string => {
    const d = join(dirname(logPath), name);
    rmSync(d, { recursive: true, force: true });
    mkdirSync(d, { recursive: true });
    return d;
  };
  env.CARGO_HOME = fresh("cold-cargo-home");
  env.CARGO_TARGET_DIR = fresh("cold-target");
  args.push(`--store-dir=${fresh("cold-pnpm-store")}`);
  env.npm_config_cache = fresh("cold-npm-cache");
}

const out = createWriteStream(logPath);
const t0 = performance.now();
const secs = (): string => ((performance.now() - t0) / 1000).toFixed(1);
const lines: { t: number; line: string }[] = [];
const take = (line: string): void => {
  lines.push({ t: (performance.now() - t0) / 1000, line });
  out.write(`${secs().padStart(7)} ${line}\n`);
};

const child = spawn("pnpm", args, {
  cwd: checkout,
  env,
  stdio: ["ignore", "pipe", "pipe"],
});
if (child.stdout === null || child.stderr === null)
  throw new Error("pnpm's output is piped");
createInterface({ input: child.stdout }).on("line", take);
createInterface({ input: child.stderr }).on("line", take);
const code = await new Promise<number | null>((done) =>
  child.on("close", done),
);
const total = (performance.now() - t0) / 1000;
out.end();

/** When the last line matching `re` came, or undefined if none did. */
const last = (re: RegExp): number | undefined =>
  lines.findLast((l) => re.test(l.line))?.t;
const first = (re: RegExp): number | undefined =>
  lines.find((l) => re.test(l.line))?.t;
const marks: [string, number | undefined][] = [
  ["postinstall starts", first(/postinstall/)],
  ["cargo fetch: first crate downloaded", first(/Downloaded /)],
  ["prebuild starts (first [build]/[cargo] line)", first(/\[(build|cargo|wasm)\]/)],
  ["engine binary", last(/githost-engine (built|up to date)/)],
  ["runner binary", last(/githost-runner (built|up to date)/)],
  ["native engine + runner done", last(/native engine \+ runner/)],
  ["wasm done", last(/\[build\] wasm /)],
  ["web done", last(/\[build\] web/)],
  ["views done", last(/\[build\] views?/)],
];
console.log(`mode ${modeArg}, exit ${String(code)}, total ${total.toFixed(1)}s`);
for (const [name, t] of marks)
  console.log(`${(t === undefined ? "-" : t.toFixed(1)).padStart(7)}  ${name}`);
