#!/usr/bin/env node
// Interleaved battery runs (A B A B …) of two githost checkouts, so both see the same machine
// load. Each run is `node tests/battery/run.ts --serve` in its checkout with BATTERY_KEEP=1;
// the run's output and serve.log are copied to <out>/<label>-<n>.{out,serve.log}, the temp
// dir (several GB with the large phase) is removed, and the load average is noted around it.
//
//   node battery-ab.ts <out dir> <rounds> <labelA>=<checkoutA>[@<cargo target>] <labelB>=<checkoutB>[@<cargo target>]
//
// A checkout with a prebin/ (pushbench/batbuild.sh's layout) runs with GITHOST_PREBUILT=<checkout>/prebin.
// BOUNDED=<bounded.sh> wraps each run in it (BOUNDED_SECS, default 1800). Other BATTERY_* flags
// (BATTERY_SKIP_LARGE, BATTERY_LOCK) pass through from the environment.
//
// Summarize with pushbench/batan.ts. (plat-record; prebin and bounded added 2026-12-14)
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";

const [out, roundsArg, ...sides] = process.argv.slice(2);
if (out === undefined || roundsArg === undefined || sides.length < 2) {
  console.error("usage: battery-ab.ts <out> <rounds> <label>=<checkout>[@<target>] …");
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const runs = sides.map((s) => {
  const [label, rest] = s.split("=") as [string, string];
  const [dir, target] = rest.split("@") as [string, string | undefined];
  return { label, dir, target };
});

function run(dir: string, target: string | undefined, log: string): Promise<{ code: number; text: string }> {
  return new Promise((resolve) => {
    const env: NodeJS.ProcessEnv = { ...process.env, BATTERY_KEEP: "1" };
    if (target !== undefined) env.CARGO_TARGET_DIR = target;
    if (existsSync(join(dir, "prebin"))) env.GITHOST_PREBUILT = join(dir, "prebin");
    const cmd = ["node", "tests/battery/run.ts", "--serve"];
    const b = process.env.BOUNDED;
    const argv = b === undefined ? cmd : [b, process.env.BOUNDED_SECS ?? "1800", ...cmd];
    const c = spawn(argv[0]!, argv.slice(1), { cwd: dir, env });
    let text = "";
    c.stdout.on("data", (d: Buffer) => (text += d.toString()));
    c.stderr.on("data", (d: Buffer) => (text += d.toString()));
    c.on("exit", (code) => {
      writeFileSync(log, text);
      resolve({ code: code ?? 1, text });
    });
  });
}

for (let n = 1; n <= Number(roundsArg); n++) {
  for (const r of runs) {
    const base = join(out, `${r.label}-${n}`);
    const before = loadavg()[0]!.toFixed(1);
    const t0 = Date.now();
    const { code, text } = await run(r.dir, r.target, `${base}.out`);
    const secs = ((Date.now() - t0) / 1000).toFixed(0);
    const tmp = /temp dir (\S+)/.exec(text)?.[1];
    if (tmp !== undefined) {
      if (existsSync(join(tmp, "serve.log"))) copyFileSync(join(tmp, "serve.log"), `${base}.serve.log`);
      rmSync(tmp, { recursive: true, force: true });
    }
    const line = `${r.label}-${n}: exit ${code}, ${secs} s, load ${before} → ${loadavg()[0]!.toFixed(1)}`;
    console.log(line);
    writeFileSync(`${base}.meta`, line + "\n");
  }
}
