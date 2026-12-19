// P24's Make public, and what it lets an outsider see: a Project holding a private repository's issues
// and a draft is made public, then read signed out and as someone with no access to that repository,
// on every page and through GraphQL, REST and MCP. Private titles must not appear. AS_OUTSIDER is the
// outsider's token. Ends private again. Prints where a title was found, never whose fault it is.
import { readFileSync } from "node:fs";
import { gql, say, tmp, B, OWNER } from "./lib.ts";
const all = JSON.parse(readFileSync(`${tmp}/recheck.json`, "utf8")), p = all.agent, outsider = process.env.AS_OUTSIDER!;
const secret = ["Recheck one", "Recheck two", "Recheck three", "Recheck four", "Recheck by reference", "Radius search for reverse lookups", "geo/atlas"];
const base = `/orgs/${OWNER}/projects/${p.number}`;
const ask = async (who: string, what: string, path: string, init: RequestInit = {}) => {
  const bearer = who === "signed out" ? {} : path.startsWith("/api") || path === "/mcp" ? { authorization: `Bearer ${outsider}` } : { cookie: `githost_session=${outsider}` };
  const r = await fetch(B + path, { ...init, redirect: "manual", headers: { ...bearer, ...(init.headers as object) }, signal: AbortSignal.timeout(90_000) });
  const t = await r.text(); const found = secret.filter((s) => t.includes(s));
  say(`${who} | ${what} | ${r.status}${r.headers.get("location") ? ` -> ${r.headers.get("location")}` : ""} | ${found.length ? `FOUND ${found.join(", ")}` : "no private title"} | Redacted ${(t.match(/redacted|can.t see|don.t have access/gi) ?? []).length} | draft ${t.includes("A draft to open")}`);
  return t;
};
const q = (query: string) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query }) });
const items = `{organization(login:"${OWNER}"){projectV2(number:${p.number}){title items(first:30){totalCount nodes{type content{... on Issue{title} ... on PullRequest{title} ... on DraftIssue{title}}}}}}}`;
const tool = (name: string, args: unknown) => ({ method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) });
const setPublic = async (v: boolean) => say(`\n== public: ${v}`, await gql(`mutation($p:ID!,$v:Boolean!){updateProjectV2(input:{projectId:$p,public:$v}){projectV2{public}}}`, { p: p.id, v }));
const round = async () => {
  for (const who of ["signed out", "outsider"]) {
    for (const path of ["/views/1", "/views/1?layout=board", "/views/1?layout=roadmap", "/views/2", "/views/1?filter=Recheck", "/views/1?filter=is%3Aissue", "/views/1?pane=issue&itemId=1", "/copy", "/settings", "/workflows"]) await ask(who, path, base + path);
    await ask(who, "the organization's list", `/orgs/${OWNER}/projects`);
    const t = await ask(who, "GraphQL items", "/api/graphql", q(items)); say("   ", t.slice(0, 700));
    await ask(who, "GraphQL items, searched by title", "/api/graphql", q(items.replace("first:30", 'first:30,query:"Recheck one"'))).then((x) => say("   ", x.slice(0, 300)));
    await ask(who, "REST items", `/api/v3/orgs/${OWNER}/projectsV2/${p.number}/items`);
    await ask(who, "MCP project_view", "/mcp", tool("project_view", { owner: OWNER, number: p.number })).then((x) => say("   ", x.slice(0, 700)));
  }
};
say("== private"); for (const who of ["signed out", "outsider"]) { await ask(who, "/views/1", `${base}/views/1`); await ask(who, "GraphQL items", "/api/graphql", q(items)); }
await setPublic(true); try { await round(); } finally { await setPublic(false); }

// The rest: MCP on the unfiltered view, what an outsider's settings page offers, and whether a write of theirs is refused.
await setPublic(true);
try {
  say("MCP, view 1:", (await ask("outsider", "MCP view 1", "/mcp", tool("project_view", { owner: OWNER, number: p.number, view: 1 }))).replace(/\\"/g, '"').replace(/.*"items":/, '"items":').slice(0, 900));
  const s = await ask("outsider", "/settings", `${base}/settings`); say("settings buttons:", [...s.matchAll(/<button[^>]*name="action"[^>]*value="([a-z]+)"/g)].map((m) => m[1]));
  const form = (path: string, body: Record<string, string>) => ask("outsider", `POST ${path}`, base + path, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", origin: B }, body: new URLSearchParams(body).toString() });
  await form("/settings", { action: "about", title: "Changed by an outsider", short_description: "" });
  await ask("outsider", "GraphQL rename", "/api/graphql", q(`mutation{updateProjectV2(input:{projectId:"${p.id}",title:"Changed by an outsider"}){projectV2{title}}}`)).then((x) => say("   ", x.slice(0, 300)));
  await ask("outsider", "MCP add a draft", "/mcp", tool("project_add_item", { owner: OWNER, number: p.number, title: "Added by an outsider" })).then((x) => say("   ", x.slice(0, 300)));
  say("the title now:", (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{title}}}`, { p: p.id })).data?.node.title);
} finally { await setPublic(false); }
