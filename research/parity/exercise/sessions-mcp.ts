// cancel_session and suspend_agent on an agent whose session is live, on a runner of ines's own that this
// script plays (docs/api/runners.md's protocol), not a real githostd. Tokens for ines come first: agent-kit.ts.
import { B, check, done, keep, part, rest, say, short, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-live-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`, A = `ines/${N}-agent`;
let token = "", runner = "", id = "";

const run = async (method: string, path: string, body?: unknown) => {
  const r = await fetch(`${B}/api/runner${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const t = await r.text();
  let json: any = t;
  try { json = JSON.parse(t); } catch {}
  return { status: r.status, json };
};
const report = (sessions: object[]) => run("POST", "/report", { sessions, folders: [], disk_free: 100_000_000_000, budgets: true });
const take = async () => { const r = await run("POST", "/jobs/take", { wait: 8 }); const j = r.json?.job ?? null; say("  job:", j === null ? "none" : short({ kind: j.kind, session: j.session, agent: j.agent?.login, words: j.message }, 300)); return j; };
const ack = async (job: any, body: object) => { const r = await run("POST", `/jobs/${job.id}/ack`, body); check(`the runner's ${job.kind} is taken`, r.status < 300, r.status < 300 ? r.status : r.json); };
const stands = async () => { const a = await tool("ines", "agent", { agent: A }, 420); return a.data as any; };

/** Start it (or wake it), and say it's running. */
const up = async (native: string) => {
  const s = await tool("ines", "start_agent", { agent: A, runner, goal: { repo: R, number: 1 }, message: "Begin." }, 400);
  if (s.error) throw new Error(s.text);
  const job = await take();
  await ack(job, { ok: true, native_id: native, ...(job.kind === "resume" ? { resumed: true } : {}) });
  id = job.session;
  await report([{ session: id, agent: A, state: "running", native_id: native }]);
  check("it's running", (await stands()).state === "running");
};
const ends = async (native: string, why: string) => {
  const job = await take();
  check("the runner is told to stop it", job?.kind === "stop", job?.kind);
  await ack(job, { ok: true, kept: [{ repo: R, result: "nothing" }] });
  await report([{ session: id, agent: A, state: "ended", native_id: native, why }]);
};

await part("setup", async () => {
  await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  await rest("ines", "POST", `/api/v3/repos/${R}/issues`, { title: "Something to do" });
  const a = await rest("ines", "POST", "/api/v3/user/agents", { name: `${N}-agent`, grant: { permissions: { contents: "write", issues: "write" }, repositories: [R] } });
  check("made the agent", a.status === 201, a.status === 201 ? undefined : a.json);
  keep(`${N}-agent`, a.json.token?.token ?? a.json.token);
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/${A}`, { permission: "push" });
  const r = await rest("ines", "POST", "/api/v3/user/runners", { name: N, capacity: 2 });
  token = r.json.token?.token ?? r.json.token; runner = String(r.json.runner?.id ?? r.json.id);
  check("registered the runner", r.status === 201 && typeof token === "string", r.status);
  check("it reports", (await report([])).status < 300);
});
await part("cancel_session", async () => {
  await up("native-1");
  const c = await tool("ines", "cancel_session", { agent: A }, 400);
  check("canceled", !c.error);
  await ends("native-1", "canceled");
  const s = await stands();
  check("its session ended, and it isn't suspended", s.session === null || s.state !== "running", { state: s.state, suspended: s.suspended });
  check("not suspended", s.suspended == null, s.suspended);
  await tool("ines", "send", { to: [A], text: "Are you there?" }, 300);
  const sent = Date.now();
  let job: any = null;
  while (job === null && Date.now() - sent < 90_000) job = await take();
  check("what's next addressed to it wakes it", job !== null, `${job?.kind} after ${Math.round((Date.now() - sent) / 1000)} s`);
  if (job === null) await up("native-2");
  else { await ack(job, { ok: true, native_id: "native-2", ...(job.kind === "resume" ? { resumed: true } : {}) }); id = job.session; await report([{ session: id, agent: A, state: "running", native_id: "native-2" }]); }
});
await part("suspend_agent, with a session live", async () => {
  const s = await tool("ines", "suspend_agent", { agent: A, reason: "Enough for today" }, 500);
  check("suspended", !s.error);
  await ends("native-2", "stopped");
  const a = await stands();
  check("says who and why", a.suspended?.reason === "Enough for today", a.suspended);
  await tool("ines", "send", { to: [A], text: "Are you there?" }, 300);
  check("nothing wakes it", (await take()) === null);
  const t = await tool("ines", "start_agent", { agent: A, runner }, 400);
  say("  starting it while suspended:", t.error ? "refused" : "started");
  check("unsuspended", !(await tool("ines", "unsuspend_agent", { agent: A }, 300)).error);
});
await part("leave nothing running", async () => {
  const j = await take();
  if (j !== null) { await ack(j, { ok: true, native_id: "native-3" }); await report([]); }
  await tool("ines", "retire_agent", { agent: A }, 200);
  const d = await rest("ines", "DELETE", `/api/v3/user/runners/${runner}`);
  check("the runner is removed", d.status === 204, d.status);
});
done();
