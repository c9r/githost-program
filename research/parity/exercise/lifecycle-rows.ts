// branches.md's rows on assigning, codespaces, "via", user status, the shut-out list, funding and spend, used
// over HTTP on a private repository and a runner of ines's own, which this script plays (as sessions-mcp.ts
// does). It prints what came back: a row says which answer is right. A token for ines comes first: agent-kit.ts.
import { B, check, done, gql, keep, part, rest, say, short, tokenOf, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-life-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`, lead = `${N}-lead`, rep = `${N}-report`, idle = `${N}-idle`;
const L = `ines/${lead}`, P = `ines/${rep}`, I = `ines/${idle}`;
let token = "", runner = "", kept = 0;
// ONLY=30,18 runs just those rows' parts (setup and the cleanup always run).
const only = process.env.ONLY?.split(",").map((x) => x.trim());
const step = (what: string, f: () => Promise<void>) => (only === undefined || only.some((o) => what.startsWith(`${o}:`) || what.startsWith(`${o} `)) ? part(what, f) : Promise.resolve(say(`\n== ${what}: skipped`)));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const run = async (method: string, path: string, body?: unknown) => {
  const r = await fetch(`${B}/api/runner${path}`, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const t = await r.text();
  let json: any = t;
  try { json = JSON.parse(t); } catch {}
  return { status: r.status, json };
};
const live: { session: string; agent: string; state: string; native_id: string }[] = [];
const report = () => run("POST", "/report", { sessions: live, folders: [], disk_free: 100_000_000_000, budgets: true });
const take = async (wait = 8) => { const r = await run("POST", "/jobs/take", { wait }); const j = r.json?.job ?? null; if (j !== null) say("  job:", short({ kind: j.kind, session: j.session, agent: j.agent?.login, goal: j.goal }, 300)); return j; };
const started = async (by: string, agent: string, goal: unknown) => {
  const s = await tool(by, "start_agent", { agent, runner, goal, message: "Begin." }, 300);
  if (s.error) throw new Error(s.text);
  const job = await take();
  const native_id = `native-${agent}`;
  await run("POST", `/jobs/${job.id}/ack`, { ok: true, native_id });
  live.push({ session: job.session, agent, state: "running", native_id });
  await report();
  const t = await run("POST", `/sessions/${job.session}/token`);
  return { session: job.session as string, token: String(t.json.token) };
};
const text = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ");
const page = async (path: string, cookie = `githost_session=${tokenOf("ines")}`) => { const r = await fetch(B + path, { headers: { cookie } }); return { status: r.status, html: await r.text() }; };

await part("setup", async () => {
  await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  kept = (await rest("ines", "POST", `/api/v3/repos/${R}/issues`, { title: "What the money went to" })).json.number;
  const make = async (by: string, name: string, permissions: object) => {
    const a = await rest(by, "POST", "/api/v3/user/agents", { name, grant: { permissions, repositories: [R] } });
    check(`${by} made ${name}`, a.status === 201, a.status === 201 ? undefined : a.json);
    keep(name, a.json.token?.token ?? a.json.token);
  };
  const W = { contents: "write", issues: "write", pull_requests: "write" };
  await make("ines", lead, { ...W, agents: "write" });
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/${L}`, { permission: "push" });
  await rest("ines", "POST", `/api/v3/users/${L}/budget`, { amount_usd: 20 });
  await make("ines", idle, W);
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/${I}`, { permission: "push" });
  await make(lead, rep, W);
  await rest(lead, "POST", `/api/v3/users/${P}/budget`, { amount_usd: 1 });
  const r = await rest("ines", "POST", "/api/v3/user/runners", { name: N, capacity: 4 });
  token = r.json.token?.token ?? r.json.token; runner = String(r.json.runner?.id ?? r.json.id);
  check("the runner reports", (await report()).status < 300);
});

await step("8: an issue assigned to an agent with no session", async () => {
  const i = await rest("ines", "POST", `/api/v3/repos/${R}/issues`, { title: "Tidy the field notes", assignees: [I] });
  say("  assigned:", i.status, i.json.assignees?.map((a: any) => a.login));
  let job: any = null;
  for (const t0 = Date.now(); job === null && Date.now() - t0 < 60_000; ) job = await take();
  check("it starts", job !== null && job.agent?.login === I, job?.kind ?? "no job in 60 s");
  if (job !== null) await run("POST", `/jobs/${job.id}/ack`, { ok: false, error: "only looking" });
  const a = await tool("ines", "agent", { agent: I }, 500);
  say("  it stands:", short({ state: (a.data as any).state, session: (a.data as any).session }, 300));
  const tl = await rest("ines", "GET", `/api/v3/repos/${R}/issues/${i.json.number}/timeline`);
  say("  timeline:", tl.json.map?.((e: any) => e.event), "reactions:", i.json.reactions?.total_count);
});

await step("30: a report's spend, whose reach is its maker's, on the issue its goal names", async () => {
  const s = await started("ines", P, { repo: R, number: kept });
  const u = await fetch(`${B}/api/v3/user/sessions/${s.session}/usage`, {
    method: "POST", headers: { authorization: `Bearer ${s.token}`, "content-type": "application/json" },
    body: JSON.stringify({ turns: [{ turn: "t0001", state: "idle", at: new Date().toISOString(), usage: [{ model: "claude-opus-5-5", input_tokens: 10_000, output_tokens: 9_000, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }] }] }),
  });
  say("  usage:", u.status, short(await u.text(), 300));
  await sleep(6000);
  const g = await rest("ines", "GET", `/api/v3/users/${P}/usage/goals`);
  say("  by goal:", g.status, short(g.json, 400));
  const p = await page(`/${R}/issues/${kept}`);
  const island = /\/_server-islands\/IssueSpent[^"'\s]*/.exec(p.html)?.[0]?.replace(/&amp;/g, "&");
  const shown = island === undefined ? text(p.html) : text((await page(island)).html);
  check("the issue's page says what was spent on it", /\$\s?0?\.\d\d|\$\d/.test(shown), island === undefined ? "no island in the page" : shown.slice(0, 300));
});

await step("18: a lead funds its own report from the agent page's form", async () => {
  const s = await started("ines", L, { text: "Look after the report" });
  const w = await fetch(`${B}/api/v3/user/sessions/${s.session}/web-session`, { method: "POST", headers: { authorization: `Bearer ${s.token}`, "content-type": "application/json" }, body: "{}" });
  const { url } = (await w.json()) as any;
  say("  web session:", w.status);
  // What the page the link opens does by itself: its form, posted.
  const code = new URL(url).searchParams.get("code") ?? "";
  const si = await fetch(`${B}/signin/session`, { method: "POST", redirect: "manual", headers: { origin: B, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code }) });
  const cookie = si.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  check("signed in as the lead", cookie !== "");
  const path = `/agents/${P}?tab=sessions`;
  const f = await page(`${path}&fund=1`, cookie);
  check("the form is there", f.html.includes('id="fund"'), f.status);
  const before = (await rest("ines", "GET", `/api/v3/users/${P}/budget`)).json;
  const form = /<form id="fund"[\s\S]*?<\/form>/.exec(f.html)?.[0] ?? "";
  const body = new URLSearchParams([...form.matchAll(/<input[^>]*>/g)].map((m) => [/name="([^"]+)"/.exec(m[0])?.[1] ?? "", /value="([^"]*)"/.exec(m[0])?.[1] ?? ""]).filter(([k]) => k !== "") as [string, string][]);
  say("  fields:", [...body.keys()]);
  body.set("action", "fund");
  body.set("amount", "2");
  const p = await fetch(B + path, { method: "POST", redirect: "manual", headers: { cookie, origin: B, "content-type": "application/x-www-form-urlencoded" }, body });
  say("  sent:", p.status, decodeURIComponent(p.headers.get("location") ?? "").slice(0, 300));
  const after = (await rest("ines", "GET", `/api/v3/users/${P}/budget`)).json;
  check("the report has $2 more", after.budget_usd === before.budget_usd + 2, [before.budget_usd, after.budget_usd]);
  say("  the lead's:", short((await rest("ines", "GET", `/api/v3/users/${L}/budget`)).json, 300));
});

await step("2 and 4: codespaces", async () => {
  for (const p of ["/api/v3/user/codespaces", `/api/v3/repos/${R}/codespaces`, `/api/v3/repos/${R}/codespaces/machines`, `/api/v3/repos/${R}/codespaces/devcontainers`, "/api/v3/user/codespaces/secrets"]) { const r = await rest("ines", "GET", p); say("  GET", p, r.status, short(r.json, 160)); }
  const c = await page(`/agents/${L}/codespace`);
  say("  the codespace page:", c.status);
  const o = await fetch(`${B}/-/machine/ls?agent=${encodeURIComponent(L)}&path=`, { headers: { cookie: `githost_session=${tokenOf("ines")}`, "sec-fetch-site": "same-origin", origin: B } });
  say("  opened on a computer:", o.status, short(await o.text(), 300));
});

await step("10: a comment through a named token", async () => {
  const t = await rest("ines", "POST", "/api/v3/user/tokens", { name: "Field notes app", permissions: { issues: "write" }, repositories: [R] });
  const secret = t.json.token?.token ?? t.json.token ?? t.json.secret;
  say("  token:", t.status, t.status < 300 ? "" : short(t.json, 200));
  if (typeof secret !== "string") return;
  keep(`${N}-app`, secret);
  const c = await rest(`${N}-app`, "POST", `/api/v3/repos/${R}/issues/${kept}/comments`, { body: "Said through an app." });
  say("  comment:", c.status, "performed_via_github_app" in (c.json ?? {}) ? short(c.json.performed_via_github_app) : "no performed_via_github_app");
  check("the page says what it came through", / via /.test(text((await page(`/${R}/issues/${kept}`)).html)));
  for (const s of ["field-notes-app", "githost"]) say("  GET /apps/" + s, (await rest("ines", "GET", `/api/v3/apps/${s}`)).status);
});

await step("11: GitHub's user status", async () => {
  say("  read:", short(await gql("ines", "{ viewer { login status { message emoji } } }"), 300));
  say("  write:", short(await gql("ines", 'mutation { changeUserStatus(input: {message: "Away"}) { status { message } } }'), 300));
  const s = await rest(idle, "POST", "/api/v3/user/statuses", { text: `Reading ${R}#${kept}. I'm taking it that the notes are in English.` });
  say("  an agent's status in prose:", s.status, short(s.json, 500));
  const a = await rest(idle, "POST", "/api/v3/user/statuses", { text: "Reading.", assuming: ["the notes are in English"] });
  say("  with an assuming list:", a.status, short(a.json, 200));
});

await step("13: an agent taken off a repository", async () => {
  // First the report, whose only access is its maker's; then the maker.
  for (const gone of [P, L]) {
    const d = await rest("ines", "DELETE", `/api/v3/repos/${R}/collaborators/${gone}`);
    say(`  ${gone} removed:`, d.status, short(d.json, 200));
    for (const who of [lead, rep]) say(`    ${who} reads it:`, (await rest(who, "GET", `/api/v3/repos/${R}`)).status);
    const t = text((await page(`/${R}/settings/access`)).html);
    const k = t.indexOf("Access removed");
    say("    the access page's Access removed:", k < 0 ? "not there" : t.slice(k, k + 260));
  }
});

await part("leave nothing running", async () => {
  for (const a of [P, L, I]) await tool("ines", "retire_agent", { agent: a }, 160);
  say("  runner removed:", (await rest("ines", "DELETE", `/api/v3/user/runners/${runner}`)).status);
});
done();
