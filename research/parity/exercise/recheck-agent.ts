// P7, P8, P17 to P23, P28, P29 as an agent does them: the Projects tools over MCP, and GraphQL's
// saved view. Each change is read back with a fresh project_view or query. AS_TOKEN runs it as
// someone else, such as an agent.
import { readFileSync } from "node:fs";
import { B, gql, OWNER, REPO, say, tmp } from "./lib.ts";
import { call, mcp } from "./mcp.ts";
const p = JSON.parse(readFileSync(`${tmp}/recheck.json`, "utf8")).agent;
const at = { owner: OWNER, number: p.number };
const step = async (what: string, f: () => Promise<unknown>) => { say(`\n== ${what}`); try { await f(); } catch (e) { say("FAILED:", String(e).slice(0, 300)); } };
const data = (r: any) => { try { return r.result.structuredContent ?? JSON.parse(r.result.content[0].text); } catch { return {}; } };
const saved = async () => JSON.stringify((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:20){nodes{number name layout filter groupByFields(first:3){nodes{... on ProjectV2FieldCommon{name}}} verticalGroupByFields(first:3){nodes{... on ProjectV2FieldCommon{name}}} sortByFields(first:3){nodes{direction field{... on ProjectV2FieldCommon{name}}}} sliceByField{... on ProjectV2FieldCommon{name}} fieldSums{count fields{... on ProjectV2FieldCommon{name}}} roadmap{zoom startField{... on ProjectV2FieldCommon{name}} targetField{... on ProjectV2FieldCommon{name}} markers{kind}}}}}}}`, { p: p.id }))).slice(0, 2500);

await step("P29: the tools, and finding a Project", async () => {
  const l = await mcp("tools/list", {}, 2); say("tools:", l.result.tools.map((t: any) => t.name).filter((n: string) => /^(project|board)/.test(n)));
  await call("projects", { owner: OWNER, query: "Recheck" }); await call("projects", { repo: REPO }); await call("project_view", at);
});
let draft = 0;
await step("add an issue, a draft, and one that isn't there", async () => {
  await call("project_add_item", { ...at, repo: REPO, issue: p.byRef });
  const r = data(await call("project_add_item", { ...at, title: "Draft over MCP", body: "Its text." })); draft = Number(r.item?.item ?? r.item?.id ?? r.item ?? 0);
  await call("project_add_item", { ...at, repo: REPO, issue: 9999 });
});
await step("set every kind of field, move it, edit it, archive it, restore it", async () => {
  const i = { ...at, item: draft }; say("item:", draft);
  await call("project_set_item", { ...i, values: { Status: "Todo", Priority: "P0", Estimate: 3, Start: "2026-12-21", Notes: "over MCP" } });
  await call("project_set_item", { ...i, values: { Priority: "P9" } }); await call("project_set_item", { ...i, values: { Priority: null } });
  await call("project_set_item", { ...i, after: 0, title: "Draft over MCP, edited" });
  await call("project_set_item", { ...i, archived: true }); await call("project_view", at); await call("project_set_item", { ...i, archived: false });
});
await step("P7, P8: make a view, save all of it, change and move it", async () => {
  await call("project_save_view", { ...at, name: "By MCP", layout: "board", column_by: "Priority", slice_by: "Status", sort: [{ field: "Title", direction: "desc" }], sums: { fields: ["Estimate"], count: true }, filter: "is:issue" });
  say("saved:", await saved());
  await call("project_save_view", { ...at, view: 2, name: "By MCP, renamed" }); say("renamed, and the rest kept:", await saved());
  await call("project_save_view", { ...at, view: 2, after: 0 }); say("moved first:", await saved());
  await call("project_save_view", { ...at, view: 2, group_by: "No such field" });
});
await step("P8, P23: GraphQL saves a roadmap's dates, zoom and markers", async () => {
  const r = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:1){nodes{id}} fields(first:30){nodes{... on ProjectV2FieldCommon{id name}}}}}}`, { p: p.id });
  const id = (n: string) => r.data.node.fields.nodes.find((f: any) => f.name === n).id;
  const m = await gql(`mutation($v:ID!,$s:ID!,$t:ID!,$i:ID!,$g:ID!){updateProjectV2View(input:{viewId:$v,layout:ROADMAP_LAYOUT,configuration:{groupByFieldIds:[$g],roadmap:{startFieldId:$s,targetFieldId:$t,zoom:QUARTER,markers:[{kind:ITERATION,fieldId:$i}]}}}){projectV2View{number}}}`, { v: r.data.node.views.nodes[0].id, s: id("Start"), t: id("Target"), i: id("Sprint"), g: id("Status") });
  say("mutation:", m); say("saved:", await saved());
});
await step("P28: a repository's Projects, before and after linking one", async () => {
  const [o, r] = REPO.split("/"); const q = () => gql(`query($o:String!,$r:String!){repository(owner:$o,name:$r){id projectsV2(first:10){totalCount nodes{number title}}}}`, { o, r });
  const was = await q(); say("before:", was);
  say("link:", await gql(`mutation($p:ID!,$r:ID!){linkProjectV2ToRepository(input:{projectId:$p,repositoryId:$r}){repository{name}}}`, { p: p.id, r: was.data?.repository.id }));
  say("after:", await q());
});
say(`\non the page: ${B}/orgs/${OWNER}/projects/${p.number}`);
