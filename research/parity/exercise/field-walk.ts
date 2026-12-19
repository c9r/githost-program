// P17 for agents: a Project's fields made with MCP's project_add_field (githost main 84f274d3b4 or later),
// on githost's own seeded team. In a githost checkout holding this folder:
//   node scripts/look.ts --walk <path to this file>
// It makes a Project of harbor's through GraphQL, then over MCP: a date and a single select, values set on a
// draft by those fields' names, and the refusals (a name already used, options on a date, a type that isn't
// one, a select with no options). Then the page: the roadmap offers the new date field, and the table shows
// the values. Every write is read back through GraphQL or a fresh load.
export default async function walk(w: any) {
  const B: string = w.base, T: string = w.seed.token, ORG = process.env.WALK_ORG ?? "harbor";
  const say = (...a: unknown[]) => console.log("field-walk:", ...a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))));
  const gql = async (query: string, variables: Record<string, unknown> = {}) => (await (await fetch(`${B}/api/graphql`, { method: "POST", headers: { authorization: `Bearer ${T}`, "content-type": "application/json" }, body: JSON.stringify({ query, variables }) })).json()) as any;
  let sid: string | null = null, id = 0;
  const rpc = async (method: string, params?: unknown) => {
    const r = await fetch(`${B}/mcp`, { method: "POST", headers: { authorization: `Bearer ${T}`, "content-type": "application/json", accept: "application/json, text/event-stream", ...(sid ? { "mcp-session-id": sid } : {}) }, body: JSON.stringify(params === undefined ? { jsonrpc: "2.0", method } : { jsonrpc: "2.0", id: ++id, method, params }) });
    sid = r.headers.get("mcp-session-id") ?? sid; const t = await r.text(); const line = t.split("\n").find((l) => l.startsWith("data:"));
    try { return JSON.parse(line ? line.slice(5) : t); } catch { return { status: r.status, raw: t.slice(0, 300) }; }
  };
  const call = async (name: string, args: unknown) => {
    const r = await rpc("tools/call", { name, arguments: args }); const text = String(r.result?.content?.map((x: any) => x.text).join("\n") ?? JSON.stringify(r.error ?? r)).replace(/\s+/g, " ");
    say(`${name} ${JSON.stringify(args)} ->`, r.result?.isError ? "refused:" : "", text.slice(0, 500)); return { ok: !!r.result && !r.result.isError, text };
  };
  await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "field-walk", version: "0" } }); await rpc("notifications/initialized");
  const listed = await rpc("tools/list", {}); const tool = listed.result?.tools?.find((t: any) => t.name === "project_add_field");
  w.check("MCP lists project_add_field", !!tool, tool?.inputSchema?.properties?.type);
  if (!tool) return;

  // A Project of harbor's with one draft.
  const org = (await gql(`{organization(login:"${ORG}"){id}}`)).data?.organization?.id;
  const made = await gql(`mutation($o:ID!){createProjectV2(input:{ownerId:$o,title:"Fields by an agent"}){projectV2{id number}}}`, { o: org });
  const p = made.data?.createProjectV2?.projectV2; w.check("a Project was made for the walk", !!p, made.errors);
  if (!p) return;
  const at = { owner: ORG, number: p.number };
  const draft = await call("project_add_item", { ...at, title: "Ship the field tool" });
  const item = Number(draft.text.match(/"item"\s*:\s*(\d+)/)?.[1] ?? draft.text.match(/item[^0-9]{0,12}(\d+)/i)?.[1]);
  w.check("a draft was added", draft.ok && item > 0, draft.text.slice(0, 200));

  const fields = async () => (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{fields(first:40){nodes{... on ProjectV2FieldCommon{name dataType} ... on ProjectV2SingleSelectField{options{name}}}}}}}`, { p: p.id })).data?.node?.fields?.nodes ?? [];
  const date = await call("project_add_field", { ...at, name: "Ship by", type: "date" });
  const sel = await call("project_add_field", { ...at, name: "Risk", type: "single_select", options: ["Low", "Medium", "High"] });
  const num = await call("project_add_field", { ...at, name: "Points", type: "number" });
  const txt = await call("project_add_field", { ...at, name: "Owner note", type: "text" });
  const f = await fields(); say("fields now:", f.map((x: any) => `${x.name}:${x.dataType}${x.options ? "[" + x.options.map((o: any) => o.name).join(",") + "]" : ""}`));
  const has = (n: string, t: string) => f.some((x: any) => x.name === n && x.dataType === t);
  w.check("a date field was made, and GraphQL lists it", date.ok && has("Ship by", "DATE"), date.text.slice(0, 200));
  w.check("a single select was made with its options in order", sel.ok && JSON.stringify(f.find((x: any) => x.name === "Risk")?.options?.map((o: any) => o.name)) === '["Low","Medium","High"]', sel.text.slice(0, 200));
  w.check("a number and a text field were made", num.ok && txt.ok && has("Points", "NUMBER") && has("Owner note", "TEXT"));

  // Refusals, each with a reason, and nothing made by them.
  for (const [what, args] of [
    ["a name already used", { ...at, name: "Ship by", type: "date" }],
    ["options on a date", { ...at, name: "Due", type: "date", options: ["x"] }],
    ["a single select with no options", { ...at, name: "Size", type: "single_select" }],
    ["a type that isn't one", { ...at, name: "Sprint", type: "iteration" }],
    ["a Project that doesn't exist", { owner: ORG, number: 9999, name: "X", type: "text" }],
  ] as const) { const r = await call("project_add_field", args); w.check(`refused: ${what}, with a reason`, !r.ok && r.text.length > 10, r.text.slice(0, 200)); }
  w.check("the refusals made no field", (await fields()).length === f.length);

  // Values by the new fields' names, read back.
  if (item > 0) {
    const set = await call("project_set_item", { ...at, item, values: { "Ship by": "2027-01-15", Risk: "High", Points: 3, "Owner note": "set by an agent" } });
    const v = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:5){nodes{fieldValues(first:30){nodes{... on ProjectV2ItemFieldDateValue{date field{... on ProjectV2FieldCommon{name}}} ... on ProjectV2ItemFieldSingleSelectValue{name field{... on ProjectV2FieldCommon{name}}} ... on ProjectV2ItemFieldNumberValue{number field{... on ProjectV2FieldCommon{name}}} ... on ProjectV2ItemFieldTextValue{text field{... on ProjectV2FieldCommon{name}}}}}}}}}}`, { p: p.id });
    const vals = (v.data?.node?.items?.nodes?.[0]?.fieldValues?.nodes ?? []).filter((x: any) => x.field).map((x: any) => `${x.field.name}=${x.date ?? x.name ?? x.number ?? x.text}`);
    say("values:", vals);
    w.check("values set by the new fields' names were kept", set.ok && ["Ship by=2027-01-15", "Risk=High", "Points=3", "Owner note=set by an agent"].every((s) => vals.includes(s)), vals);
  }

  // The page: the roadmap offers the field, and the table shows the values.
  const { page } = w;
  await page.goto(`${B}/orgs/${ORG}/projects/${p.number}/views/1?layout=roadmap`, { timeout: 60_000 });
  const rm = (await page.innerText("main")).replace(/\s+/g, " ");
  w.check("the roadmap no longer says the Project has no date fields", !/has no date fields/.test(rm), rm.slice(0, 300));
  await w.shot("field-walk-roadmap");
  await page.goto(`${B}/orgs/${ORG}/projects/${p.number}/views/1`, { timeout: 60_000 });
  const plus = page.locator('main button[aria-label*="field" i], main [popovertarget*="field" i]').first();
  if (await plus.count()) { await plus.click().catch(() => {}); await page.waitForTimeout(500); }
  const tb = (await page.innerText("main")).replace(/\s+/g, " ");
  w.check("the table's field menu offers the new fields", ["Ship by", "Risk", "Points", "Owner note"].every((n) => tb.includes(n)), tb.slice(0, 400));
  await w.shot("field-walk-table");
}
