// Two cases the budget stop let through at githost 21db7f6a7. Run with that commit checked out beside this repository.
import { Purse, register } from "../../../../../githost/plugins/githost/hooks/register.ts";
// 1. githost takes the call and never answers `session`, so a request's first wait has no limit.
const hs = new Map<string, any>();
register(((n: string, h: any) => void hs.set(n, h)) as any);
const $ = { mcp: { call: () => new Promise(() => {}) }, prompt: { submit: async () => ({}) }, session: { messages: async () => [] },
  env: { get: async () => "n1" }, clock: { every: () => 0, sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)) }, ui: { log: () => {} } } as any;
void hs.get("session.start")($, {}, async () => ({}));
await new Promise((r) => setTimeout(r, 50));
const t0 = Date.now();
const step = hs.get("turn.step")($, { model: "claude-opus-5-5", turnId: "t", index: 0 }, async function* () { return {}; });
const got = await Promise.race([step.next().then(() => "answered"), new Promise((r) => setTimeout(() => r("still waiting"), 10_500))]);
console.log("hung githost:", got, "after", Date.now() - t0, "ms");
// 2. a long outage: is what was used still counted after many turns?
let up = true; let spent = 0; const PER = 1e-5;
const p = new Purse(async (_s, turns) => { if (!up) throw new Error("away"); for (const t of turns) for (const u of t.usage) spent += u.input_tokens * PER; return { budget: 100, spent, headroom: 100 - spent }; }, () => "s", () => {});
const turn = async () => { await p.meter.started(); const no = await p.ask(false, (f) => f, true); if (no !== undefined) return no; p.done(false, { input_tokens: 100_000, output_tokens: 0 }, "m"); await p.meter.completed(); return undefined; };
await turn(); up = false; let used = 1; let n = 0;
for (; n < 200; n++) { if ((await turn()) !== undefined) break; used++; }
console.log("outage: $1 a turn on $100; went", used, "turns; unreported units say $" + (p.meter.unreported * PER).toFixed(2));
process.exit(0);
