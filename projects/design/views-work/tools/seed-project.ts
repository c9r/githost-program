// A database-backed org Project on a demo:team instance (views-work, 2026-12-17): as mara, in harbor,
// "Harbor launch" with harbor/host's issues and a few drafts, a Priority select, Start and Target
// dates, and the views the owner's Project had (Board, By area, Mine, Done). It's what
// /orgs/harbor/projects/<n>/views/<v> is judged on.
//
//   BASE=http://127.0.0.1:<port> node seed-project.ts <demo-team workdir>
//
// Prints the Project's path. GitHub's GraphQL throughout (createProjectV2, …), as an agent would.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://127.0.0.1:8787";
const work = process.argv[2];
if (work === undefined) throw new Error("usage: node seed-project.ts <workdir>");
const seed = JSON.parse(readFileSync(join(work, "seed.json"), "utf8")) as { token?: string; mara?: { token: string } };
const token = seed.mara?.token ?? seed.token;
if (token === undefined) throw new Error("seed.json has no token for mara");

type J = Record<string, any>;
async function rest(path: string): Promise<J> {
  const r = await fetch(BASE + path, { headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`GET ${path} -> ${r.status} ${await r.text()}`);
  return (await r.json()) as J;
}
async function gql(query: string, variables: J = {}): Promise<J> {
  const r = await fetch(BASE + "/api/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const j = (await r.json()) as J;
  if (j.errors !== undefined) throw new Error(JSON.stringify(j.errors));
  return j.data as J;
}

const org = await rest("/api/v3/orgs/harbor");
const made = await gql(
  `mutation($o:ID!){createProjectV2(input:{ownerId:$o,title:"Harbor launch"}){projectV2{id number fields(first:30){nodes{... on ProjectV2FieldCommon{id name} ... on ProjectV2SingleSelectField{options{id name}}}}}}}`,
  { o: org.node_id },
);
const project = made.createProjectV2.projectV2;
const P = project.id as string;
await gql(`mutation($p:ID!){updateProjectV2(input:{projectId:$p,shortDescription:"Everything harbor/host needs before the first customer."}){projectV2{id}}}`, { p: P });
const status = project.fields.nodes.find((f: J) => f.name === "Status");

const field = async (name: string, dataType: string, options?: { name: string; color: string }[]) =>
  (
    await gql(
      `mutation($p:ID!,$n:String!,$t:ProjectV2CustomFieldType!,$o:[ProjectV2SingleSelectFieldOptionInput!]){createProjectV2Field(input:{projectId:$p,name:$n,dataType:$t,singleSelectOptions:$o}){projectV2Field{... on ProjectV2FieldCommon{id name} ... on ProjectV2SingleSelectField{options{id name}}}}}`,
      { p: P, n: name, t: dataType, o: options ?? null },
    )
  ).createProjectV2Field.projectV2Field as J;
const priority = await field("Priority", "SINGLE_SELECT", [
  { name: "P0", color: "RED" },
  { name: "P1", color: "ORANGE" },
  { name: "P2", color: "GRAY" },
]);
const area = await field("Area", "SINGLE_SELECT", [
  { name: "Git", color: "BLUE" },
  { name: "Web", color: "GREEN" },
  { name: "Agents", color: "PURPLE" },
]);
const start = await field("Start", "DATE");
const target = await field("Target", "DATE");

const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const set = (item: string, f: J, value: J) =>
  gql(`mutation($p:ID!,$i:ID!,$f:ID!,$v:ProjectV2FieldValue!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:$v}){projectV2Item{id}}}`, {
    p: P,
    i: item,
    f: f.id,
    v: value,
  });
const opt = (f: J, name: string) => ({ singleSelectOptionId: f.options.find((o: J) => o.name === name).id });

const issues = (await rest("/api/v3/repos/harbor/host/issues?state=all&per_page=30")) as unknown as J[];
const items: string[] = [];
for (const i of issues.slice(0, 14)) {
  const a = await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: P, c: i.node_id });
  items.push(a.addProjectV2ItemById.item.id);
}
for (const t of ["Write the pricing page", "Pick the launch date with sales", "Status page on its own domain"]) {
  const d = await gql(`mutation($p:ID!,$t:String!){addProjectV2DraftIssue(input:{projectId:$p,title:$t}){projectItem{id}}}`, { p: P, t });
  items.push(d.addProjectV2DraftIssue.projectItem.id);
}
const STATUS = ["Todo", "In Progress", "Done"];
const P_ = ["P0", "P1", "P2"];
const AREA = ["Git", "Web", "Agents"];
for (const [k, id] of items.entries()) {
  if (status !== undefined) await set(id, status, opt(status, STATUS[k % 3]!));
  await set(id, priority, opt(priority, P_[(k * 2) % 3]!));
  await set(id, area, opt(area, AREA[k % 3]!));
  // Most have dates, some one end only, a few none: the roadmap has all three to draw.
  if (k % 5 !== 4) await set(id, start, { date: day(-14 + k * 3) });
  if (k % 7 !== 3) await set(id, target, { date: day(-4 + k * 4) });
}

// The views: the first, as made, is the board; then the owner's others.
const views = await gql(`query($o:String!,$n:Int!){organization(login:$o){projectV2(number:$n){views(first:10){nodes{id name number layout}}}}}`, {
  o: "harbor",
  n: project.number,
});
const first = views.organization.projectV2.views.nodes[0];
await gql(`mutation($v:ID!){updateProjectV2View(input:{viewId:$v,name:"Board",layout:BOARD_LAYOUT}){projectV2View{id}}}`, { v: first.id });
for (const [name, layout, filter] of [
  ["By area", "TABLE_LAYOUT", ""],
  ["Mine", "BOARD_LAYOUT", "assignee:@me"],
  ["Done", "TABLE_LAYOUT", "status:Done"],
] as const) {
  const v = await gql(`mutation($p:ID!,$n:String!,$l:ProjectV2ViewLayout!){createProjectV2View(input:{projectId:$p,name:$n,layout:$l}){projectV2View{id}}}`, { p: P, n: name, l: layout });
  if (filter !== "")
    await gql(`mutation($v:ID!,$f:String!){updateProjectV2View(input:{viewId:$v,filter:$f}){projectV2View{id}}}`, { v: v.createProjectV2View.projectV2View.id, f: filter });
}
console.log(`seed-project: ${BASE}/orgs/harbor/projects/${String(project.number)}`);
