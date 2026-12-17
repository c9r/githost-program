// Drives the probe: `node drive.ts <case> [what] [json body]`; `node drive.ts <case>` prints its log,
// times in seconds from the first event.
import { readFileSync } from "node:fs";

const base = process.env.PROBE_URL ?? "https://reliable-probe.githost.ai";
const key = readFileSync(new URL(".key", import.meta.url), "utf8").trim();
const [, , name = "", what, body] = process.argv;
const asked = fetch(`${base}/${name}${what === undefined ? "" : `/${what}`}`, {
  method: what === undefined ? "GET" : "POST",
  headers: { authorization: `Bearer ${key}` },
  ...(body === undefined ? {} : { body }),
});
const r = await asked.catch((e: unknown) => {
  const why = (e as { cause?: { cause?: unknown } }).cause;
  console.log(name, what ?? "", "unreachable:", String(why?.cause ?? why ?? e));
  process.exit(1);
});
const text = await r.text();
if (what !== undefined || !r.ok) console.log(name, what ?? "", r.status, text);
else {
  const log = JSON.parse(text) as {
    now: number;
    lives: { boot: string; first: number; last: number; beats: number; gap: number }[];
    events: { t: number; src: string; boot: string; kind: string; detail: string }[];
  };
  const zero = log.events[0]?.t ?? log.now;
  const s = (t: number): string => ((t - zero) / 1000).toFixed(1).padStart(8);
  console.log(`== ${name}, began ${new Date(zero).toISOString()}, now ${s(log.now)}`);
  for (const e of log.events) console.log(s(e.t), e.src, e.boot, e.kind, e.detail);
  for (const l of log.lives)
    console.log(`  life ${l.boot}: ${s(l.first)} to ${s(l.last)}, ${String(l.beats)} beats, longest gap ${String(l.gap)}ms, last ${String(Math.round((log.now - l.last) / 1000))}s ago`);
}
