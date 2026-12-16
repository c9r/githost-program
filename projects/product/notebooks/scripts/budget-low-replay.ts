// The running-low rule run over this program's own spending (budget.md, "Running low").
//   node budget-low-replay.ts <events.jsonl>     (agent-programs' export: usage, funds, spawns, stops)
// It keeps each agent's budget, spend and hand-ons as the events say, and asks the rule at every
// request, as githost would at every report. back-budget, 2026-12-15.
import { readFileSync } from "node:fs";

interface Event { ts: string; type: string; agent: string; supervisor?: string; budget?: number; amount?: number; cost?: number; by?: string; budgets?: { agent?: Snap; supervisor?: Snap & { name: string } } }
interface Snap { budget: number; spent: number; delegated: number; headroom: number }
interface State { budget: number; spent: number; allotted: number; maker: string; slots: Map<number, number>; alert?: Alert | undefined }
interface Alert { agent: string; at: number; left: number; perHour: number; to: string; worked: Set<number> }
const SLOT = 300_000;
const events = readFileSync(process.argv[2] ?? "", "utf8").trim().split("\n").map((l) => JSON.parse(l) as Event);

/** `once`: a person hears once about the agent they'd fund, however many below it are short. */
interface Rule { name: string; hours: number; share: number; tenth?: boolean; once?: boolean; day?: number }
function replay(rule: Rule, horizon: "hour" | "day" = "hour", verbose = false) {
  const agents = new Map<string, State>();
  const of = (n: string): State => { let s = agents.get(n); if (s === undefined) agents.set(n, (s = { budget: Infinity, spent: 0, allotted: 0, maker: "owner", slots: new Map() })); return s; };
  const sync = (n: string, x: Snap | undefined): void => { if (x !== undefined) Object.assign(of(n), { budget: x.budget, spent: x.spent, allotted: x.delegated }); };
  const out: { a: Alert; end: string; min: number; work: number; left: number }[] = [];
  const told = new Set<string>(), days = new Map<string, number>();
  const ran: { agent: string; at: number; warned: boolean }[] = [];
  const close = (n: string, end: string, at: number): void => {
    const s = of(n); const a = s.alert; if (a === undefined) return; s.alert = undefined;
    out.push({ a, end, min: (at - a.at) / 60_000, work: a.worked.size * 5, left: s.budget - s.spent - s.allotted });
  };
  for (const e of events) {
    const at = Date.parse(e.ts), s = of(e.agent);
    if (e.type === "agent.spawned") {
      // The lead's own raises aren't in the export: its budget is unknown until the first snapshot.
      Object.assign(s, { budget: e.supervisor === "owner" ? Infinity : (e.budget ?? Infinity), spent: 0, allotted: 0, maker: e.supervisor ?? "owner" });
      if (e.supervisor !== undefined && e.supervisor !== "owner") of(e.supervisor).allotted += e.budget ?? 0;
    } else if (e.type === "budget.funded") {
      close(e.agent, "funded", at); told.delete(e.agent);
      if (e.budgets === undefined) { s.budget += e.amount ?? 0; if (s.maker !== "owner") of(s.maker).allotted += e.amount ?? 0; }
    } else if (e.type === "budget.exhausted") { ran.push({ agent: e.agent, at, warned: s.alert !== undefined }); close(e.agent, "ran out", at); }
    else if (e.type === "agent.stopped" || e.type === "agent.retired") {
      close(e.agent, "finished", at);
      if (e.budgets === undefined && s.budget !== Infinity) { const back = Math.max(0, s.budget - s.spent - s.allotted); s.budget -= back; if (s.maker !== "owner") of(s.maker).allotted -= back; }
    } else if (e.type === "usage.metered") {
      const slot = Math.floor(at / SLOT);
      s.spent += e.cost ?? 0; s.slots.set(slot, (s.slots.get(slot) ?? 0) + (e.cost ?? 0)); s.alert?.worked.add(slot);
      if (s.budget === Infinity || s.alert !== undefined) continue;
      const left = s.budget - s.spent - s.allotted;
      const own = s.budget - s.allotted;
      if (left <= 0 || own - left < own * rule.share) continue;
      const recent = [...s.slots.entries()].filter(([k]) => k > slot - 288).sort((a, b) => b[0] - a[0]).map(([, v]) => v);
      const hour = recent.slice(0, 12), perHour = (hour.reduce((a, b) => a + b, 0) / hour.length) * 12, day = recent.reduce((a, b) => a + b, 0);
      const low = horizon === "day" ? left < day * (rule.day ?? 1) : left < perHour * rule.hours || (rule.tenth === true && left < own * 0.1);
      if (!low) continue;
      // who can cover it: the nearest above with that much to hand on
      let to = s.maker, top = e.agent; const need = horizon === "day" ? day : perHour;
      while (to !== "owner") { const m = of(to); const h = m.budget - m.spent - m.allotted; if (h - Math.min(5, m.budget * 0.1) >= need) break; top = to; to = m.maker; }
      if (horizon === "day") {
        if (to !== "owner" || (rule.once === true && told.has(top))) continue;
        told.add(top); const d = e.ts.slice(5, 10); days.set(d, (days.get(d) ?? 0) + 1);
      }
      s.alert = { agent: e.agent, at, left, perHour, to, worked: new Set() };
    }
    sync(e.agent, e.budgets?.agent); if (e.budgets?.supervisor !== undefined) sync(e.budgets.supervisor.name, e.budgets.supervisor);
  }
  for (const [n, s] of agents) if (s.alert !== undefined) close(n, "still going", Date.parse(events.at(-1)?.ts ?? ""));
  const by = (k: string) => out.filter((o) => o.end === k);
  const med = (v: number[]): string => v.length === 0 ? "-" : String(Math.round(v.toSorted((a, b) => a - b)[v.length >> 1] ?? 0));
  console.log(`${(horizon + " " + rule.name).padEnd(34)} alerts ${String(out.length).padStart(4)} | ran out ${by("ran out").length} of ${ran.length}, warned ${med(by("ran out").map((o) => o.min))} min before (median; ${med(by("ran out").map((o) => o.work))} of work) | funded after ${by("funded").length}, median ${med(by("funded").map((o) => o.min))} min | finished with money ${by("finished").length} | still going ${by("still going").length} | to a person ${out.filter((o) => o.a.to === "owner").length}`);
  if (horizon === "day") console.log("   a day: " + [...days].map(([d, n]) => d + " " + String(n)).join(", "));
  if (verbose) for (const o of out.filter((o) => o.a.to === "owner")) console.log(`   to a person: ${o.a.agent} ${new Date(o.a.at).toISOString()} with $${o.a.left.toFixed(2)}, then ${o.end} after ${Math.round(o.min)} min`);
  if (verbose) for (const o of out.filter((o) => o.end === "ran out")) console.log(`   ${o.a.agent.padEnd(16)} warned ${Math.round(o.min)} min before, ${o.work} of them working, with $${o.a.left.toFixed(2)} left at $${o.a.perHour.toFixed(2)}/h → ${o.a.to}`);
  if (verbose) for (const r of ran.filter((r) => !r.warned)) console.log(`   ${r.agent.padEnd(16)} NOT WARNED (${new Date(r.at).toISOString()})`);
}
replay({ name: "1 h, half used", hours: 1, share: 0.5 }, "hour", true);
replay({ name: "30 min, half used", hours: 0.5, share: 0.5 }, "hour", true);
replay({ name: "45 min, half used", hours: 0.75, share: 0.5 }, "hour", true);
for (const r of [
  { name: "1 h, any", hours: 1, share: 0 }, { name: "30 min, half used", hours: 0.5, share: 0.5 }, { name: "2 h, half used", hours: 2, share: 0.5 },
  { name: "1 h, 3/4 used", hours: 1, share: 0.75 }, { name: "30 min, 3/4 used", hours: 0.5, share: 0.75 }, { name: "20 min, half used", hours: 1 / 3, share: 0.5 },
  { name: "1 h or a tenth left, half used", hours: 1, share: 0.5, tenth: true }, { name: "only a tenth left", hours: 0, share: 0, tenth: true },
] satisfies Rule[]) replay(r);
replay({ name: "half used, none below can cover", hours: 0, share: 0.5 }, "day", true);
for (const day of [0.5, 0.25]) replay({ name: "half used, " + String(day * 24) + " h of the day's pace", hours: 0, share: 0.5, day }, "day");
