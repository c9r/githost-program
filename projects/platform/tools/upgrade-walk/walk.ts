// An upgrade, walked: `seed` adds to the demo story on the old code and records every read; `check`
// reads the same on the new code, crawls the pages, and finishes what was left half done.
// node walk/walk.ts seed|check <base> <workdir> <scratch>
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Any = any; // eslint-disable-line
const [mode, base, work, scratch] = process.argv.slice(2) as [string, string, string, string];
const seed: Any = JSON.parse(readFileSync(join(work, "seed.json"), "utf8"));
const STATE = join(work, "walk.json");
const ORG = "geo";
const CI = `/api/v3/repos/${ORG}/walk-ci`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let bad = 0;
const say = (good: boolean, what: string): void => {
  if (!good) bad++;
  console.log(`${good ? "ok  " : "FAIL"} ${what}`);
};

interface Got { readonly status: number; readonly json: Any; readonly text: string }
async function call(method: string, path: string, body?: unknown, token: string | null = seed.token): Promise<Got> {
  for (let tries = 0; ; tries++) {
    const r = await fetch(base + path, {
      method, redirect: "manual",
      headers: { ...(token === null ? {} : { authorization: `Bearer ${token}` }), "content-type": "application/json",
        // A signed-out visitor's limit is per address, so each read is a visitor of its own.
        ...(token === null ? { "cf-connecting-ip": `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250)).join(".")}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const text = await r.text();
    if ((r.status === 429 || (r.status === 403 && /rate limit/i.test(text))) && tries < 8) {
      await sleep(Math.min(Number(r.headers.get("retry-after") ?? "10"), 90) * 1000);
      continue;
    }
    let json: Any = null;
    try { json = text === "" ? null : JSON.parse(text); } catch { /* not JSON */ }
    return { status: r.status, json, text };
  }
}
/** A call that must succeed, for the seed and where the next step needs its answer. */
async function must(method: string, path: string, body?: unknown, token?: string): Promise<Any> {
  const r = await call(method, path, body, token);
  if (r.status >= 300) throw new Error(`${method} ${path} -> ${String(r.status)} ${r.text.slice(0, 400)}`);
  return r.json;
}
async function gql(query: string, variables: unknown = {}, token?: string): Promise<Any> {
  const r = await must("POST", "/api/graphql", { query, variables }, token);
  if (r.errors !== undefined) throw new Error(`${query.slice(0, 80)} -> ${JSON.stringify(r.errors).slice(0, 400)}`);
  return r.data;
}
async function until<T>(what: string, f: () => Promise<T | undefined | false>, seconds = 60): Promise<T | undefined> {
  const t0 = performance.now();
  while (performance.now() - t0 < seconds * 1000) {
    const v = await f();
    if (v !== undefined && v !== false) {
      say(true, `${what} (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
      return v;
    }
    await sleep(500);
  }
  say(false, `${what}: not in ${String(seconds)} s`);
  return undefined;
}
/** One part; a part that throws is a failure and the rest go on. */
async function part(what: string, f: () => Promise<void>): Promise<void> {
  try { await f(); } catch (e) { say(false, `${what}: ${e instanceof Error ? e.message : String(e)}`); }
}
const git = (cwd: string, ...a: string[]): string =>
  execFileSync("git", ["-c", "user.name=walk", "-c", "user.email=walk@example.invalid", ...a], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const remote = (repo: string, token: string = seed.token): string => `${base.replace("://", `://x:${token}@`)}/${repo}.git`;
function put(dir: string, files: Record<string, string>, message: string): string {
  for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t); }
  git(dir, "add", "."); git(dir, "commit", "-qm", message);
  return git(dir, "rev-parse", "HEAD");
}

const JOB = (run: string) => `    runs-on: ubuntu-latest\n    steps:\n      - run: ${run}\n`;
const FILES = {
  "README.md": "walk\n",
  ".github/workflows/ok.yml": `name: OK\non:\n  push:\n    branches: [main, after]\njobs:\n  one:\n${JOB("echo one")}  two:\n    needs: one\n${JOB("echo two")}`,
  ".github/workflows/fails.yml": `name: Fails\non:\n  push:\n    branches: [main]\njobs:\n  no:\n${JOB("echo no && exit 3")}`,
  ".github/workflows/hold.yml": `name: Hold\non:\n  push:\n    branches: [hold, stopped]\njobs:\n  long:\n${JOB("sleep 1500")}`,
};
const PROJECT = `query($o:String!,$n:Int!){organization(login:$o){projectV2(number:$n){id number title shortDescription readme public closed template viewerCanUpdate
 fields(first:50){nodes{__typename ... on ProjectV2Field{id name dataType} ... on ProjectV2SingleSelectField{id name options{id name color description}} ... on ProjectV2IterationField{id name configuration{duration iterations{id title startDate duration}}}}}
 views(first:20){nodes{id number name layout filter fields(first:30){nodes{... on ProjectV2Field{name} ... on ProjectV2SingleSelectField{name} ... on ProjectV2IterationField{name}}} verticalGroupByFields(first:2){nodes{... on ProjectV2SingleSelectField{name}}}}}
 items(first:50,archivedStates:[ARCHIVED,NOT_ARCHIVED]){totalCount nodes{id type isArchived content{__typename ... on Issue{number title state} ... on PullRequest{number title state} ... on DraftIssue{title body}} fieldValues(first:20){nodes{__typename ... on ProjectV2ItemFieldTextValue{text} ... on ProjectV2ItemFieldNumberValue{number} ... on ProjectV2ItemFieldDateValue{date} ... on ProjectV2ItemFieldSingleSelectValue{optionId name} ... on ProjectV2ItemFieldIterationValue{iterationId title}}}}}}}}`;
const project = async (n: number): Promise<Any> => (await gql(PROJECT, { o: ORG, n })).organization.projectV2;

/** A retired agent's issue and the agent it made are its creator's. */
async function handed(w: Any, when: string, code: string): Promise<void> {
  const U = `/api/v3/users/${String(seed.human)}`;
  await until(`${code}: lead-${when}'s issue is its creator's`, async () => ((await must("GET", `${CI}/issues/${String(w[`${when}Issue`])}`)).assignees as Any[]).some((a) => a.login === seed.human), 60);
  await until(`${code}: the agent lead-${when} made is its creator's`, async () => (await must("GET", `${U}/kid-${when}`)).creator?.login === seed.human, 60);
  say((await must("GET", `${U}/lead-${when}`)).retired_at !== undefined, `${code}: lead-${when} reads retired`);
}

// ---------------------------------------------------------------- the old code
async function more(): Promise<Any> {
  const w: Any = {};
  const agent = await must("POST", "/api/v3/user/agents", { name: "walker" });
  w.agent = { name: `${seed.human}/walker`, token: agent.token };
  await must("POST", `/api/v3/orgs/${ORG}/repos`, { name: "walk-ci", private: true });
  await must("PUT", `${CI}/collaborators/${encodeURIComponent(w.agent.name)}`, { permission: "push" });
  await must("PATCH", CI, { allow_auto_merge: true });
  const dir = mkdtempSync(join(scratch, "seed-"));
  git(dir, "init", "-q", "-b", "main");
  w.first = put(dir, FILES, "first");
  git(dir, "push", "-q", remote(`${ORG}/walk-ci`), "main");
  const runs = async (): Promise<Any[]> => (await must("GET", `${CI}/actions/runs`)).workflow_runs;
  const named = async (name: string, branch: string) => (await runs()).find((r) => r.name === name && r.head_branch === branch);
  for (const [name, want] of [["OK", "success"], ["Fails", "failure"]] as const)
    await until(`old: the run ${name} ends ${want}`, async () => (await named(name, "main"))?.conclusion === want, 180);
  w.ok = (await named("OK", "main"))?.id;
  w.fails = (await named("Fails", "main"))?.id;
  git(dir, "push", "-q", remote(`${ORG}/walk-ci`), "main:refs/heads/stopped");
  const stopped = await until("old: a run in progress", async () => { const r = await named("Hold", "stopped"); return r?.status === "in_progress" && r; }, 120);
  if (stopped !== undefined) {
    await must("POST", `${CI}/actions/runs/${String(stopped.id)}/cancel`);
    await until("old: it's canceled", async () => (await named("Hold", "stopped"))?.conclusion === "cancelled", 120);
    w.stopped = stopped.id;
  }
  git(dir, "push", "-q", remote(`${ORG}/walk-ci`), "main:refs/heads/hold");
  w.hold = (await until("old: a run left in progress", async () => { const r = await named("Hold", "hold"); return r?.status === "in_progress" && r; }, 120))?.id;
  // A pull request armed to merge when its check passes, which nobody reports until after the upgrade.
  await must("PUT", `${CI}/branches/main/protection`, { required_status_checks: { strict: false, contexts: ["gate"] }, required_pull_request_reviews: null, enforce_admins: true, restrictions: null });
  git(dir, "checkout", "-q", "-b", "armed");
  w.armedSha = put(dir, { "ARMED.md": "merges when its check passes\n" }, "armed");
  git(dir, "push", "-q", remote(`${ORG}/walk-ci`, w.agent.token), "armed");
  const pull = await must("POST", `${CI}/pulls`, { title: "Armed to merge", head: "armed", base: "main", body: "@ines: merges once `gate` passes." }, w.agent.token);
  w.armed = pull.number;
  await must("GET", `${CI}/pulls/${String(w.armed)}`);
  await gql("mutation($p:ID!){enablePullRequestAutoMerge(input:{pullRequestId:$p,mergeMethod:SQUASH}){pullRequest{autoMergeRequest{mergeMethod}}}}", { p: pull.node_id });
  say((await must("GET", `${CI}/pulls/${String(w.armed)}`)).auto_merge !== null, "old: the pull request is armed");
  const issues: Any[] = [];
  for (const t of ["Write the plan", "Build it", "Tell people"]) issues.push(await must("POST", `${CI}/issues`, { title: t, body: `${t}, @${seed.human}.` }, w.agent.token));
  w.issues = issues.map((i) => i.number);
  // An organization's Project in use: fields, views with a filter, items of each kind, one archived.
  const org = await must("GET", `/api/v3/orgs/${ORG}`);
  const made = async (title: string): Promise<Any> => (await gql("mutation($o:ID!,$t:String!){createProjectV2(input:{ownerId:$o,title:$t}){projectV2{id number}}}", { o: org.node_id, t: title })).createProjectV2.projectV2;
  const p = await made("Launch");
  w.project = p.number; w.projectId = p.id;
  await gql("mutation($p:ID!){updateProjectV2(input:{projectId:$p,shortDescription:\"The launch\",readme:\"# Launch\\n\\nWhat's left.\"}){projectV2{id}}}", { p: p.id });
  const field = async (input: string): Promise<void> => { await gql(`mutation($p:ID!){createProjectV2Field(input:{projectId:$p,${input}}){projectV2Field{__typename}}}`, { p: p.id }); };
  await field('name:"Note",dataType:TEXT');
  await field('name:"Size",dataType:NUMBER');
  await field('name:"Due",dataType:DATE');
  await field('name:"Area",dataType:SINGLE_SELECT,singleSelectOptions:[{name:"Map",color:BLUE,description:"tiles"},{name:"Bill",color:RED,description:""}]');
  await field('name:"Week",dataType:ITERATION,iterationConfiguration:{startDate:"2026-12-14",duration:7,iterations:[{title:"Week 1",startDate:"2026-12-14",duration:7},{title:"Week 2",startDate:"2026-12-21",duration:7}]}');
  const items: string[] = [];
  for (const c of [...issues.map((i) => i.node_id), pull.node_id]) items.push((await gql("mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}", { p: p.id, c })).addProjectV2ItemById.item.id);
  items.push((await gql('mutation($p:ID!){addProjectV2DraftIssue(input:{projectId:$p,title:"A draft",body:"not an issue yet"}){projectItem{id}}}', { p: p.id })).addProjectV2DraftIssue.projectItem.id);
  const f = (await project(p.number)).fields.nodes as Any[];
  const by = (n: string): Any => f.find((x) => x.name === n);
  const set = async (item: string | undefined, name: string, value: unknown): Promise<void> => { await gql("mutation($p:ID!,$i:ID!,$f:ID!,$v:ProjectV2FieldValue!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:$v}){projectV2Item{id}}}", { p: p.id, i: item, f: by(name).id, v: value }); };
  await set(items[0], "Status", { singleSelectOptionId: by("Status").options[0].id });
  await set(items[1], "Status", { singleSelectOptionId: by("Status").options[1].id });
  await set(items[0], "Note", { text: "first" });
  await set(items[0], "Size", { number: 3.5 });
  await set(items[1], "Due", { date: "2026-12-24" });
  await set(items[1], "Area", { singleSelectOptionId: by("Area").options[0].id });
  await set(items[4], "Week", { iterationId: by("Week").configuration.iterations[0].id });
  await gql("mutation($p:ID!,$i:ID!){archiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{id}}}", { p: p.id, i: items[2] });
  for (const [name, layout, filter] of [["Board", "BOARD_LAYOUT", "is:open"], ["Road", "ROADMAP_LAYOUT", ""]] as const) {
    const v = (await gql("mutation($p:ID!,$n:String!,$l:ProjectV2ViewLayout!){createProjectV2View(input:{projectId:$p,name:$n,layout:$l}){projectV2View{id}}}", { p: p.id, n: name, l: layout })).createProjectV2View.projectV2View;
    if (filter !== "") await gql("mutation($v:ID!,$f:String!){updateProjectV2View(input:{viewId:$v,filter:$f}){projectV2View{id}}}", { v: v.id, f: filter });
  }
  const repo = await must("GET", CI);
  await gql("mutation($p:ID!,$r:ID!){linkProjectV2ToRepository(input:{projectId:$p,repositoryId:$r}){repository{id}}}", { p: p.id, r: repo.node_id });
  const old = await made("Finished");
  w.closed = old.number;
  await gql("mutation($p:ID!){updateProjectV2(input:{projectId:$p,closed:true}){projectV2{id}}}", { p: old.id });
  const me = await must("GET", "/api/v3/user");
  w.own = (await gql("mutation($o:ID!){createProjectV2(input:{ownerId:$o,title:\"Mine\"}){projectV2{number}}}", { o: me.node_id })).createProjectV2.projectV2.number;
  // The agent: a budget, a status, a comment that asks for a person.
  await must("PUT", `/api/v3/users/${w.agent.name}/budget`, { budget_usd: 5, was_usd: null });
  await must("POST", "/api/v3/user/statuses", { text: `Walking the upgrade (${ORG}/walk-ci#${String(w.issues[0])}).` }, w.agent.token);
  await must("POST", `${CI}/issues/${String(w.issues[1])}/comments`, { body: `@${seed.human} which day?` }, w.agent.token);
  // Two agents that made agents of their own, each with an issue: one retires now, one after the upgrade.
  for (const when of ["past", "now"]) {
    const lead = await must("POST", "/api/v3/user/agents", { name: `lead-${when}` });
    await must("POST", "/api/v3/user/agents", { name: `kid-${when}` }, lead.token);
    await must("PUT", `${CI}/collaborators/${encodeURIComponent(`${String(seed.human)}/lead-${when}`)}`, { permission: "push" });
    w[`${when}Issue`] = (await must("POST", `${CI}/issues`, { title: `For lead-${when}`, assignees: [`${String(seed.human)}/lead-${when}`] })).number;
  }
  await must("POST", `/api/v3/users/${String(seed.human)}/lead-past/retire`, {});
  await handed(w, "past", "old");
  // One stopped by a person, with a budget and a status; scout, the story's, is asleep.
  const halted = await must("POST", "/api/v3/user/agents", { name: "halted" });
  await must("PUT", `/api/v3/users/${String(seed.human)}/halted/budget`, { budget_usd: 2, was_usd: null });
  await must("POST", "/api/v3/user/statuses", { text: "Halfway through." }, halted.token);
  // Stopping an agent is GitHub's suspension, and was a route of its own before.
  const stop = await call("PUT", `/api/v3/users/${String(seed.human)}/halted/suspended`, { reason: "wrong branch" });
  if (stop.status === 404) await must("POST", `/api/v3/users/${String(seed.human)}/halted/stop`, { why: "wrong branch" });
  else say(stop.status < 300, `old: an agent is suspended: ${String(stop.status)}`);
  // A retired agent, and one that took its name since, if the old code allows it: two rows of one name.
  await must("POST", "/api/v3/user/agents", { name: "twice" });
  await must("POST", `/api/v3/users/${String(seed.human)}/twice/retire`, {});
  await sleep(3000);
  console.log(`     a retired agent's name taken again: ${String((await call("POST", "/api/v3/user/agents", { name: "twice" })).status)}`);
  // A wiki the old code wrote, where it has one: a page edited once, another, and one by git.
  const wiki = `${ORG}/atlas`;
  if (noWiki((await tool("wiki_pages", { repo: wiki })).text)) console.log("     no wiki in the old code");
  else {
    const save = async (page: string, content: string, b: string | null, token?: string): Promise<void> => { const r = await tool("save_wiki_page", { repo: wiki, page, content, base: b }, token); say(!r.bad, `old: the wiki's ${page} saves${r.bad ? `: ${r.text.slice(0, 200)}` : ""}`); };
    // The demo's wiki has a Home already: a new page is written twice, and Home edited.
    await save("Old-Twice", "First words.\n", null);
    await save("Old-Twice", "Second words.\n", blobOf(wiki, "Old-Twice"));
    await save("Home", "# Home\n\nWritten before the upgrade.\n\nSee [[Old-Notes]].\n", blobOf(wiki, "Home"));
    await save("Old-Notes", "Notes from before.\n", null);
    const d = mkdtempSync(join(scratch, "old-wiki-"));
    git(d, "clone", "-q", remote(`${wiki}.wiki`), ".");
    put(d, { "Old-Pushed.md": "By git, before.\n" }, "a page by git"); git(d, "push", "-q", "origin", "HEAD");
    w.wiki = { repo: wiki, head: git(d, "rev-parse", "HEAD").trim(), commits: git(d, "rev-list", "--count", "HEAD").trim() };
  }
  await until("old: the agent's question is in Notifications", async () => ((await must("GET", "/api/v3/notifications?all=true&per_page=50")) as Any[]).some((n) => n.repository?.full_name === `${ORG}/walk-ci`));
  return w;
}

/** One call of an MCP tool. */
const tool = async (name: string, args: unknown, token: string = seed.token): Promise<Any> => {
  const v = "2026-07-28";
  const r = await fetch(`${base}/mcp`, { method: "POST", headers: { authorization: `Bearer ${token}`, accept: "application/json, text/event-stream", "content-type": "application/json", "mcp-protocol-version": v, "mcp-method": "tools/call", "mcp-name": name }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args, _meta: { "io.modelcontextprotocol/protocolVersion": v, "io.modelcontextprotocol/clientCapabilities": {} } } }) });
  const j: Any = await r.json();
  return { bad: j.error !== undefined || j.result?.isError === true, text: JSON.stringify(j.result?.structuredContent ?? j.error ?? j.result?.content) };
};
const noWiki = (text: string): boolean => /unknown|not found/i.test(text.slice(0, 80));
/** One wiki page's blob, as the wiki's list gives it. */
const blobOf = (repo: string, page: string): string => { const d = mkdtempSync(join(scratch, "blob-")); git(d, "clone", "-q", remote(`${repo}.wiki`), "."); return git(d, "rev-parse", `HEAD:${page}.md`).trim(); };

/** Every read to compare, found from what's there. */
async function reads(w: Any): Promise<string[]> {
  const out = ["/api/v3/user", "/api/v3/user/agents?per_page=100", "/api/v3/orgs/routing/agents", "/api/v3/user/orgs", "/api/v3/user/plan", "/api/v3/user/repos?per_page=100", "/api/v3/user/runners", "/api/v3/user/tokens", "/api/v3/user/watches", "/api/v3/user/mutes", "/api/v3/user/notices", "/api/v3/user/notices?all=true", "/api/v3/user/memberships/orgs",
    "/api/v3/notifications?all=true&per_page=50", "/api/v3/notifications/count", `/api/v3/users/${seed.human}`, `/api/v3/users/${seed.human}/statuses/agents`, `/api/v3/users/${seed.human}/statuses/latest`, `/api/v3/users/${seed.human}/timeline/agents`, `/api/v3/users/${seed.human}/projectsV2`, `/api/v3/users/${seed.human}/projectsV2/${String(w.own)}`,
    "/api/v3/search/repositories?q=atlas", "/api/v3/search/issues?q=tile"];
  for (const s of ["", "/agents", "/audit-log", "/invitations", "/issue-types", "/members", "/plan", "/repos", "/runners", "/teams", "/projectsV2"]) out.push(`/api/v3/orgs/${ORG}${s}`);
  for (const n of [w.project, w.closed]) for (const s of ["", "/fields", "/items?per_page=50"]) out.push(`/api/v3/orgs/${ORG}/projectsV2/${String(n)}${s}`);
  for (const a of ["walker", "lead-past", "kid-past", "lead-now", "kid-now", "builder-7", "scout", "planner"]) for (const s of ["", "/budget", "/reach", "/sessions", "/statuses", "/timeline", "/usage", "/usage/goals"]) out.push(`/api/v3/users/${seed.human}/${a}${s}`);
  if (seed.runners?.sessions?.live !== undefined) out.push(`/api/v3/users/${seed.human}/builder-7/sessions/${String(seed.runners.sessions.live)}/transcript`);
  for (const r of await must("GET", "/api/v3/user/repos?per_page=100")) {
    const R = `/api/v3/repos/${String(r.full_name)}`;
    out.push(R);
    for (const s of ["actions/runs", "actions/workflows", "actions/secrets", "actions/variables", "actions/artifacts", "actions/caches", "activity", "agent-statuses", "archived-refs", "assignees", "branches", "collaborators", "commits?per_page=30", "events?per_page=50", "forks", "hooks", "invitations", "issues?state=all&per_page=50", "issues/comments?per_page=50", "labels", "milestones?state=all", "notifications?all=true", "overlaps", "pulls?state=all&per_page=50", "pulls/comments", "push-hooks", "readme", "releases", "rulesets", "subscription", "tags", "teams", "watches", "git/refs", "merge-queue?branch=next"]) out.push(`${R}/${s}`);
    for (const b of (await must("GET", `${R}/branches?per_page=100`)) as Any[]) { out.push(`${R}/branches/${String(b.name)}`); if (b.protected === true) out.push(`${R}/branches/${encodeURIComponent(b.name)}/protection`); }
    for (const c of ((await call("GET", `${R}/commits?per_page=3`)).json ?? []) as Any[]) if (c.sha !== undefined) for (const s of ["", "/check-runs", "/check-suites", "/rollup", "/status", "/pulls"]) out.push(`${R}/commits/${String(c.sha)}${s}`);
    for (const i of ((await must("GET", `${R}/issues?state=all&per_page=12`)) as Any[])) for (const s of ["", "/comments", "/events", "/timeline", "/reactions"]) out.push(`${R}/issues/${String(i.number)}${s}`);
    for (const p of ((await must("GET", `${R}/pulls?state=all&per_page=14`)) as Any[])) { for (const s of ["", "/comments", "/commits", "/files", "/reviews", "/requested_reviewers", "/threads"]) out.push(`${R}/pulls/${String(p.number)}${s}`); out.push(`${R}/commits/${String(p.head.sha)}/check-runs`, `${R}/commits/${String(p.head.sha)}/statuses`); }
    for (const a of ((await must("GET", `${R}/actions/runs`)).workflow_runs ?? []) as Any[]) { out.push(`${R}/actions/runs/${String(a.id)}`, `${R}/actions/runs/${String(a.id)}/jobs`); for (const j of (await must("GET", `${R}/actions/runs/${String(a.id)}/jobs`)).jobs) out.push(`${R}/actions/jobs/${String(j.id)}`, `${R}/actions/jobs/${String(j.id)}/logs`, `${R}/check-runs/${String(j.id)}/annotations`); }
  }
  return [...new Set(out)];
}
type Shot = Record<string, { status: number; body: Any }>;
async function shoot(w: Any, paths: readonly string[]): Promise<Shot> {
  const shot: Shot = {};
  const todo: { key: string; path: string; token: string | null | undefined }[] = [
    ...paths.map((path) => ({ key: path, path, token: undefined })),
    ...paths.map((path) => ({ key: `signed out ${path}`, path, token: null })),
    ...paths.map((path) => ({ key: `agent ${path}`, path, token: w.agent.token as string })),
  ];
  const each = async (): Promise<void> => {
    for (let t = todo.shift(); t !== undefined; t = todo.shift()) {
      const r = await call("GET", t.path, undefined, t.token === undefined ? seed.token : t.token);
      // Who can read is compared by status; what's read, by the owner's answer.
      shot[t.key] = { status: r.status, body: t.token === undefined ? (r.json ?? r.text.slice(0, 2000)) : null };
    }
  };
  await Promise.all(Array.from({ length: 6 }, each));
  for (const n of [w.project, w.closed]) shot[`graphql project ${String(n)}`] = { status: 200, body: await project(n) };
  for (const r of await must("GET", "/api/v3/user/repos?per_page=100")) shot[`git ${String(r.full_name)}`] = { status: 200, body: git(scratch, "ls-remote", remote(r.full_name)) };
  return shot;
}

/** What each agent's row in the team list says: how it runs, stops, spends, and what it last said. */
async function team(): Promise<Record<string, Any>> {
  const rows: Record<string, Any> = {};
  for (const list of ["/api/v3/user/agents", `/api/v3/orgs/${ORG}/agents`, "/api/v3/orgs/routing/agents"])
    for (const a of (await must("GET", `${list}?sort=tree&per_page=100`)) as Any[])
      rows[a.login] = { run: a.run?.status ?? null, session: a.run?.id ?? null, unreachable: a.unreachable?.cause ?? null, suspended: a.suspended === null ? null : [a.suspended.cause, a.suspended.by, a.suspended.reason], spend: a.spend, goal: a.goal, status: a.status?.body ?? null, creator: a.creator?.login ?? null, depth: a.depth, made: a.agents_count, revoked: a.revoked, model: a.model };
  return rows;
}

// ---------------------------------------------------------------- pages
interface Page { readonly status: number; readonly from: string; readonly broken: string | null }
async function crawl(most: number): Promise<Map<string, Page>> {
  const w: Any = JSON.parse(readFileSync(STATE, "utf8"));
  const P = `/${ORG}/walk-ci`;
  const start = ["/", "/agents", "/agents/tree", "/notifications", "/activity", "/pulls", "/reviews", "/repos", "/orgs", "/settings", "/settings/tokens", "/settings/runners", "/settings/notifications", "/settings/plan", "/settings/billing", "/settings/repositories", "/settings/agents", `/${ORG}`, `/orgs/${ORG}/people`, `/orgs/${ORG}/agents`, `/orgs/${ORG}/teams`, `/orgs/${ORG}/settings`, `/orgs/${ORG}/settings/audit-log`, `/orgs/${ORG}/settings/issue-types`, `/orgs/${ORG}/projects`,
    ...[w.project, w.closed].flatMap((n: number) => ["", "/settings", "/workflows", "/copy", "/views/1", "/views/2", "/views/3"].map((s) => `/orgs/${ORG}/projects/${String(n)}${s}`)), `/users/${seed.human}/projects`, `/users/${seed.human}/projects/${String(w.own)}`,
    P, `${P}/actions`, ...[w.ok, w.fails, w.stopped, w.hold].map((r: number) => `${P}/actions/runs/${String(r)}`), `${P}/pull/${String(w.armed)}`, `${P}/pull/${String(w.armed)}/files`, ...w.issues.map((i: number) => `${P}/issues/${String(i)}`), `${P}/projects`, `${P}/settings`, `${P}/wiki`, `${P}/settings/branches`,
    `/agents/${seed.human}/walker`, `/agents/${seed.human}/builder-7`, `/${ORG}/atlas`, `/${ORG}/orbit`, `/${ORG}/atlas/queue/next`];
  const todo = start.map((url) => ({ url, from: "start" }));
  const seen = new Map<string, Page>();
  const asked = new Set(start);
  // At most a few of each kind of page, so the crawl spreads over kinds.
  const kinds = new Map<string, number>();
  const kind = (u: string) => u.split("?")[0]!.replace(/[0-9a-f]{7,40}|\d+/g, "#").split("/").slice(0, 6).join("/");
  const each = async (): Promise<void> => {
    for (let t = todo.shift(); t !== undefined && seen.size < most; t = todo.shift()) {
      let r: Response | undefined;
      let text = "";
      try {
        for (let tries = 0; tries < 4; tries++) {
          r = await fetch(base + t.url, { headers: { cookie: `githost_session=${String(seed.session)}`, accept: "text/html" }, redirect: "manual" });
          text = await r.text();
          if (r.status !== 429) break;
          await sleep(Math.min(Number(r.headers.get("retry-after") ?? "10"), 60) * 1000);
        }
      } catch (e) { seen.set(t.url, { status: 0, from: t.from, broken: String(e) }); continue; }
      if (r === undefined) continue;
      const html = text.replace(/<(script|style|pre|code)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ");
      const broken = /(couldn.t (be )?(load|read)|something went wrong|SqliteError|no such (table|column)|\[object Object\]|\bNaN\b|Invalid Date|\bundefined\b)/i.exec(html);
      seen.set(t.url, { status: r.status, from: t.from, broken: broken === null ? null : html.slice(Math.max(0, broken.index - 60), broken.index + 80).replace(/\s+/g, " ") });
      const to = r.headers.get("location");
      const links = [...text.matchAll(/href="(\/[^"#]*)/g)].map((m) => m[1]!.replaceAll("&amp;", "&"));
      for (const l of to === null ? links : [to.replace(base, "")]) {
        if (!l.startsWith("/") || l.startsWith("//") || /^\/(_astro|docs|api|signout|auth|fonts|favicon)|\.(css|js|svg|png|ico|woff2?|zip|tar\.gz|webmanifest|xml)(\?|$)/.test(l) || asked.has(l)) continue;
        const k = kind(l);
        if ((kinds.get(k) ?? 0) >= 4) continue;
        kinds.set(k, (kinds.get(k) ?? 0) + 1);
        asked.add(l); todo.push({ url: l, from: t.url });
      }
    }
  };
  await each().catch((e: unknown) => console.log("crawl", String(e)));
  return seen;
}

// ---------------------------------------------------------------- the comparison
const show = (v: unknown): string => (JSON.stringify(v) ?? "undefined").slice(0, 90);
function diff(a: Any, b: Any, at: string, out: (at: string, kind: string, a: unknown, b: unknown) => void): void {
  if (a !== null && b !== null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    if (Array.isArray(a) && a.length !== b.length) out(`${at}[]`, "length", a.length, b.length);
    // Lists of things with ids of their own (a status's is its owner's, so two can share one) are compared thing by thing, whatever their order.
    const ids = (l: Any): boolean => Array.isArray(l) && l.length > 0 && l.every((x) => x?.id !== undefined) && new Set(l.map((x) => x.id)).size === l.length;
    if (ids(a) && ids(b)) {
      for (const x of a) { const y = b.find((v: Any) => v.id === x.id); if (y === undefined) out(`${at}[]`, "item gone", x.title ?? x.name ?? x.id, undefined); else diff(x, y, `${at}[]`, out); }
      return;
    }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const p = Array.isArray(a) ? `${at}[]` : `${at}.${k}`;
      if (!(k in a)) { if (!Array.isArray(a)) out(p, "added", undefined, b[k]); }
      else if (!(k in b)) { if (!Array.isArray(a)) out(p, "gone", a[k], undefined); }
      else diff(a[k], b[k], p, out);
    }
  } else if (a !== b) out(at, "changed", a, b);
}

async function check(w: Any, before: Shot, pagesBefore: Record<string, Page>): Promise<void> {
  await part("the team list", async () => {
    const was = w.team as Record<string, Any>;
    const off = async (): Promise<string[]> => {
      const now = await team();
      return [...new Set([...Object.keys(was), ...Object.keys(now)])].flatMap((l) => {
        if (was[l] === undefined || now[l] === undefined) return [`${l} ${was[l] === undefined ? "new" : "missing"}`];
        return Object.keys(was[l]).filter((k) => JSON.stringify(was[l][k]) !== JSON.stringify(now[l][k])).map((k) => `${l} ${k}: ${show(was[l][k])} -> ${show(now[l][k])}`);
      });
    };
    const first = await off();
    console.log(`     agents listed before: ${String(Object.keys(was).length)}; rows that differ at the first read after: ${String(first.length)}`);
    for (const f of first.slice(0, 12)) console.log(`     first: ${f}`);
    if ((await until("every agent's row says what it said before", async () => (await off()).length === 0, 90)) === undefined) for (const f of await off()) console.log(`     still: ${f}`);
    const rows = await team();
    for (const l of ["scout", "halted", "builder-7", "kid-past"]) console.log(`     ${l}: ${JSON.stringify(rows[`${String(seed.human)}/${l}`])}`);
  });
  const after = await shoot(w, Object.keys(before).filter((k) => k.startsWith("/")));
  const found = new Map<string, { n: number; kind: string; a: unknown; b: unknown; where: string }>();
  let same = 0;
  for (const [k, a] of Object.entries(before)) {
    const b = after[k];
    if (b === undefined || a.status !== b.status) { say(false, `read ${k}: ${String(a.status)} before, ${String(b?.status)} after`); continue; }
    let any = false;
    diff(a.body, b.body, "", (at, kind, x, y) => {
      any = true;
      const shape = `${k.replace(/[0-9a-f]{40}|\d+/g, "#").replace(/repos\/[^/]+\/[^/?]+/, "repos/R")} ${at}`;
      const f = found.get(shape);
      if (f === undefined) found.set(shape, { n: 1, kind, a: x, b: y, where: k }); else f.n++;
    });
    if (!any) same++;
  }
  console.log(`reads: ${String(Object.keys(before).length)}, ${String(same)} the same`);
  for (const [shape, f] of found) console.log(`DIFF ${f.kind} ${shape} x${String(f.n)}: ${show(f.a)} -> ${show(f.b)} (${f.where})`);
  const reachable = Object.entries(before).filter(([k, v]) => k.startsWith("signed out") && v.status === 200).length;
  const codes = new Map<string, number>();
  for (const [k, v] of Object.entries(after)) { const who = k.startsWith("signed out") ? "signed out" : k.startsWith("agent ") ? "agent" : "owner"; const c = `${who} ${String(v.status)}`; codes.set(c, (codes.get(c) ?? 0) + 1); }
  console.log(`who could read what, after: ${[...codes].sort().map(([k, n]) => `${k} x${String(n)}`).join(", ")}; signed out reads that answered before: ${String(reachable)}`);

  const pages = await crawl(700);
  let fine = 0;
  for (const [u, p] of pages) {
    const was = pagesBefore[u];
    if ((p.status >= 400 || p.status === 0 || p.broken !== null) && !(was !== undefined && was.status === p.status && was.broken === p.broken)) say(false, `page ${u} ${String(p.status)}${p.broken === null ? "" : ` "${p.broken}"`} (before: ${String(was?.status ?? "not seen")}; from ${p.from})`);
    else { fine++; if (p.status >= 400) console.log(`as before: ${u} ${String(p.status)} (from ${p.from})`); }
  }
  console.log(`pages: ${String(pages.size)} opened, ${String(fine)} fine`);

  const ci = async (id: unknown): Promise<Any> => await must("GET", `${CI}/actions/runs/${String(id)}`);
  await part("the run left in progress", async () => {
    const r = await ci(w.hold);
    console.log(`     the run left in progress reads ${String(r.status)} ${String(r.conclusion)}`);
    if (r.status !== "completed") {
      const c = await call("POST", `${CI}/actions/runs/${String(w.hold)}/cancel`);
      say(c.status === 202, `cancel it: ${String(c.status)}`);
      await until("it ends canceled", async () => (await ci(w.hold)).conclusion === "cancelled", 480); // a job whose machine is gone has 6 minutes
    }
  });
  await part("run the failed one again", async () => {
    await must("POST", `${CI}/actions/runs/${String(w.fails)}/rerun`);
    await until("an old run's second attempt ends", async () => { const r = await ci(w.fails); return r.run_attempt === 2 && r.conclusion === "failure"; }, 180);
  });
  await part("the armed merge", async () => {
    await must("POST", `${CI}/statuses/${String(w.armedSha)}`, { state: "success", context: "gate" }, w.agent.token);
    await until("the pull request armed before the upgrade merges when its check passes", async () => (await must("GET", `${CI}/pulls/${String(w.armed)}`)).merged === true, 60);
  });
  await part("the merge queue", async () => {
    const A = `/api/v3/repos/${ORG}/atlas`;
    const q = await must("GET", `${A}/merge-queue?branch=next`);
    console.log(`     in line before: ${String(q.entries.length)}`);
    await until("the queue built before the upgrade merges as its groups pass", async () => {
      const now = await must("GET", `${A}/merge-queue?branch=next`);
      for (const e of now.entries) { const sha = e.merge_group?.head_sha ?? e.merge_group?.head_oid ?? e.merge_group?.sha; if (sha !== undefined) await call("POST", `${A}/statuses/${String(sha)}`, { state: "success", context: "ci" }); }
      return now.entries.length === 0;
    }, 90);
  });
  await part("push", async () => {
    const dir = mkdtempSync(join(scratch, "use-"));
    git(dir, "clone", "-q", remote(`${ORG}/walk-ci`, w.agent.token), ".");
    git(dir, "checkout", "-q", "-b", "after");
    git(dir, "push", "-q", "origin", "after"); // making a branch is its own event
    const sha = put(dir, { "AFTER.md": "after\n" }, "after the upgrade");
    git(dir, "push", "-q", "origin", "after");
    await until("a push after the upgrade shows in events", async () => ((await must("GET", `${CI}/events`)) as Any[]).some((e) => e.payload?.head === sha));
    await until("and its workflow runs to success", async () => ((await must("GET", `${CI}/actions/runs`)).workflow_runs as Any[]).some((r) => r.head_sha === sha && r.name === "OK" && r.conclusion === "success"), 180);
    for (const r of await must("GET", "/api/v3/user/repos?per_page=100")) { if (r.size === 0) continue; const d = mkdtempSync(join(scratch, "clone-")); git(d, "clone", "-q", "--bare", remote(r.full_name), "."); git(d, "fsck", "--full"); }
    say(true, "every repository clones whole, and fsck finds nothing");
  });
  await part("the Project", async () => {
    const was = await project(w.project);
    const item = (p: Any, title: string): Any => p.items.nodes.find((i: Any) => i.content?.title === title);
    const status = (i: Any): unknown => i?.fieldValues.nodes.find((v: Any) => v.__typename === "ProjectV2ItemFieldSingleSelectValue" && was.fields.nodes.find((f: Any) => f.name === "Status").options.some((o: Any) => o.id === v.optionId))?.name;
    console.log(`     Status before closing: ${String(status(item(was, "Build it")))}`);
    await must("PATCH", `${CI}/issues/${String(w.issues[1])}`, { state: "closed" });
    await until("closing an issue moves its item to Done", async () => status(item(await project(w.project), "Build it")) === "Done", 30);
    await until("the merged pull request's item is Done", async () => status(item(await project(w.project), "Armed to merge")) === "Done", 30);
    const note = was.fields.nodes.find((f: Any) => f.name === "Note");
    await gql("mutation($p:ID!,$i:ID!,$f:ID!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{text:\"after\"}}){projectV2Item{id}}}", { p: w.projectId, i: item(was, "A draft").id, f: note.id });
    const view = was.views.nodes.find((v: Any) => v.name === "Board");
    await gql("mutation($v:ID!){updateProjectV2View(input:{viewId:$v,name:\"Board now\",filter:\"is:issue\"}){projectV2View{id}}}", { v: view.id });
    const add = await must("POST", `${CI}/issues`, { title: "New after", body: "x" });
    await gql("mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}", { p: w.projectId, c: add.node_id });
    const now = await project(w.project);
    say(now.views.nodes.some((v: Any) => v.name === "Board now" && v.filter === "is:issue") && item(now, "A draft").fieldValues.nodes.some((v: Any) => v.text === "after") && item(now, "New after") !== undefined, "a view, a field's value and a new item change on a Project from before");
    const made = await gql("mutation($o:ID!){createProjectV2(input:{ownerId:$o,title:\"After\"}){projectV2{number}}}", { o: (await must("GET", `/api/v3/orgs/${ORG}`)).node_id });
    say(((await must("GET", `/api/v3/orgs/${ORG}/projectsV2`)) as Any[]).some((p) => p.number === made.createProjectV2.projectV2.number), "a new Project is in the organization's list");
  });
  if (w.wiki !== undefined) await part("a wiki from before", async () => {
    const repo: string = w.wiki.repo;
    const list = (await tool("wiki_pages", { repo })).text;
    say(["Home", "Old-Twice", "Old-Notes", "Old-Pushed"].every((p) => list.includes(p)), "its pages are listed");
    const d = mkdtempSync(join(scratch, "then-wiki-"));
    git(d, "clone", "-q", remote(`${repo}.wiki`), ".");
    say(git(d, "rev-parse", "HEAD").trim() === w.wiki.head, "it clones at the commit it was left at");
    say(git(d, "rev-list", "--count", "HEAD").trim() === w.wiki.commits, `with all its commits: ${String(w.wiki.commits)}`);
    const at = async (path: string): Promise<[number, string]> => { const r = await fetch(`${base}/${repo}/${path}`, { headers: { cookie: `githost_session=${String(seed.session)}`, accept: "text/html" } }); return [r.status, await r.text()]; };
    for (const [path, words] of [["wiki", "Written before the upgrade"], ["wiki/Old-Twice", "Second words"], ["wiki/Old-Notes", "Notes from before"], ["wiki/Old-Pushed", "By git, before"]] as const) { const [status, text] = await at(path); say(status === 200 && text.includes(words), `/${path} shows what the old code saved: ${String(status)}`); }
    const edit = await tool("save_wiki_page", { repo, page: "Home", content: "# Home\n\nEdited after the upgrade.\n\nSee [[Old-Notes]].\n", base: blobOf(repo, "Home") });
    say(!edit.bad && (await at("wiki"))[1].includes("Edited after the upgrade"), `a page from before takes an edit${edit.bad ? `: ${edit.text.slice(0, 200)}` : ""}`);
    git(d, "pull", "-q"); put(d, { "Old-Pushed.md": "By git, after.\n" }, "by git, after"); git(d, "push", "-q", "origin", "HEAD");
    say((await at("wiki/Old-Pushed"))[1].includes("By git, after"), "and a push");
  });
  await part("the wiki", async () => {
    const repo = `${ORG}/walk-ci`;
    if (/unknown|not found/i.test((await tool("wiki_pages", { repo })).text.slice(0, 80))) return console.log("     no wiki in this commit");
    const org = async (): Promise<string> => { const r = (await must("GET", `/api/v3/orgs/${ORG}`)); const l = (await must("GET", `/api/v3/orgs/${ORG}/repos?per_page=100`)) as Any[]; return JSON.stringify([r.public_repos, r.total_private_repos ?? null, l.map((x) => x.full_name).sort()]); };
    const had = await org();
    say((await must("GET", CI)).has_wiki === true, "a repository from before has its wiki on");
    const one = await tool("save_wiki_page", { repo, page: "Home", content: "# Home\n\nMade after the upgrade.\n", base: null });
    say(!one.bad, `its first page saves: ${one.text.slice(0, 120)}`);
    const agents = await tool("save_wiki_page", { repo, page: "Notes", content: "By an agent.\n", base: null }, w.agent.token);
    say(!agents.bad, "an agent that may write there saves a page");
    const list = await tool("wiki_pages", { repo });
    say(list.text.includes("Home") && list.text.includes("Notes"), "both are listed");
    const d = mkdtempSync(join(scratch, "wiki-"));
    git(d, "clone", "-q", remote(`${repo}.wiki`), ".");
    put(d, { "Pushed.md": "By git.\n" }, "a page by git"); git(d, "push", "-q", "origin", "HEAD");
    say((await tool("wiki_pages", { repo })).text.includes("Pushed"), "the wiki clones, and a page pushed with git is listed");
    say(had === (await org()), "the organization's repositories and their count don't include it");
    const shut = await fetch(`${base}/${repo}.wiki.git/info/refs?service=git-upload-pack`, { headers: { "cf-connecting-ip": "10.9.9.9" } });
    say(shut.status === 401 || shut.status === 404, `signed out, a private repository's wiki is refused: ${String(shut.status)}`);
    await must("PATCH", CI, { has_wiki: false });
    say((await must("GET", CI)).has_wiki === false, "its admin can turn it off");
    const page = async (path: string): Promise<[number, string]> => { const r = await fetch(`${base}${path}`, { headers: { cookie: `githost_session=${String(seed.session)}`, accept: "text/html" } }); return [r.status, await r.text()]; };
    console.log(`     its page while it's off: ${String((await page(`/${repo}/wiki`))[0])}`);
    await must("PATCH", CI, { has_wiki: true });
    for (const [path, words] of [["wiki", "Made after the upgrade"], ["wiki/Notes", "By an agent"], ["wiki/Pushed", "By git"]] as const) { const [status, text] = await page(`/${repo}/${path}`); say(status === 200 && text.includes(words), `its page /${path} shows what was saved: ${String(status)}`); }
  });
  await part("the agent", async () => {
    const A = `/api/v3/users/${String(w.agent.name)}`;
    const b = await must("GET", `${A}/budget`);
    say(b.budget_usd === 5, `its budget is still $5: ${show(b)}`);
    await must("PUT", `${A}/budget`, { budget_usd: 8, was_usd: 5 });
    say((await must("GET", `${A}/budget`)).budget_usd === 8, "it can be raised");
    await must("POST", "/api/v3/user/statuses", { text: "Upgraded." }, w.agent.token);
    say(JSON.stringify(await must("GET", `${A}/statuses`)).includes("Upgraded."), "its status after the upgrade shows");
  });
  await part("retirement", async () => {
    await handed(w, "past", "new");
    await must("POST", `/api/v3/users/${String(seed.human)}/lead-now/retire`, {});
    await handed(w, "now", "new");
    for (const l of ["past", "now"]) { const r = await call("POST", `/api/v3/users/${String(seed.human)}/lead-${l}/retire`, {}); say(r.status < 300, `retiring lead-${l} again answers ${String(r.status)}`); }
  });
  await part("Notifications", async () => {
    await must("POST", `${CI}/issues/${String(w.issues[0])}/comments`, { body: `@${String(seed.human)} after the upgrade` }, w.agent.token);
    const n = await until("a mention after the upgrade reaches Notifications", async () => ((await must("GET", "/api/v3/notifications?per_page=50")) as Any[]).find((x) => x.repository?.full_name === `${ORG}/walk-ci` && x.subject?.title === "Write the plan"));
    if (n !== undefined) { const r = await call("PATCH", `/api/v3/notifications/threads/${String(n.id)}`); say(r.status === 205, `it's marked read: ${String(r.status)}`); }
  });
  const again = await crawl(150);
  for (const [u, p] of again) if (p.status >= 500 || p.status === 0) say(false, `after the changes, page ${u} ${String(p.status)}`);
  console.log(`pages again after the changes: ${String(again.size)}`);
}

if (mode === "seed") {
  const w = await more();
  writeFileSync(STATE, JSON.stringify(w));
  const paths = await reads(w);
  await sleep(5000);
  w.team = await team();
  writeFileSync(STATE, JSON.stringify(w));
  writeFileSync(join(work, "before.json"), JSON.stringify(await shoot(w, paths)));
  writeFileSync(join(work, "pages.json"), JSON.stringify(Object.fromEntries(await crawl(700))));
  // Opening pages marks some of them read, on the old code too: what's unread is recorded after that.
  const shot: Shot = JSON.parse(readFileSync(join(work, "before.json"), "utf8"));
  const size = (b: Any): string => String(Array.isArray(b) ? b.length : b?.unread);
  for (const path of Object.keys(shot).filter((k) => /^\/api\/v3\/(user\/notices|notifications)/.test(k))) {
    const now = await call("GET", path);
    console.log(`     ${path}: ${size(shot[path]?.body)}, and ${size(now.json)} once its pages were opened`);
    shot[path] = { status: now.status, body: now.json };
  }
  writeFileSync(join(work, "before.json"), JSON.stringify(shot));
  console.log(`old: ${String(paths.length)} reads recorded`);
} else {
  const read = (f: string): Any => JSON.parse(readFileSync(join(work, f), "utf8"));
  await check(read("walk.json"), read("before.json"), read("pages.json"));
}
console.log(`${mode}: ${String(bad)} failed`);
process.exitCode = bad === 0 ? 0 : 1;
