// P21 as an agent: archive an item, list the archived ones, restore it, and delete one, over GraphQL.
import { readFileSync } from "node:fs";
import { gql, say, tmp } from "./lib.ts";
const p = JSON.parse(readFileSync(`${tmp}/recheck.json`, "utf8")).agent.id;
const list = async (states = "") => { const r = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:30${states}){totalCount nodes{id isArchived content{... on Issue{title} ... on PullRequest{title} ... on DraftIssue{title}}}}}}}`, { p }); return r.errors ? { errors: r.errors } : r.data.node.items; };
const brief = (l: any) => l.errors ?? { total: l.totalCount, items: l.nodes.map((n: any) => `${n.content?.title}${n.isArchived ? " (archived)" : ""}`) };
const made = await gql(`mutation($p:ID!){addProjectV2DraftIssue(input:{projectId:$p,title:"To archive, then delete"}){projectItem{id}}}`, { p });
const i = made.data.addProjectV2DraftIssue.projectItem.id; say("made; listed:", brief(await list()));
say("archive:", await gql(`mutation($p:ID!,$i:ID!){archiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{isArchived}}}`, { p, i }));
say("default list:", brief(await list())); say("archived only:", brief(await list(", archivedStates:[ARCHIVED]")));
say("restore:", await gql(`mutation($p:ID!,$i:ID!){unarchiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{isArchived}}}`, { p, i }));
say("delete:", await gql(`mutation($p:ID!,$i:ID!){deleteProjectV2Item(input:{projectId:$p,itemId:$i}){deletedItemId}}`, { p, i }));
say("after:", brief(await list()), "archived:", brief(await list(", archivedStates:[ARCHIVED]")));
