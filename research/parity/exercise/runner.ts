// Play the seeded "studio" runner (as seed-runners does): take a job, show it, answer it; report.
import { readFileSync } from "node:fs";
import { say, B } from "./lib.ts";
const s = JSON.parse(readFileSync(process.env.SEED!, "utf8"));
const T = s.runners.runnerToken;
export async function R(method: string, path: string, body?: unknown) {
  const r = await fetch(B + "/api/runner" + path, { method, headers: { authorization: `Bearer ${T}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text(); let j: any = t; try { j = JSON.parse(t); } catch {}
  return { status: r.status, j };
}
export const seeded = [
  { session: s.runners.sessions.live, agent: "ines/builder-7", state: "running", native_id: "b7d3f2e0-1c4a-4e9b-a6f8-3d5e7c9a1b24" },
  { session: s.runners.sessions.asleep, agent: "ines/scout", state: "asleep", native_id: "5f8e1a2b-7c3d-4e6f-9a0b-1c2d3e4f5a6b" },
];
export async function report(extra: object[]) {
  const r = await R("POST", "/report", { sessions: [...seeded, ...extra], folders: [{ agent: "ines/builder-7", bytes: 412_000_000 }, { agent: "ines/scout", bytes: 38_000_000 }], disk_free: 182_400_000_000, budgets: true });
  say("report ->", r.status, JSON.stringify(r.j));
}
export async function take() {
  const r = await R("POST", "/jobs/take", { wait: 5 });
  say("take ->", r.status, JSON.stringify(r.j).slice(0, 700));
  return r.j?.job ?? null;
}
export async function ack(id: string | number, body: object) {
  const r = await R("POST", `/jobs/${id}/ack`, body);
  say("ack ->", r.status, JSON.stringify(r.j).slice(0, 300));
}
if (process.argv[2] === "peek") { const r = await R("GET", ""); say(JSON.stringify(r.j).slice(0, 900)); }
