#!/usr/bin/env node
// Interleaved start-ups (A B A B …) of `pnpm acceptance:serve` in two githost checkouts, each with
// GITHOST_PREBUILT=<checkout>/prebin (no build). Every output line is timestamped from the spawn;
// the times of the steps serve and wrangler print are pulled out, then the serve gets SIGTERM as
// soon as it prints "ready". Each run is wrapped in bounded.sh, one serve at a time.
//
//   node startup-ab.ts <bounded.sh> <out dir> <rounds> <labelA>=<checkoutA> <labelB>=<checkoutB>
//
// Writes <out>/<label>-<n>.startup.log (timestamped lines) and prints one row per run. (plat-record, 2026-12-14)
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { loadavg } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const [bounded, out, roundsArg, ...sides] = process.argv.slice(2);
if (bounded === undefined || out === undefined || roundsArg === undefined || sides.length < 2) {
  console.error("usage: startup-ab.ts <bounded.sh> <out> <rounds> <label>=<checkout> …");
  process.exit(2);
}
mkdirSync(out, { recursive: true });

/** Step name → the first line matching it. Order is the order serve normally prints them. */
const STEPS: [string, RegExp][] = [
  ["gateway", /\[serve\] starting the gateway/],
  ["engine", /\[serve\] engine on/],
  ["bindings", /has access to the following bindings/],
  ["bundled", /Total \(\d+ modules\)/],
  ["starting", /Starting local server/],
  ["up", /\[wrangler:info\] up on http/],
  ["healthz", /GET \/healthz \d+/],
  ["ready", /\bready on http/],
];

function freePort(): Promise<number> {
  return new Promise((resolve) => {
    const s = createServer();
    s.listen(0, "127.0.0.1", () => {
      const a = s.address();
      const port = typeof a === "object" && a !== null ? a.port : 0;
      s.close(() => resolve(port));
    });
  });
}

async function once(dir: string, log: string): Promise<Record<string, number | string>> {
  const port = await freePort();
  const t0 = performance.now();
  const c = spawn(bounded!, ["600", "pnpm", "acceptance:serve"], {
    cwd: dir,
    env: {
      ...process.env,
      PORT: String(port),
      ACCEPTANCE_TOKEN: "startup-ab",
      GITHOST_PREBUILT: join(dir, "prebin"),
    },
  });
  const at: Record<string, number | string> = {};
  const lines: string[] = [];
  const onLine = (l: string) => {
    const ms = Math.round(performance.now() - t0);
    lines.push(`${String(ms).padStart(7)} ${l}`);
    for (const [name, re] of STEPS) if (at[name] === undefined && re.test(l)) at[name] = ms;
    const h = /GET \/healthz \d+ [^(]*\((\d+)ms\)/.exec(l);
    if (h !== null && at.healthzMs === undefined) at.healthzMs = Number(h[1]);
    if (/\bready on http/.test(l)) c.kill("SIGTERM");
  };
  createInterface({ input: c.stdout }).on("line", onLine);
  createInterface({ input: c.stderr }).on("line", onLine);
  const code = await new Promise<number>((r) => c.on("exit", (n) => r(n ?? 1)));
  at.exit = Math.round(performance.now() - t0);
  at.code = code;
  writeFileSync(log, lines.join("\n") + "\n");
  return at;
}

const runs = sides.map((s) => {
  const [label, dir] = s.split("=") as [string, string];
  return { label, dir };
});
for (let n = 1; n <= Number(roundsArg); n++) {
  for (const r of runs) {
    const l0 = loadavg()[0]!.toFixed(0);
    const at = await once(r.dir, join(out, `${r.label}-${n}.startup.log`));
    const steps = STEPS.map(([k]) => `${k}=${at[k] ?? "-"}`).join(" ");
    console.log(
      `${r.label}-${n}: load ${l0}→${loadavg()[0]!.toFixed(0)} ${steps} healthzMs=${at.healthzMs ?? "-"} exit=${at.exit}(${at.code})`,
    );
  }
}
