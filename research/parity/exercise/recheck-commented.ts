// Two fixes, on the items recheck Project. P15: someone who only commented in a review of geo/atlas#21 shows in
// Reviewers as "Commented", after those asked or with a verdict: on the table, in GraphQL, and by the reviewers: filter.
// P24: made public for the check, its Archived items and its ⋯ menu answer signed out (Insights and Archived items,
// no Make a copy), and signed in the menu still has Make a copy; then it's made private again and the archive is 404.
// The commenter is reviewer-sam, a reader of geo/atlas; the comment review stays, as reviews do on GitHub. A draft is
// archived for the archive to show, and deleted after.
import { readFileSync } from "node:fs";
import { api, gql, say, B, OWNER, tmp } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
import { call } from "./mcp.ts";
const { browser, page, all, step } = await kit("items");
const it = all.items, url = `${B}/orgs/${OWNER}/projects/${it.number}`, tag = `cm${Date.now() % 100000}`;
const SAM = readFileSync(`${tmp}/use/reviewer-sam.txt`, "utf8").trim().replace(/^githost_session=/, "");
const asSam = async (method: string, path: string, body?: unknown) => { const r = await fetch(B + path, { method, headers: { authorization: `Bearer ${SAM}`, "content-type": "application/json", accept: "application/json" }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, json: await r.json().catch(() => null) }; };
const views = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:40){nodes{number name layout}}}}}`, { p: it.id })).data.node.views.nodes as any[]);
const text = (s: string) => s.replace(/\s+/g, " ").trim();

await step("P15: a review that only comments shows as Commented", async () => {
  const pr = (await api("GET", `/api/v3/repos/${OWNER}/atlas/pulls/21`)).json as any;
  const on = (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:100){nodes{id content{... on PullRequest{number repository{name}}}}}}}}`, { p: it.id })).data.node.items.nodes.find((x: any) => x.content?.number === 21 && x.content?.repository?.name === "atlas");
  if (!on) say("pull request added to the Project:", (await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: it.id, c: pr.node_id })).data ? "yes" : "no");
  say("reviews before:", ((await api("GET", `/api/v3/repos/${OWNER}/atlas/pulls/21/reviews?per_page=100`)).json as any[]).map((r) => `${r.user?.login}:${r.state}`).join(" "));
  const r = await asSam("POST", `/api/v3/repos/${OWNER}/atlas/pulls/21/reviews`, { event: "COMMENT", body: `Only a comment ${tag}` });
  say("reviewer-sam's comment review:", r.status, (r.json as any)?.state);
  await page.waitForTimeout(8000);
  let v = (await views()).find((x) => x.name.startsWith("Commented "))?.number;
  if (!v) { await call("project_save_view", { owner: OWNER, number: it.number, name: `Commented ${tag}`, layout: "table", fields: ["Title", "Reviewers"] }); v = (await views()).find((x) => x.name === `Commented ${tag}`).number; }
  await page.goto(`${url}/views/${v}`);
  const row = page.locator("main tbody tr", { hasText: pr.title }).first();
  say("table row:", text(await row.innerText()).slice(0, 300));
  say("Reviewers cell's names and labels:", await row.locator("td").first().evaluate((td: Element) => [...td.querySelectorAll("[aria-label], [title], img[alt]")].map((x) => x.getAttribute("aria-label") ?? x.getAttribute("title") ?? x.getAttribute("alt"))));
  await row.screenshot({ path: `${tmp}/frames/commented-row.png` }).catch(() => {});
  const g = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:100){nodes{content{... on PullRequest{number}} fieldValues(first:30){nodes{__typename ... on ProjectV2ItemFieldReviewerValue{field{... on ProjectV2Field{name}} reviewers(first:10){nodes{__typename ... on User{login}}}}}}}}}}}`, { p: it.id });
  const item = g.data?.node?.items?.nodes?.find((x: any) => x.content?.number === 21);
  say("GraphQL Reviewers:", g.errors ? JSON.stringify(g.errors).slice(0, 200) : JSON.stringify(item?.fieldValues?.nodes?.filter((x: any) => x.__typename === "ProjectV2ItemFieldReviewerValue")));
  await call("project_save_view", { owner: OWNER, number: it.number, view: v, filter: "reviewers:reviewer-sam" });
  const f = await api("GET", `/api/v3/orgs/${OWNER}/projectsV2/${it.number}/views/${v}/items?per_page=50`);
  say("reviewers:reviewer-sam:", f.status, Array.isArray(f.json) ? (f.json as any[]).map((x) => x.content?.title ?? "draft").join(", ") || "(none)" : JSON.stringify(f.json).slice(0, 160));
  await call("project_save_view", { owner: OWNER, number: it.number, view: v, filter: "" });
});

await step("P24: a public Project's Archived items and menu, signed out", async () => {
  const setPublic = async (pub: boolean) => (await gql(`mutation($p:ID!,$v:Boolean!){updateProjectV2(input:{projectId:$p,public:$v}){projectV2{public}}}`, { p: it.id, v: pub })).data?.updateProjectV2?.projectV2?.public;
  const draft = (await gql(`mutation($p:ID!,$t:String!){addProjectV2DraftIssue(input:{projectId:$p,title:$t}){projectItem{id}}}`, { p: it.id, t: `Archived draft ${tag}` })).data.addProjectV2DraftIssue.projectItem.id;
  await gql(`mutation($p:ID!,$i:ID!){archiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{id}}}`, { p: it.id, i: draft });
  say("made public:", await setPublic(true));
  try {
    const out = await browser.newContext({ viewport: { width: 1400, height: 1000 } }); const o = await out.newPage();
    const res = await o.goto(`${url}/archive`);
    say("signed out, Archived items:", res?.status(), "| at", o.url().replace(B, ""), "|", text(await o.locator("main").innerText()).slice(0, 260));
    say("offers to restore or delete:", await o.locator('button:has-text("Restore"), button[aria-label^="Delete"], button[aria-label^="Restore"]').count());
    await o.goto(`${url}/views/1`); const ob = o.locator('button[aria-label="Project options"]'); say("signed out, Project options offered:", await ob.count()); if (await ob.count()) await ob.first().click();
    say("signed out ⋯ menu:", await o.$$eval(".menu-panel:popover-open a, .menu-panel:popover-open button", (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)));
    await o.screenshot({ path: `${tmp}/frames/archive-out.png` }).catch(() => {});
    await out.close();
    await page.goto(`${url}/views/1`); await page.locator('button[aria-label="Project options"]').first().click();
    say("signed in ⋯ menu:", await page.$$eval(".menu-panel:popover-open a, .menu-panel:popover-open button", (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)));
  } finally {
    say("made private again:", (await setPublic(false)) === false);
    const r = await fetch(`${url}/archive`, { redirect: "manual" }); say("signed out, Archived items now:", r.status);
    say("draft deleted:", !!(await gql(`mutation($p:ID!,$i:ID!){deleteProjectV2Item(input:{projectId:$p,itemId:$i}){deletedItemId}}`, { p: it.id, i: draft })).data?.deleteProjectV2Item);
  }
});
await browser.close();
