// Who reads an agent's statuses, and issues that block each other, as a walk for githost's scripts/look.ts:
//
//   node scripts/look.ts --walk <this file> /harbor
//
// Needs githost main 931a75128c or later. The demo has one person, mara, so the readers are mara, an agent of
// hers with a role in the repository, one with an account and no role there, and a visitor signed out. It makes
// its own repositories, mara/statuses-walk (public) and mara/statuses-walk-private, and changes nothing else.
export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page } = w;
  const R = "mara/statuses-walk", HID = "mara/statuses-walk-private";
  const pause = () => new Promise((r) => setTimeout(r, 1200));
  const short = (x: unknown, n = 400) => (typeof x === "string" ? x : JSON.stringify(x) ?? "").slice(0, n);

  const rest = async (token: string | null, method: string, path: string, body?: unknown) => {
    if (method !== "GET") await pause();
    const r = await fetch(base + path, {
      method,
      headers: { ...(token === null ? {} : { authorization: `Bearer ${token}` }), accept: "application/json", "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const text = await r.text();
    let json: any = text;
    try { json = JSON.parse(text); } catch {}
    return { status: r.status, json };
  };
  const PROTOCOL = "2026-07-28";
  const tool = async (token: string, name: string, args: Record<string, unknown>) => {
    await pause();
    const r = await fetch(base + "/mcp", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": PROTOCOL, "mcp-method": "tools/call", "mcp-name": name },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args, _meta: { "io.modelcontextprotocol/protocolVersion": PROTOCOL, "io.modelcontextprotocol/clientInfo": { name: "statuses-walk", version: "0" }, "io.modelcontextprotocol/clientCapabilities": {} } } }),
    });
    const t = await r.text();
    const line = t.split("\n").find((l) => l.startsWith("data:"));
    let a: any;
    try { a = JSON.parse(line ? line.slice(5) : t); } catch { a = { error: `${r.status} ${t.slice(0, 300)}` }; }
    const text = a.result?.content?.map((x: any) => x.text).join("\n") ?? JSON.stringify(a.error ?? a);
    return { error: a.result === undefined || a.result.isError === true, data: a.result?.structuredContent ?? {}, text: text.slice(0, 600) };
  };
  const mara = seed.token as string;

  // ---- Setup: two repositories, a speaker on both, a reader with a role, and an agent with none here.
  for (const [name, priv] of [["statuses-walk", false], ["statuses-walk-private", true]] as const) {
    const r = await rest(mara, "POST", "/api/v3/user/repos", { name, private: priv, auto_init: true });
    check(`made ${name}`, r.status === 201, r.status);
  }
  await rest(mara, "POST", `/api/v3/repos/${R}/issues`, { title: "Sort the notes" });
  const agent = async (name: string, repos: string[], role: string | null) => {
    const a = await rest(mara, "POST", "/api/v3/user/agents", { name, grant: { permissions: { contents: "write", issues: "write" }, repositories: repos } });
    check(`made mara/${name}`, a.status === 201, a.status === 201 ? undefined : a.json);
    if (role !== null) for (const r of repos) await rest(mara, "PUT", `/api/v3/repos/${r}/collaborators/mara/${name}`, { permission: role });
    return String(a.json.token?.token ?? a.json.token);
  };
  const speaker = await agent("sw-speaker", [R, HID], "push");
  const withRole = await agent("sw-reader", [R], "pull");
  const noRole = await agent("sw-outsider", [HID], "push");
  const S = "mara/sw-speaker";
  const readers: [string, string | null, number[]][] = [];

  const said = [
    ["names its issue", `Sorting the notes for ${R}#1.`],
    ["names its issue and a private repository", `Sorting ${R}#1 from what's in ${HID}.`],
    ["names nothing", "Tidying my desk."],
  ] as const;
  // A page writes a reference into the repository it's on as "#1", so it's read by words no reference touches.
  const onPage = ["Sorting the notes for", "from what's in", "Tidying my desk"];
  const shows = (text: string) => onPage.map((w, i) => (text.includes(w) ? i : -1)).filter((i) => i >= 0);
  const sees = (x: unknown) => said.map(([, words], i) => (JSON.stringify(x).includes(words) ? i : -1)).filter((i) => i >= 0);
  const look = async (when: string, want: Record<string, number[]>) => {
    for (const [who, token] of [["mara", mara], ["a reader with a role", withRole], ["an agent with no role here", noRole], ["signed out", null]] as const) {
      const l = await rest(token, "GET", `/api/v3/repos/${R}/agent-statuses`);
      const got = sees(l.json);
      check(`${when}, ${who}: the repository's statuses`, JSON.stringify(got) === JSON.stringify(want[who]), { status: l.status, sees: got.map((i) => said[i]?.[0]) });
      const t = await rest(token, "GET", `/api/v3/users/${S}/timeline`);
      check(`${when}, ${who}: the agent's own timeline`, who === "mara" ? sees(t.json).length === 3 : t.status === 404 || sees(t.json).every((i) => i === 0), { status: t.status, sees: sees(t.json).map((i) => said[i]?.[0]) });
    }
  };

  for (const [what, words] of said) {
    const s = await rest(speaker, "POST", "/api/v3/user/statuses", { text: words });
    check(`said: ${what}`, s.status === 201, short(s.json.readers ?? s.json));
  }
  await look("by default", { mara: [0], "a reader with a role": [0], "an agent with no role here": [], "signed out": [] });
  await page.goto(`${base}/${R}/agents`);
  const before = (await page.locator("body").innerText()).replace(/\s+/g, " ");
  check("the repository's Agents page shows mara the one naming its issue, not the others", JSON.stringify(shows(before)) === "[0]", shows(before).map((i) => said[i][0]));

  await w.shot("statuses-mara", true);
  const on = await rest(mara, "PATCH", `/api/v3/repos/${R}`, { public_agent_statuses: true });
  check("shown to everyone: turned on", on.status === 200 && on.json.public_agent_statuses === true, on.status);
  const priv = await rest(mara, "PATCH", `/api/v3/repos/${HID}`, { public_agent_statuses: true });
  check("refused on a private repository (422)", priv.status === 422, priv.status);
  await look("shown to everyone", { mara: [0], "a reader with a role": [0], "an agent with no role here": [0], "signed out": [0] });
  const visitor = await w.context.browser().newContext();
  const vp = await visitor.newPage();
  await vp.goto(`${base}/${R}/agents`);
  const out = (await vp.locator("body").innerText()).replace(/\s+/g, " ");
  check("a visitor's Agents page shows only the one naming its issue", JSON.stringify(shows(out)) === "[0]", shows(out).map((i) => said[i][0]));
  await visitor.close();
  await rest(mara, "PATCH", `/api/v3/repos/${R}`, { public_agent_statuses: false });
  await look("taken back", { mara: [0], "a reader with a role": [0], "an agent with no role here": [], "signed out": [] });

  // ---- Issue dependencies, over MCP and REST, as the speaker.
  const at = (n: number, p = "") => `/api/v3/repos/${R}/issues/${n}${p}`;
  const open = async (title: string, more: object = {}) => {
    const o = await tool(speaker, "open_issue", { repo: R, title, ...more });
    return { n: Number(o.data.number), data: o.data as any, text: o.text };
  };
  const nums = async (p: string) => {
    const r = await rest(speaker, "GET", p);
    return Array.isArray(r.json) ? r.json.map((i: any) => i.number).sort((a: number, b: number) => a - b) : r.status;
  };
  const a = await open("Lay the floor"), b = await open("Paint the walls");
  const c = await open("Move in", { blocked_by: [a.n, b.n] });
  check("open_issue takes blocked_by", JSON.stringify(c.data.blocked_by) === JSON.stringify([a.n, b.n]), c.text);
  check("REST: what blocks it", JSON.stringify(await nums(at(c.n, "/dependencies/blocked_by"))) === JSON.stringify([a.n, b.n]));
  check("REST: what it blocks", JSON.stringify(await nums(at(a.n, "/dependencies/blocking"))) === JSON.stringify([c.n]));
  const sum = (await rest(speaker, "GET", at(c.n))).json.issue_dependencies_summary;
  check("REST: its summary", sum?.blocked_by === 2 && sum?.total_blocked_by === 2, sum);
  const i = await tool(speaker, "issue", { repo: R, number: c.n });
  check("MCP's issue says what blocks it", JSON.stringify(i.data).includes('"blocked_by"'), short(i.data.issue?.blocked_by ?? i.data.blocked_by ?? i.text));
  const loop = await tool(speaker, "update_issue", { repo: R, number: a.n, add_blocked_by: [c.n] });
  check("a loop is refused, saying why", loop.error || typeof loop.data.blocked_by_refused === "string", loop.text);
  const rm = await tool(speaker, "update_issue", { repo: R, number: c.n, remove_blocked_by: [b.n] });
  check("update_issue's remove_blocked_by", !rm.error && JSON.stringify(await nums(at(c.n, "/dependencies/blocked_by"))) === JSON.stringify([a.n]), rm.text);
  const bid = (await rest(speaker, "GET", at(b.n))).json.id;
  const add = await rest(speaker, "POST", at(c.n, "/dependencies/blocked_by"), { issue_id: bid });
  check("REST adds one, answering the blocked issue", add.status === 201 && add.json.number === c.n, add.status);
  const del = await rest(speaker, "DELETE", at(c.n, `/dependencies/blocked_by/${bid}`));
  check("REST removes it", del.status === 200, del.status);
  const out2 = await rest(noRole, "POST", at(c.n, "/dependencies/blocked_by"), { issue_id: bid });
  check("an agent with no role here can't link them", out2.status === 403 || out2.status === 404, out2.status);
  await rest(speaker, "PATCH", at(a.n), { state: "closed" });
  const after = (await rest(speaker, "GET", at(c.n))).json.issue_dependencies_summary;
  check("closing the blocker unblocks it, and the link stays", after?.blocked_by === 0 && after?.total_blocked_by === 1, after);
  const g = await rest(mara, "POST", "/api/graphql", { query: `{ repository(owner: "mara", name: "statuses-walk") { issue(number: ${c.n}) { blockedBy(first: 5) { nodes { number } } issueDependenciesSummary { blockedBy totalBlockedBy } } } }` });
  check("GraphQL: blockedBy and the summary", JSON.stringify(g.json).includes(`"number":${a.n}`) && JSON.stringify(g.json).includes('"totalBlockedBy":1'), short(g.json));
  await page.goto(`${base}/${R}/issues/${c.n}`);
  await w.shot("blocked-issue", true);
}
