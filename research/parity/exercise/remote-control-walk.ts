// An agent under Remote Control is never shut down for idleness: each job that starts or wakes it carries
// `idle_timeout_minutes: 0`, and without Remote Control it carries none. A walk for githost's scripts/look.ts:
//
//   node scripts/look.ts --walk <this file> /harbor
//
// Needs githost main ef431ac124 or later. mara registers a runner of her own, which this walk plays (the
// protocol in docs/api/runners.md), so what githost hands it is read as githostd would read it. No model is
// called. It makes its own repository and agent, and retires the agent and removes the runner at the end.
export default async function walk(w: any): Promise<void> {
  const { base, check, seed } = w;
  const mara = seed.token as string;
  const R = "mara/rc-walk", A = "mara/rc-walk-agent";
  const pause = () => new Promise((r) => setTimeout(r, 1200));
  const short = (x: unknown, n = 400) => (typeof x === "string" ? x : JSON.stringify(x) ?? "").slice(0, n);
  const call = async (token: string, method: string, path: string, body?: unknown) => {
    if (method !== "GET") await pause();
    const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, accept: "application/json", "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const t = await r.text();
    let json: any = t;
    try { json = JSON.parse(t); } catch {}
    return { status: r.status, json };
  };
  const PROTOCOL = "2026-07-28";
  const tool = async (name: string, args: Record<string, unknown>) => {
    await pause();
    const r = await fetch(base + "/mcp", {
      method: "POST",
      headers: { authorization: `Bearer ${mara}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": PROTOCOL, "mcp-method": "tools/call", "mcp-name": name },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args, _meta: { "io.modelcontextprotocol/protocolVersion": PROTOCOL, "io.modelcontextprotocol/clientInfo": { name: "rc-walk", version: "0" }, "io.modelcontextprotocol/clientCapabilities": {} } } }),
    });
    const t = await r.text();
    const line = t.split("\n").find((l) => l.startsWith("data:"));
    let a: any;
    try { a = JSON.parse(line ? line.slice(5) : t); } catch { a = { error: `${r.status} ${t.slice(0, 300)}` }; }
    return { error: a.result === undefined || a.result.isError === true, data: a.result?.structuredContent ?? {}, text: String(a.result?.content?.map((x: any) => x.text).join("\n") ?? JSON.stringify(a.error ?? a)).slice(0, 500) };
  };

  check("made the repository", (await call(mara, "POST", "/api/v3/user/repos", { name: "rc-walk", private: true, auto_init: true })).status === 201);
  const made = await call(mara, "POST", "/api/v3/user/agents", { name: "rc-walk-agent", grant: { permissions: { contents: "write", issues: "write" }, repositories: [R] } });
  check("made the agent", made.status === 201, made.status === 201 ? undefined : made.json);
  await call(mara, "PUT", `/api/v3/repos/${R}/collaborators/${A}`, { permission: "push" });
  const reg = await call(mara, "POST", "/api/v3/user/runners", { name: "rc-walk", capacity: 2 });
  const runnerToken = String(reg.json.token?.token ?? reg.json.token);
  const runner = String(reg.json.runner?.id ?? reg.json.id);
  check("registered a runner", reg.status === 201, reg.status);
  const live: object[] = [];
  const report = () => call(runnerToken, "POST", "/api/runner/report", { sessions: live, folders: [], disk_free: 100_000_000_000, budgets: true });
  check("it reports", (await report()).status < 300);
  const take = async () => {
    for (let i = 0; i < 6; i++) {
      const j = (await call(runnerToken, "POST", "/api/runner/jobs/take", { wait: 8 })).json?.job;
      if (j) return j;
    }
    return null;
  };

  // Started with Remote Control on, by the person whose login it runs on.
  const on = await tool("start_agent", { agent: A, runner, goal: { text: "Wait to be talked to" }, remote_control: true });
  check("start_agent with remote_control: true", !on.error, on.text);
  const first = on.error ? null : await take();
  check("its start carries idle_timeout_minutes: 0", first?.idle_timeout_minutes === 0, short({ kind: first?.kind, idle_timeout_minutes: first?.idle_timeout_minutes, remote_control: first?.agent?.remote_control }));
  if (first !== null) {
    await call(runnerToken, "POST", `/api/runner/jobs/${first.id}/ack`, { ok: true, native_id: "rc-1" });
    live.push({ session: first.session, agent: A, state: "asleep", native_id: "rc-1" });
    await report();
    // Asleep, then woken by the person who started it: the wake carries the same. (A message wakes only an
    // agent that has listened to its inbox, and only after a quiet minute, so the walk asks for the wake.)
    const asked = await call(mara, "POST", `/api/v3/users/${A}/sessions/${first.session}/wake`, {});
    check("asked to wake it", asked.status === 202, asked.status);
    const wake = await take();
    check("its wake carries idle_timeout_minutes: 0", wake?.kind === "wake" && wake?.idle_timeout_minutes === 0, short({ kind: wake?.kind, idle_timeout_minutes: wake?.idle_timeout_minutes }));
    if (wake !== null) await call(runnerToken, "POST", `/api/runner/jobs/${wake.id}/ack`, { ok: true, native_id: "rc-1" });
    // Its session ended, so the next start is a new one.
    await call(mara, "POST", `/api/v3/users/${A}/sessions/${first.session}/cancel`, {});
    const stop = await take();
    if (stop?.kind === "stop") await call(runnerToken, "POST", `/api/runner/jobs/${stop.id}/ack`, { ok: true, kept: [] });
    live.length = 0;
    live.push({ session: first.session, agent: A, state: "ended", native_id: "rc-1", why: "stopped" });
    await report();
    live.length = 0;
  }

  // Started again with Remote Control off: the start carries none, so githostd's default holds.
  const off = await tool("start_agent", { agent: A, runner, goal: { text: "Wait to be talked to" }, remote_control: false });
  check("started again with remote_control: false", !off.error, off.text);
  let fresh: any = null;
  for (let i = 0; i < 3 && fresh === null; i++) {
    const j = await take();
    if (j === null) break;
    if (j.kind === "stop") { await call(runnerToken, "POST", `/api/runner/jobs/${j.id}/ack`, { ok: true, kept: [] }); continue; }
    fresh = j;
  }
  check("its start carries no idle_timeout_minutes", fresh !== null && !("idle_timeout_minutes" in fresh), short({ kind: fresh?.kind, idle_timeout_minutes: fresh?.idle_timeout_minutes }));
  if (fresh !== null) await call(runnerToken, "POST", `/api/runner/jobs/${fresh.id}/ack`, { ok: false, error: "only looking" });

  await tool("retire_agent", { agent: A });
  check("removed the runner", (await call(mara, "DELETE", `/api/v3/user/runners/${runner}`)).status === 204);
}
