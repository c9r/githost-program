// The Projects model through GraphQL, as an agent: fields of each kind, items, drafts, values,
// views of each layout, rename/close/readme, archive, position, link. Prints each result briefly.
import { gql, api, say } from "./lib.ts";

const show = (label: string, r: any) =>
  say(label, r?.errors ? "ERR " + JSON.stringify(r.errors).slice(0, 300) : r?.data !== undefined ? JSON.stringify(r.data).slice(0, 300) : "RAW " + JSON.stringify(r).slice(0, 300));

const p = await gql(`{organization(login:"geo"){id projectV2(number:1){id title fields(first:30){nodes{... on ProjectV2FieldCommon{id name dataType}}} views(first:10){nodes{id number name layout}}}}}`);
show("project:", p);
const PID: string = p.data.organization.projectV2.id;

const fields: Record<string, any> = {};
for (const [name, dataType, extra] of [
  ["Priority", "SINGLE_SELECT", { singleSelectOptions: [{ name: "P0", color: "RED", description: "" }, { name: "P1", color: "YELLOW", description: "" }, { name: "P2", color: "GRAY", description: "" }] }],
  ["Sprint", "ITERATION", { iterationConfiguration: { startDate: "2026-12-14", duration: 14, iterations: [] } }],
  ["Start", "DATE", {}],
  ["Target", "DATE", {}],
  ["Estimate", "NUMBER", {}],
  ["Notes", "TEXT", {}],
  ["Areas", "MULTI_SELECT", { singleSelectOptions: [{ name: "api", color: "BLUE", description: "" }] }],
] as const) {
  if (p.data.organization.projectV2.fields.nodes.some((f: any) => f.name === name)) continue;
  const r = await gql(`mutation($i:CreateProjectV2FieldInput!){createProjectV2Field(input:$i){projectV2Field{... on ProjectV2FieldCommon{id name dataType} ... on ProjectV2SingleSelectField{options{id name}} ... on ProjectV2IterationField{configuration{iterations{id title startDate}}}}}}`, { i: { projectId: PID, name, dataType, ...extra } });
  show(`field ${name} ${dataType}:`, r);
  fields[name] = r.data?.createProjectV2Field?.projectV2Field;
}

// Issues from atlas, and a draft
const issues = await gql(`{repository(owner:"geo",name:"atlas"){issues(first:5,states:OPEN){nodes{id number title}} pullRequests(first:1,states:OPEN){nodes{id number}}}}`);
show("atlas issues:", issues);
const items: string[] = [];
for (const n of [...issues.data.repository.issues.nodes, ...issues.data.repository.pullRequests.nodes]) {
  const r = await gql(`mutation($i:AddProjectV2ItemByIdInput!){addProjectV2ItemById(input:$i){item{id type}}}`, { i: { projectId: PID, contentId: n.id } });
  show(`add #${n.number}:`, r);
  if (r.data?.addProjectV2ItemById?.item) items.push(r.data.addProjectV2ItemById.item.id);
}
const d = await gql(`mutation($i:AddProjectV2DraftIssueInput!){addProjectV2DraftIssue(input:$i){projectItem{id type content{... on DraftIssue{id title}}}}}`, { i: { projectId: PID, title: "Draft: write the runbook", body: "from the API" } });
show("draft:", d);
const draftItem = d.data?.addProjectV2DraftIssue?.projectItem;
if (draftItem) items.push(draftItem.id);
if (draftItem) show("draft edit:", await gql(`mutation($i:UpdateProjectV2DraftIssueInput!){updateProjectV2DraftIssue(input:$i){draftIssue{title}}}`, { i: { draftIssueId: draftItem.content.id, title: "Draft: write the cutover runbook" } }));

// Status field and values
const all = await gql(`query($id:ID!){node(id:$id){... on ProjectV2{fields(first:30){nodes{... on ProjectV2FieldCommon{id name dataType} ... on ProjectV2SingleSelectField{options{id name}} ... on ProjectV2IterationField{configuration{iterations{id title}}}}}}}}`, { id: PID });
const byName = Object.fromEntries(all.data.node.fields.nodes.map((f: any) => [f.name, f]));
say("fields now:", Object.values(byName).map((f: any) => `${f.name}:${f.dataType}${f.options ? "[" + f.options.map((o: any) => o.name).join("/") + "]" : ""}${f.configuration ? "[" + f.configuration.iterations.map((i: any) => i.title).join("/") + "]" : ""}`).join(", "));
const set = async (item: string, field: string, value: Record<string, unknown>) =>
  show(`set ${field}=${JSON.stringify(value)}:`, await gql(`mutation($i:UpdateProjectV2ItemFieldValueInput!){updateProjectV2ItemFieldValue(input:$i){projectV2Item{id}}}`, { i: { projectId: PID, itemId: item, fieldId: byName[field].id, value } }));
const status = byName["Status"];
const opts = status?.options ?? [];
for (let k = 0; k < items.length; k++) {
  if (opts.length) await set(items[k]!, "Status", { singleSelectOptionId: opts[k % opts.length].id });
  await set(items[k]!, "Priority", { singleSelectOptionId: byName["Priority"].options[k % 3].id });
  await set(items[k]!, "Start", { date: `2026-12-${String(10 + k * 3).padStart(2, "0")}` });
  await set(items[k]!, "Target", { date: `2026-12-${String(14 + k * 3).padStart(2, "0")}` });
  await set(items[k]!, "Estimate", { number: k + 1 });
  if (k === 0) {
    await set(items[k]!, "Notes", { text: "note" });
    const it = byName["Sprint"]?.configuration?.iterations?.[0];
    if (it) await set(items[k]!, "Sprint", { iterationId: it.id });
    if (byName["Areas"]) await set(items[k]!, "Areas", { singleSelectOptionId: byName["Areas"].options?.[0]?.id });
  }
}
// Clear, position
show("clear Notes:", await gql(`mutation($i:ClearProjectV2ItemFieldValueInput!){clearProjectV2ItemFieldValue(input:$i){projectV2Item{id}}}`, { i: { projectId: PID, itemId: items[0], fieldId: byName["Notes"].id } }));
show("position:", await gql(`mutation($i:UpdateProjectV2ItemPositionInput!){updateProjectV2ItemPosition(input:$i){items(first:3){nodes{id}}}}`, { i: { projectId: PID, itemId: items[items.length - 1], afterId: null } }));

// Views of each layout
for (const [name, layout] of [["Board", "BOARD_LAYOUT"], ["Roadmap", "ROADMAP_LAYOUT"], ["Scratch", "TABLE_LAYOUT"]]) {
  show(`view ${name}:`, await gql(`mutation($i:CreateProjectV2ViewInput!){createProjectV2View(input:$i){projectV2View{id number name layout}}}`, { i: { projectId: PID, name, layout } }));
}
const vs = await gql(`query($id:ID!){node(id:$id){... on ProjectV2{views(first:10){nodes{id number name layout filter}}}}}`, { id: PID });
show("views:", vs);
const scratch = vs.data.node.views.nodes.find((v: any) => v.name === "Scratch");
show("rename+filter view:", await gql(`mutation($i:UpdateProjectV2ViewInput!){updateProjectV2View(input:$i){projectV2View{name layout filter}}}`, { i: { viewId: scratch.id, name: "Scratch 2", filter: "priority:P0", layout: "BOARD_LAYOUT" } }));
show("delete view:", await gql(`mutation($i:DeleteProjectV2ViewInput!){deleteProjectV2View(input:$i){projectV2View{id}}}`, { i: { viewId: scratch.id } }));

// Archive / unarchive an item, delete one
show("archive:", await gql(`mutation($i:ArchiveProjectV2ItemInput!){archiveProjectV2Item(input:$i){item{id isArchived}}}`, { i: { projectId: PID, itemId: items[1] } }));
show("items incl archived:", await gql(`query($id:ID!){node(id:$id){... on ProjectV2{items(first:20,archivedStates:[ARCHIVED]){totalCount} all:items(first:20){totalCount}}}}`, { id: PID }));

// Project: rename, short description, readme
show("update project:", await gql(`mutation($i:UpdateProjectV2Input!){updateProjectV2(input:$i){projectV2{title shortDescription readme closed}}}`, { i: { projectId: PID, title: "Parity launch", shortDescription: "Probing the Projects model", readme: "# Readme\nWhat this board is for." } }));

// Link to a repo
const repo = await gql(`{repository(owner:"geo",name:"atlas"){id}}`);
show("link:", await gql(`mutation($i:LinkProjectV2ToRepositoryInput!){linkProjectV2ToRepository(input:$i){repository{name}}}`, { i: { projectId: PID, repositoryId: repo.data.repository.id } }));

// REST read of items with fields
const rest = await api("GET", "/api/v3/orgs/geo/projectsV2/1/items?per_page=5");
say("REST items:", rest.status, JSON.stringify(rest.json).slice(0, 300));
