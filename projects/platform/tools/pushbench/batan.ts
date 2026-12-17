#!/usr/bin/env node
// Per-hop server times of the battery's many-pushes case, from serve.log (wrangler's request
// durations for the many-* repository): the 401 challenge, info/refs, POST git-receive-pack,
// each n / p50 / p90 / mean (wrangler logs no query string, so info/refs also counts the case's
// handful of clones and fetches: n is 225 for 220 pushes), plus the battery's wall per push and serve's start-up from the
// run's output. TypeScript successor of batan.py, for battery-ab.ts's output.
//
//   node batan.ts <out dir>/<label>-<n>.out …   (reads <label>-<n>.serve.log beside it)
//
// (plat-record, 2026-12-14)
import { existsSync, readFileSync } from "node:fs";

const pct = (xs: number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? NaN : s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
};
const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const HOP = /(GET|POST) \/many-[^/]+\.git\/(info\/refs|git-receive-pack)\S* (\d{3}) [^(]*\((\d+)ms\)/;

for (const f of process.argv.slice(2)) {
  const out = readFileSync(f, "utf8");
  const serveLog = f.replace(/\.out$/, ".serve.log");
  const hops: Record<string, number[]> = { "401": [], refs: [], post: [] };
  if (existsSync(serveLog)) {
    for (const line of readFileSync(serveLog, "utf8").split("\n")) {
      const m = HOP.exec(line);
      if (m === null) continue;
      const ms = Number(m[4]);
      if (m[1] === "POST") hops.post!.push(ms);
      else if (m[3] === "401") hops["401"]!.push(ms);
      else hops.refs!.push(ms);
    }
  }
  const each = /(\d+) pushes: (\d+) ms each/.exec(out);
  const ready = /PASS serve: pnpm acceptance:serve prints ready \[(\d+) ms\]/.exec(out);
  const phase = /PASS many pushes: \d+ sequential pushes[^[]*\[(\d+) ms\]/.exec(out);
  const fails = (out.match(/^FAIL .*/gm) ?? []).length;
  const row = Object.entries(hops)
    .map(([k, v]) =>
      v.length === 0 ? `${k} n=0` : `${k} n=${v.length} p50=${pct(v, 0.5)} p90=${pct(v, 0.9)} mean=${mean(v).toFixed(0)}`,
    )
    .join(" | ");
  console.log(
    `${f.split("/").pop()}: ready=${ready?.[1] ?? "?"} ms, pushes=${phase?.[1] ?? "?"} ms, wall/push=${each?.[2] ?? "?"} ms, fails=${fails} | ${row}`,
  );
}
