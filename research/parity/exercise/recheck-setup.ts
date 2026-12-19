// Five Projects of one organization's for the re-check scripts, one each, so those can run side by side:
// views, items, roadmap, admin, agent. Each has fields of every kind and the same items, made through
// GraphQL as an agent would (several mutations to a request, to stay under the secondary limit).
// Writes $TMPDIR/recheck.json.
import { writeFileSync } from "node:fs";
import { api, gql, OWNER, REPO, say, tmp } from "./lib.ts";

const must = (what: string, r: any) => {
  if (r?.data === undefined || r.errors) throw new Error(`${what}: ${JSON.stringify(r).slice(0, 400)}`);
  return r.data;
};
const made: { number: number; node_id: string; title: string }[] = [];
for (const t of ["Recheck one", "Recheck two", "Recheck three", "Recheck four", "Recheck by reference", "Recheck by address"]) {
  const r = await api("POST", `/api/v3/repos/${REPO}/issues`, { title: t }); if (r.status !== 201) throw new Error(`issue: ${JSON.stringify(r).slice(0, 300)}`);
  made.push(r.json as any); await new Promise((ok) => setTimeout(ok, 700));
}
const [o, name] = REPO.split("/");
const start = must("ids", await gql(`query($o:String!,$r:String!){organization(login:$o){id} repository(owner:$o,name:$r){pullRequests(first:1,states:OPEN){nodes{id number title}}}}`, { o, r: name }));
const contents = [...made.slice(0, 4).map((i) => ({ id: i.node_id, number: i.number, title: i.title })), ...start.repository.pullRequests.nodes];
const out: Record<string, unknown> = {};
for (const name of ["views", "items", "roadmap", "admin", "agent"]) {
  const p = must("project", await gql(`mutation($o:ID!,$t:String!){createProjectV2(input:{ownerId:$o,title:$t}){projectV2{id number}}}`, { o: start.organization.id, t: `Recheck ${name}` })).createProjectV2.projectV2;
  must("fields", await gql(`mutation($p:ID!){
    a:createProjectV2Field(input:{projectId:$p,name:"Priority",dataType:SINGLE_SELECT,singleSelectOptions:[{name:"P0",color:RED},{name:"P1",color:YELLOW}]}){clientMutationId}
    b:createProjectV2Field(input:{projectId:$p,name:"Sprint",dataType:ITERATION,iterationConfiguration:{startDate:"2026-12-14",duration:14,iterations:[]}}){clientMutationId}
    c:createProjectV2Field(input:{projectId:$p,name:"Start",dataType:DATE}){clientMutationId}
    d:createProjectV2Field(input:{projectId:$p,name:"Target",dataType:DATE}){clientMutationId}
    e:createProjectV2Field(input:{projectId:$p,name:"Estimate",dataType:NUMBER}){clientMutationId}
    f:createProjectV2Field(input:{projectId:$p,name:"Notes",dataType:TEXT}){clientMutationId}}`, { p: p.id }));
  const fields = must("read fields", await gql(`query($p:ID!){node(id:$p){... on ProjectV2{fields(first:30){nodes{... on ProjectV2FieldCommon{id databaseId name} ... on ProjectV2SingleSelectField{options{id name}}}}}}}`, { p: p.id })).node.fields.nodes;
  const F = Object.fromEntries(fields.map((f: any) => [f.name, f]));
  // Two to a request: a request may make ten subrequests, and each item added counts several.
  const ids: string[] = [];
  for (let i = 0; i < contents.length; i += 2) {
    const two = contents.slice(i, i + 2);
    const r = must("items", await gql(`mutation($p:ID!){${two.map((c, k) => `i${k}:addProjectV2ItemById(input:{projectId:$p,contentId:"${c.id}"}){item{id}}`).join("\n")}}`, { p: p.id }));
    two.forEach((_, k) => ids.push(r[`i${k}`].item.id));
  }
  must("draft", await gql(`mutation($p:ID!){addProjectV2DraftIssue(input:{projectId:$p,title:"A draft to open",body:"Its body."}){projectItem{id}}}`, { p: p.id }));
  const set = (k: number, i: number, f: string, v: string) => `s${k}:updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:"${ids[i]}",fieldId:"${F[f].id}",value:${v}}){clientMutationId}`;
  const opt = (f: string, n: string) => `{singleSelectOptionId:"${F[f].options.find((o: any) => o.name === n).id}"}`;
  const values = [
    set(0, 0, "Status", opt("Status", "Todo")), set(1, 1, "Status", opt("Status", "In Progress")),
    set(2, 0, "Priority", opt("Priority", "P0")), set(3, 1, "Priority", opt("Priority", "P1")),
    set(4, 0, "Estimate", "{number:2}"), set(5, 1, "Estimate", "{number:5}"),
    set(6, 0, "Start", '{date:"2026-12-14"}'), set(7, 0, "Target", '{date:"2026-12-20"}'),
  ];
  for (let i = 0; i < values.length; i += 3) must("values", await gql(`mutation($p:ID!){${values.slice(i, i + 3).join("\n")}}`, { p: p.id }));
  out[name] = { ...p, fields: Object.fromEntries(fields.map((f: any) => [f.name, f.databaseId])), first: contents[0], second: contents[1], byRef: made[4]!.number, byAddress: made[5]!.number };
  say(`Recheck ${name}: ${OWNER}'s #${p.number}, ${ids.length + 1} items`);
}
writeFileSync(`${tmp}/recheck.json`, JSON.stringify(out));
