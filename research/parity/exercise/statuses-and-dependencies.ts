// Who can read an agent's statuses, and issues that block each other, over REST and MCP on a build with
// githost main 931a75128c or later; the loop checks need de6f22b746. ines owns a public repository with two agents of hers on it; pat has a role
// there, rhea has none, and anyone is signed out. Tokens for ines, pat and rhea come first: agent-kit.ts.
import { check, done, gql, keep, part, rest, say, short, tool } from "./agent-kit.ts";

const N = process.env.NAME ?? `pf-said-${Math.floor(Date.now() / 1000) % 100000}`;
const R = `ines/${N}`, HID = `ines/${N}-private`;
const speaker = `${N}-speaker`, beside = `${N}-beside`, S = `ines/${speaker}`;
const READERS = ["ines", beside, "pat", "rhea", null] as const;
const named = (w: string | null) => w ?? "signed out";

await part("setup", async () => {
  for (const [name, priv] of [[N, false], [`${N}-private`, true]] as const) await rest("ines", "POST", "/api/v3/user/repos", { name, private: priv, auto_init: true });
  await rest("ines", "POST", `/api/v3/repos/${R}/issues`, { title: "Sort the notes" });
  for (const [n, repos] of [[speaker, [R, HID]], [beside, [R]]] as const) {
    const a = await rest("ines", "POST", "/api/v3/user/agents", { name: n, grant: { permissions: { contents: "write", issues: "write" }, repositories: repos } });
    check(`made ${n}`, a.status === 201, a.status === 201 ? undefined : a.json);
    keep(n, a.json.token?.token ?? a.json.token);
    for (const r of repos) await rest("ines", "PUT", `/api/v3/repos/${r}/collaborators/ines/${n}`, { permission: "push" });
  }
  const c = await rest("ines", "PUT", `/api/v3/repos/${R}/collaborators/pat`, { permission: "triage" });
  const inv = (await rest("pat", "GET", "/api/v3/user/repository_invitations")).json;
  const mine = Array.isArray(inv) ? inv.find((i: any) => i.repository?.full_name === R) : undefined;
  if (mine !== undefined) await rest("pat", "PATCH", `/api/v3/user/repository_invitations/${mine.id}`);
  say("  pat invited:", c.status, mine === undefined ? "no invitation found" : "accepted");
});

const said = [
  ["names its issue", `Sorting the notes for ${R}#1.`],
  ["names its issue and a private repository", `Sorting ${R}#1 from what's in ${HID}.`],
  ["names nothing", "Tidying my desk."],
] as const;
/** Which of the three each reader sees, on the repository's list and on the agent's own latest. */
const look = async (expect: Record<string, readonly number[]>) => {
  for (const who of READERS) {
    const l = await rest(who, "GET", `/api/v3/repos/${R}/agent-statuses`);
    const a = await rest(who, "GET", `/api/v3/users/${S}/timeline`);
    const sees = (x: unknown) => said.map(([, w], i) => (JSON.stringify(x).includes(w) ? i : -1)).filter((i) => i >= 0);
    const want = expect[named(who)];
    const got = sees(l.json);
    check(`${named(who)}: the repository's list`, JSON.stringify(got) === JSON.stringify(want), { status: l.status, sees: got.map((i) => said[i]?.[0]) });
    say(`    ${named(who)}: the agent's own timeline`, a.status, sees(a.json).map((i) => said[i]?.[0]));
  }
};
await part("statuses, as they are by default", async () => {
  for (const [what, words] of said) { const s = await rest(speaker, "POST", "/api/v3/user/statuses", { text: words }); check(`said: ${what}`, s.status === 201, s.json.readers ?? s.json); }
  await look({ ines: [0], [beside]: [0], pat: [0], rhea: [], "signed out": [] });
  const m = await tool(beside, "statuses", { agent: S }, 500);
  say("  over MCP, the agent beside it:", m.error ? "refused" : said.filter(([, w]) => m.text.includes(w)).map(([k]) => k));
});
await part("shown to everyone, then taken back", async () => {
  const on = await rest("ines", "PATCH", `/api/v3/repos/${R}`, { public_agent_statuses: true });
  check("turned on", on.status === 200, on.status === 200 ? on.json.public_agent_statuses : on.json);
  const p = await rest("ines", "PATCH", `/api/v3/repos/${HID}`, { public_agent_statuses: true });
  check("refused on a private repository", p.status === 422, short(p.json, 200));
  await look({ ines: [0], [beside]: [0], pat: [0], rhea: [0], "signed out": [0] });
  await rest("ines", "PATCH", `/api/v3/repos/${R}`, { public_agent_statuses: false });
  await look({ ines: [0], [beside]: [0], pat: [0], rhea: [], "signed out": [] });
});

await part("issue dependencies", async () => {
  const open = async (title: string, more: object = {}) => { const o = await tool(speaker, "open_issue", { repo: R, title, ...more }, 400); return { n: Number(o.data.number), data: o.data as any }; };
  const a = await open("Lay the floor"), b = await open("Paint the walls");
  const c = await open("Move in", { blocked_by: [a.n, b.n] });
  check("open_issue takes blocked_by", JSON.stringify(c.data.blocked_by) === JSON.stringify([a.n, b.n]), c.data.blocked_by ?? c.data);
  const at = (n: number, p = "") => `/api/v3/repos/${R}/issues/${n}${p}`;
  const nums = async (p: string) => { const r = await rest(speaker, "GET", p); return Array.isArray(r.json) ? r.json.map((i: any) => i.number).sort() : r.status; };
  check("REST: what blocks it", JSON.stringify(await nums(at(c.n, "/dependencies/blocked_by"))) === JSON.stringify([a.n, b.n]));
  check("REST: what it blocks", JSON.stringify(await nums(at(a.n, "/dependencies/blocking"))) === JSON.stringify([c.n]));
  say("  its summary:", short((await rest(speaker, "GET", at(c.n))).json.issue_dependencies_summary));
  const i = await tool(speaker, "issue", { repo: R, number: c.n }, 10);
  check("MCP's issue says both", (i.data as any).issue?.blocked_by?.total === 2 || (i.data as any).blocked_by?.total === 2, (i.data as any).issue?.blocked_by ?? (i.data as any).blocked_by);
  // A loop is refused (main de6f22b746 or later), directly and through another issue, over MCP and REST.
  const loop = await tool(speaker, "update_issue", { repo: R, number: a.n, add_blocked_by: [c.n] }, 400);
  check("MCP: a loop is refused, naming the rule", loop.error === true && /loop/i.test(loop.text), short(loop.text, 300));
  const cid = (await rest(speaker, "GET", at(c.n))).json.id;
  const direct = await rest(speaker, "POST", at(a.n, "/dependencies/blocked_by"), { issue_id: cid });
  check("REST: a loop of two is refused (422)", direct.status === 422, short(direct.json, 300));
  const d = (await rest(speaker, "POST", `/api/v3/repos/${R}/issues`, { title: "Hang the pictures" })).json;
  await rest(speaker, "POST", at(d.number, "/dependencies/blocked_by"), { issue_id: cid });
  const through = await rest(speaker, "POST", at(a.n, "/dependencies/blocked_by"), { issue_id: d.id });
  check("REST: a loop through another issue is refused (422)", through.status === 422, short(through.json, 300));
  await rest(speaker, "DELETE", at(d.number, `/dependencies/blocked_by/${cid}`));
  check("remove_blocked_by", !(await tool(speaker, "update_issue", { repo: R, number: c.n, remove_blocked_by: [b.n] }, 300)).error && JSON.stringify(await nums(at(c.n, "/dependencies/blocked_by"))) === JSON.stringify([a.n]));
  const bid = (await rest(speaker, "GET", at(b.n))).json.id;
  const add = await rest(speaker, "POST", at(c.n, "/dependencies/blocked_by"), { issue_id: bid });
  check("REST adds one back", add.status === 201 && add.json.number === c.n, add.status);
  const del = await rest(speaker, "DELETE", at(c.n, `/dependencies/blocked_by/${bid}`));
  check("and removes it", del.status === 200, del.status);
  await rest(speaker, "PATCH", at(a.n), { state: "closed" });
  const s = (await rest(speaker, "GET", at(c.n))).json.issue_dependencies_summary;
  check("closing the blocker unblocks it, and the link stays", s?.blocked_by === 0 && s?.total_blocked_by === 1, s);
  const g = await gql("ines", `{ repository(owner: "ines", name: "${N}") { issue(number: ${c.n}) { blockedBy(first: 5) { nodes { number } } issueDependenciesSummary { blockedBy totalBlockedBy } } } }`);
  say("  GraphQL:", short(g, 300));
  const r = await rest("rhea", "POST", at(c.n, "/dependencies/blocked_by"), { issue_id: bid });
  check("someone with no role can't link them", r.status === 403 || r.status === 404, r.status);
});
done();
