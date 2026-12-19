// Suspending and retiring agents over MCP, with no runner: what each act answers the second time, what the
// agent can still do, and who hears of the work a retired agent leaves. A lead agent makes a report; ines
// made another herself. Tokens for ines come first: see agent-kit.ts.
import { check, done, has, keep, part, rest, say, short, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? "pf-agents";
const R = `ines/${N}`;
const lead = `${N}-lead`, rep = `${N}-report`, own = `${N}-own`;
const full = (n: string) => `ines/${n}`;
const GRANT = { permissions: { contents: "write", issues: "write", pull_requests: "write" }, repositories: [R] };

await part("setup", async () => {
  const r = await rest("ines", "POST", "/api/v3/user/repos", { name: N, private: true, auto_init: true });
  check(`made ${R}`, r.status === 201 || r.status === 422, r.status);
  const make = async (by: string, name: string, grant: unknown) => {
    if (has(name)) return;
    const m = await rest(by, "POST", "/api/v3/user/agents", { name, grant });
    const token = m.json.token?.token ?? m.json.token;
    check(`${by} made ${full(name)}`, m.status === 201 && typeof token === "string", m.status === 201 ? undefined : m.json);
    keep(name, token);
  };
  await make("ines", lead, { ...GRANT, permissions: { ...GRANT.permissions, agents: "write" } });
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/${full(lead)}`, { permission: "push" });
  await make(lead, rep, GRANT);
  await make("ines", own, GRANT);
  await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/${full(own)}`, { permission: "push" });
});

const inbox = async (who: string) => {
  const r = await rest(who, "GET", "/api/v3/notifications?all=true&per_page=50");
  return (Array.isArray(r.json) ? r.json : []).filter((t: any) => t.repository?.full_name === R).map((t: any) => `${t.reason}: ${t.subject.title}`);
};

await part("suspend", async () => {
  const a = { agent: full(rep) };
  const s = await tool(lead, "suspend_agent", { ...a, reason: "Waiting for the plan" }, 400);
  check("suspended", !s.error);
  check("the same the second time", !(await tool(lead, "suspend_agent", { ...a, reason: "Waiting for the plan" }, 400)).error);
  check("agent says who and why", (await tool(lead, "agent", a, 900)).text.includes("Waiting for the plan"));
  check("it can still read", !(await tool(rep, "read_file", { repo: R, path: "README.md" }, 200)).error);
  const o = await tool(rep, "open_issue", { repo: R, title: "While suspended" }, 400);
  check("and not write", o.error);
  const self = await tool(rep, "unsuspend_agent", a, 300);
  check("nor lift it itself", self.error);
  check("stop_agent is gone", (await tool(lead, "stop_agent", a, 200)).error);
  check("lift_suspension is gone", (await tool(lead, "lift_suspension", a, 200)).error);
  check("unsuspended", !(await tool(lead, "unsuspend_agent", a, 300)).error);
  check("the same the second time", !(await tool(lead, "unsuspend_agent", a, 300)).error);
  check("it writes again", !(await tool(rep, "open_issue", { repo: R, title: "After the suspension" }, 200)).error);
  await tool("ines", "suspend_agent", { ...a, reason: "By its person" }, 200);
  check("a person's suspension holds against the lead", (await tool(lead, "unsuspend_agent", a, 300)).error);
  check("and REST says so", short((await rest("ines", "GET", `/api/v3/users/${full(rep)}`)).json.stopped ?? (await rest("ines", "GET", `/api/v3/users/${full(rep)}`)).json.suspended_at, 200) !== "null", short((await rest("ines", "GET", `/api/v3/users/${full(rep)}`)).json.stopped, 200));
  await tool("ines", "unsuspend_agent", a, 200);
  const c = await tool(lead, "cancel_session", a, 400);
  say("  cancel_session with no session:", c.error ? "refused" : "answered");
});

for (const [who, by] of [[rep, lead], [own, "ines"]] as const)
  await part(`retire ${who}, which ${by} made`, async () => {
    const i1 = await tool(by, "open_issue", { repo: R, title: `Left by ${who}, one`, assignees: [full(who)] }, 200);
    const i2 = await tool(by, "open_issue", { repo: R, title: `Left by ${who}, two`, assignees: [full(who)] }, 200);
    const c = await tool(by, "commit_files", { repo: R, branch: `by-${who}`, from: "main", message: "A change", edits: [{ path: `${who}.md`, content: "x\n", base: null }] }, 200);
    const p = await tool(by, "open_pull_request", { repo: R, head: `by-${who}`, base: "main", title: `To be reviewed by ${who}` }, 200);
    await tool(by, "update_pull_request", { repo: R, number: Number(p.data.number), reviewers: [full(who)] }, 300);
    say("  setup:", [i1, i2, c, p].map((x) => (x.error ? "refused" : "ok")));
    const asked = await rest("ines", "GET", `/api/v3/repos/${R}/pulls/${String(p.data.number)}/requested_reviewers`);
    say("  reviewers asked:", asked.json.users?.map((u: any) => u.login));
    const before = await inbox(by);
    const first = await tool(by, "retire_agent", { agent: full(who) }, 900);
    const second = await tool(by, "retire_agent", { agent: full(who) }, 900);
    check("retired", !first.error);
    check("the same answer the second time", !second.error && first.text === second.text, first.text === second.text ? undefined : { first: first.text.slice(0, 250), second: second.text.slice(0, 250) });
    check("its token ends", (await rest(who, "GET", "/api/v3/user")).status === 401);
    let after: string[] = [];
    for (let t = 0; t < 12; t++) {
      after = (await inbox(by)).filter((x: string) => !before.includes(x));
      if (after.length >= 3) break;
      await new Promise((r) => setTimeout(r, 5000));
    }
    say(`  new in ${by}'s inbox:`, after);
    for (const n of [i1.data.number, i2.data.number]) {
      const i = await rest("ines", "GET", `/api/v3/repos/${R}/issues/${String(n)}`);
      say(`  #${String(n)} is assigned to:`, i.json.assignees?.map((x: any) => x.login));
    }
    const now = await rest("ines", "GET", `/api/v3/repos/${R}/pulls/${String(p.data.number)}/requested_reviewers`);
    say("  reviewers asked now:", now.json.users?.map((u: any) => u.login));
    check(`${by} hears of both issues`, ["one", "two"].every((k) => after.some((x) => x.includes(`Left by ${who}, ${k}`))), after);
    check(`${by} hears of the review`, after.some((x) => x.includes("To be reviewed by")), after);
    const notices = await rest(by, "GET", "/api/v3/user/notices?all=true");
    const about = (Array.isArray(notices.json) ? notices.json : (notices.json.notices ?? [])).filter((x: any) => JSON.stringify(x).includes(who));
    check(`${by} has one notice of what came over`, about.length === 1, about.length === 0 ? notices.json : about);
    if (by === lead) { const d = await tool(lead, "take_delivery", {}, 1600); say("  delivery:", d.error ? "refused" : "read"); }
  });
done();
