// The engine Container's own lines on githost.ai over a window, oldest first, and the receives still open:
//   node engine-log.ts <from ISO> [to ISO]   (run in the githost checkout)
import { execFileSync } from "node:child_process";
const [from = "", to = new Date().toISOString()] = process.argv.slice(2);
const out = execFileSync("node_modules/.bin/cf", ["o11y", "telemetry", "query", "--query-id", `engine-${Date.now()}`, "--view", "events", "--timeframe-from", String(Date.parse(from)), "--timeframe-to", String(Date.parse(to)), "--parameters-filters", JSON.stringify([{ key: "$metadata.type", operation: "eq", type: "string", value: "cf-container" }]), "--limit", "1000"], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
type Ev = { timestamp: number; $metadata?: { message?: string } };
/** Lines of one millisecond: a receive's start before its end. */
const ends = (e: Ev) => (/: (done|failed)/.test(e.$metadata?.message ?? "") ? 1 : 0);
const j = JSON.parse(out.slice(out.indexOf("{"))) as { events?: { events?: Ev[] }; result?: { events?: { events?: Ev[] } } };
const ev = ((j.events ?? j.result?.events)?.events ?? []).filter((e) => !/^runner/.test(e.$metadata?.message ?? "")).sort((a, b) => a.timestamp - b.timestamp || ends(a) - ends(b));
const open = new Map<string, string>();
let most = 0;
for (const e of ev) {
  const m = e.$metadata?.message ?? "";
  const at = new Date(e.timestamp).toISOString();
  const r = /^receive (\S+ \S+): (start|done|failed)/.exec(m);
  if (r !== null) {
    if (r[2] === "start") open.set(r[1]!, at); else open.delete(r[1]!);
    most = Math.max(most, open.size);
  }
  console.log(`${at} [open ${open.size}] ${m.slice(0, 200)}`);
}
console.log(`${ev.length} lines; most receives open at once: ${most}; still open: ${open.size}`);
