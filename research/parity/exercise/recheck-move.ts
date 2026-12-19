// What landed for the Projects rows by githost main 61dc267b6a, on the recheck Projects (recheck-setup.ts): an
// item's title opening the side panel (P20); a second sort key, and a parent's new title on its sub-issue's item
// (P12); the slice heading as a menu (P13; recheck-slice-webkit.ts does it in WebKit); Add from a repository and the
// `#` picker, from Add item and from a board column, and what pat (`use/pat.txt`) is offered given Write (P19); a
// roadmap's target kept when its start is chosen (P23); a public Project's Insights signed out (P24, P26); archived
// items over MCP and REST with one archived, as a member and as pat (P21); and a cell saved after someone else
// changed it. Everything it changes is put back: pat's role removed, the Project private, the item restored.
import { readFileSync } from "node:fs";
import { api, gql, say, tmp, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
import { call } from "./mcp.ts";
const { browser, ctx, page, all, flash, step, frame, pop, go, shown, text } = await kit("items");
const it = all.items, url = `${B}/orgs/${OWNER}/projects/${it.number}`;
const pat = readFileSync(`${tmp}/use/pat.txt`, "utf8").trim().replace(/^githost_session=/, "");
const tag = `mv${Date.now() % 100000}`;
const add = async (p: string, c: string) => (await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p, c })).data?.addProjectV2ItemById?.item?.id;
const issue = async (title: string, repo = "atlas") => (await api("POST", `/api/v3/repos/${OWNER}/${repo}/issues`, { title })).json as any;
const items = async (p: string) => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:100){nodes{id content{... on Issue{title number repository{name}} ... on DraftIssue{title}} fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}}}}`, { p })).data?.node?.items?.nodes ?? []);
const access = async (role: "read" | "write" | null) => {
  await page.goto(`${url}/settings/access`);
  if (role) { await page.fill("#pja-login", "pat"); await page.selectOption("#pja-role", role); await Promise.all([page.waitForURL(/access/), page.locator("form:has(#pja-login) button[type=submit]").click()]); }
  else { await page.locator('a[aria-label="Remove pat"]').click(); await page.waitForLoadState("load"); await Promise.all([page.waitForURL(/access/), page.locator("button", { hasText: "Yes, remove this role" }).click()]); }
  await page.waitForTimeout(3000); say(`pat ${role ?? "removed"}:`, await flash());
};

await step("P20: an issue's title opens the side panel, on the table, the board and the roadmap", async () => {
  const ag = all.agent, at = `${B}/orgs/${OWNER}/projects/${ag.number}/views/1`;
  for (const [layout, q] of [["table", ""], ["board", "?layout=board"], ["roadmap", "?layout=roadmap"]]) {
    await page.goto(at + q);
    const link = page.locator("main a", { hasText: "Formatted in the panel" }).first();
    say(`${layout}: the title links to`, (await link.getAttribute("href"))?.replace(B, ""));
    await link.click(); await page.waitForTimeout(5000);
    const pane = page.locator("#pj-pane"); const open = await pane.isVisible().catch(() => false);
    const out = page.locator("#pj-pane a", { hasText: /Open issue/ }).first();
    say(`${layout}: now at`, page.url().replace(B, ""), "| panel open:", open, "| heading:", (await pane.locator("h2, h3").first().innerText().catch(() => "")).trim(), "| Open issue links to:", (await out.getAttribute("href").catch(() => null))?.replace(B, ""));
    if (layout === "table") await frame("move-panel-table");
  }
  const draft = page.locator("main a", { hasText: "A draft to open" }).first(); await page.goto(at); await draft.click(); await page.waitForTimeout(4000);
  say("a draft still opens there:", await page.locator("#pj-pane").isVisible().catch(() => false));
});

await step("P12: a second sort key (Then by), saved", async () => {
  await page.goto(`${url}/views/1`);
  await pop("vt-menu"); await pop("vt-sort"); await go(page.locator("#vt-sort a", { hasText: "Status" }).first());
  await pop("vt-menu"); await pop("vt-sort"); say("Sort menu with Status first:", await shown("#vt-sort .vt-menu-head, #vt-sort a"));
  await go(page.locator("#vt-sort ul").nth(1).locator("a", { hasText: "Title" }).first());
  say("url:", page.url().split("?")[1]);
  const rows = async () => page.$$eval("main tbody tr", (r: Element[]) => r.map((x) => (x as HTMLElement).innerText.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 3).join(" / ")));
  say("rows:", JSON.stringify(await rows()).slice(0, 900));
  await pop("vt-menu"); say("ticked:", await page.$$eval("#vt-sort a[aria-current]", (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim())));
  await go(page.locator("#vt-menu button", { hasText: "Save changes" }).first()); say("saved:", await flash());
  await page.goto(`${url}/views/1`); say("fresh load, url clean:", !page.url().includes("sort"), "| rows the same:", JSON.stringify(await rows()).slice(0, 300));
  const g = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:1){nodes{sortByFields(first:5){nodes{direction field{... on ProjectV2FieldCommon{name}}}}}}}}}`, { p: it.id });
  say("GraphQL sort:", JSON.stringify(g.data?.node?.views?.nodes?.[0]?.sortByFields?.nodes ?? g.errors));
  await frame("move-then-by");
  // Put back: the view's sort as it was before (none, the Project's own order).
  await pop("vt-menu"); await pop("vt-sort"); await go(page.locator("#vt-sort a", { hasText: "Manual" }).first()); await pop("vt-menu"); await go(page.locator("#vt-menu button", { hasText: "Save changes" }).first()); say("sort put back:", await flash());
});

await step("P12: a parent's new title on its sub-issue's item", async () => {
  const parent = await issue(`Parent ${tag}`), child = await issue(`Child ${tag}`);
  const s = await api("POST", `/api/v3/repos/${OWNER}/atlas/issues/${parent.number}/sub_issues`, { sub_issue_id: child.id }); say("sub-issue:", s.status);
  say("child added:", !!(await add(it.id, child.node_id)));
  const cell = async () => { await page.goto(`${url}/views/1`); return page.$$eval("main tbody tr", (r: Element[], t: string) => r.filter((x) => (x as HTMLElement).innerText.includes(t)).map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()), `Child ${tag}`); };
  say("child's row:", JSON.stringify(await cell()));
  say("parent renamed:", (await api("PATCH", `/api/v3/repos/${OWNER}/atlas/issues/${parent.number}`, { title: `Parent renamed ${tag}` })).status); await page.waitForTimeout(5000);
  say("child's row now:", JSON.stringify(await cell()));
  const g = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:100){nodes{content{... on Issue{title}} fieldValueByName(name:"Parent issue"){... on ProjectV2ItemFieldParentIssueValue{parent{title}}}}}}}}`, { p: it.id });
  say("GraphQL Parent issue:", JSON.stringify((g.data?.node?.items?.nodes ?? []).find((n: any) => n.content?.title === `Child ${tag}`)?.fieldValueByName ?? g.errors));
});

await step("P13: the slice heading as a menu", async () => {
  await call("project_save_view", { owner: OWNER, number: it.number, name: `Sliced ${tag}`, layout: "table", slice_by: "Status" });
  const v = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:30){nodes{number name}}}}}`, { p: it.id })).data.node.views.nodes).find((x: any) => x.name === `Sliced ${tag}`);
  await page.goto(`${url}/views/${v.number}`);
  const menu = async () => { await page.locator(".pj-slice summary").first().click(); return page.$$eval(".pj-slice-menu a", (a: Element[]) => a.map((x) => (x.getAttribute("aria-current") ? "✓ " : "") + (x as HTMLElement).innerText.trim())); };
  say("heading:", (await page.locator(".pj-slice summary").first().innerText()).trim(), "| menu:", JSON.stringify(await menu()));
  await frame("move-slice-menu");
  await go(page.locator(".pj-slice-menu a", { hasText: "Priority" }).first());
  say("chose Priority: url", page.url().split("?")[1], "| heading:", (await page.locator(".pj-slice summary").first().innerText()).trim(), "| values:", await shown(".pj-slice > ul a"));
  say("menu now:", JSON.stringify(await menu()));
  await go(page.locator(".pj-slice-menu a", { hasText: "Status" }).first()); say("Status again (the saved one): url", page.url().split("?")[1] ?? "(none)");
  await menu(); await go(page.locator(".pj-slice-menu a", { hasText: "No slice" }).first());
  say("No slice: url", page.url().split("?")[1], "| panel shown:", await page.locator(".pj-slice").count());
  say(`view ${v.number} for WebKit:`, v.number);
});

let nums: number[] = [];
await step("P19: Add from a repository, from Add item", async () => {
  for (const t of ["one", "two", "three"]) nums.push((await issue(`Pick ${t} ${tag}`)).number);
  await api("PATCH", `/api/v3/repos/${OWNER}/atlas/issues/${nums[2]}`, { state: "closed" });
  await page.goto(`${url}/views/1`); await page.locator("details.pj-add summary").first().click();
  await go(page.locator("a.pj-add-more").first()); say("page:", page.url().replace(B, ""), "|", (await text("main")).slice(0, 300));
  await page.fill('input[name="repo"]', `${OWNER}/atlas`); const q = page.locator('.pjr-find input[name="q"], .pjr-q input').first(); if (await q.count()) await q.fill(tag);
  await go(page.locator(".pjr-find button[type=submit], .pjr-find [type=submit]").first());
  say("found (Open):", await shown(".pjr-rows label"), "| states:", await shown(".pjr-states a"));
  await go(page.locator(".pjr-states a", { hasText: "Closed" }).first()); say("Closed:", await shown(".pjr-rows label"));
  await go(page.locator(".pjr-states a", { hasText: "All" }).first()); say("All:", await shown(".pjr-rows label"));
  await frame("move-add-from-repo");
  for (const n of nums.slice(0, 2)) await page.locator(`.pjr-rows input[value="${n}"]`).check();
  await go(page.locator(".pjr-go button").first()); await page.waitForTimeout(3000);
  say("added:", await flash(), "| now at", page.url().replace(B, ""), "| marked rows:", await shown("main tbody tr[data-landed], main tbody tr.pj-landed, main [aria-current='true'] .pj-t-title"));
  await frame("move-added");
  say("in GraphQL:", (await items(it.id)).filter((n: any) => n.content?.title?.endsWith(tag) && n.content?.title?.startsWith("Pick")).map((n: any) => n.content.title));
  // The same two again: said, not added twice.
  await page.goto(`${url}/views/1/add?repo=${OWNER}/atlas&q=${tag}&state=all`); say("again:", await shown(".pjr-rows label"));
});

await step("P19: from a board column, the items take its value", async () => {
  await page.goto(`${url}/views/1?layout=board`);
  const cols = await page.$$eval("[data-pj-add]", (d: Element[]) => d.map((x) => x.getAttribute("data-pj-add")));
  say("Add item on the board:", JSON.stringify(cols).slice(0, 300));
  const col = page.locator("details.pj-add").nth(1); await col.locator("summary").click();
  const href = await col.locator("a.pj-add-more").getAttribute("href"); say("its Add from a repository:", href);
  await page.goto(B + href!.replace(B, "") + (href!.includes("?") ? "&" : "?") + `repo=${OWNER}/atlas&q=${encodeURIComponent(`Pick three ${tag}`)}&state=all`);
  say("found:", await shown(".pjr-rows label"));
  await page.locator(`.pjr-rows input[value="${nums[2]}"]`).check(); await go(page.locator(".pjr-go button").first()); await page.waitForTimeout(3000);
  say("added:", await flash());
  say("its Status:", JSON.stringify((await items(it.id)).filter((n: any) => n.content?.title?.startsWith("Pick")).map((n: any) => `${n.content.title} = ${n.fieldValueByName?.name ?? "(none)"}`)));
});

await step("P19: the # picker", async () => {
  await page.goto(`${url}/views/1`); await page.locator("details.pj-add summary").first().click();
  const inp = page.locator("input.pj-add-i").first(); await inp.fill("#"); await page.waitForTimeout(3000);
  say("# offers:", await shown(".pj-pick [role=option], .pj-pick li"));
  await inp.fill(`#${OWNER}/atlas ${tag}`); await page.waitForTimeout(3000); say(`#geo/atlas ${tag} offers:`, await shown(".pj-pick [role=option], .pj-pick li"));
});

await step("P19: what pat, given Write, is offered", async () => {
  await access("write");
  const c = await browser.newContext({ viewport: { width: 1400, height: 1000 } }); await c.addCookies([{ name: "githost_session", value: pat, url: B }]); const pp = await c.newPage(); pp.setDefaultTimeout(60_000);
  const look = async (repo: string) => { await pp.goto(`${url}/views/1/add?repo=${repo}&state=all`); return (await pp.innerText("main")).replace(/\s+/g, " ").slice(0, 260); };
  await pp.goto(`${url}/views/1/add`); say("pat's chooser:", (await pp.innerText("main")).replace(/\s+/g, " ").slice(0, 300));
  say("pat, geo/atlas (can't read):", await look(`${OWNER}/atlas`));
  say("pat, geo/no-such-repo:", await look(`${OWNER}/no-such-${tag}`));
  say("pat, geo/orbit (can read):", await look(`${OWNER}/orbit`));
  await pp.goto(`${url}/views/1`); await pp.locator("details.pj-add summary").first().click(); const inp = pp.locator("input.pj-add-i").first();
  await inp.fill("#"); await pp.waitForTimeout(3000); const o = await pp.$$eval(".pj-pick [role=option], .pj-pick li", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim()));
  say("pat's # offers:", JSON.stringify(o), "| geo/atlas among them:", o.some((x) => x.includes("atlas")));
  await inp.fill(`#${OWNER}/atlas `); await pp.waitForTimeout(3000); const o2 = await pp.$$eval(".pj-pick [role=option], .pj-pick li", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim()));
  say("pat's #geo/atlas offers:", JSON.stringify(o2).slice(0, 300), "| a title of ours:", o2.some((x) => x.includes(tag)));
  const post = await pp.evaluate(async ([u, n]) => { const f = new FormData(); f.set("op", "add-batch"); f.set("repo", "geo/atlas"); f.append("n", n); const r = await fetch(u, { method: "POST", body: f, redirect: "manual" }); return `${r.status} ${r.headers.get("location") ?? ""} ${(await r.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 200)}`; }, [`${url}/views/1`, String(nums[0])]);
  say("pat's posted add from geo/atlas:", post);
  await c.close();
});

await step("P21: archived items over MCP and REST, with one archived", async () => {
  const row = (await items(it.id)).find((n: any) => n.content?.title === `Pick one ${tag}`);
  say("archived:", JSON.stringify((await gql(`mutation($p:ID!,$i:ID!){archiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{isArchived}}}`, { p: it.id, i: row.id })).data ?? "?"));
  await call("project_archived", { owner: OWNER, number: it.number });
  await call("project_archived", { owner: OWNER, number: it.number, query: "Pick" });
  const r = await api("GET", `/api/v3/orgs/${OWNER}/projectsV2/${it.number}/items?q=${encodeURIComponent("is:archived")}`); say("REST is:archived:", r.status, Array.isArray(r.json) ? (r.json as any[]).map((x) => `${x.content?.title ?? x.content_type} archived_at=${x.archived_at}`) : JSON.stringify(r.json).slice(0, 200));
  const m = await fetch(`${B}/mcp`, { method: "POST", headers: { authorization: `Bearer ${pat}`, "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "project_archived", arguments: { owner: OWNER, number: it.number } } }) });
  const t = await m.text(); say(`pat (Write) over MCP: ${m.status} | our title shown ${t.includes(`Pick one ${tag}`)} | geo/atlas named ${t.includes("geo/atlas")} |`, t.replace(/\s+/g, " ").slice(0, 400));
  const pr = await fetch(`${B}/api/v3/orgs/${OWNER}/projectsV2/${it.number}/items?q=is:archived`, { headers: { authorization: `Bearer ${pat}` } }); const pt = await pr.text();
  say(`pat over REST: ${pr.status} | our title shown ${pt.includes(`Pick one ${tag}`)} |`, pt.slice(0, 300));
  await gql(`mutation($p:ID!,$i:ID!){unarchiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{isArchived}}}`, { p: it.id, i: row.id }); say("restored");
  await access(null);
});

await step("P23: a roadmap keeps its target when a start is chosen", async () => {
  const rm = all.roadmap; const at = `${B}/orgs/${OWNER}/projects/${rm.number}`;
  await call("project_save_view", { owner: OWNER, number: rm.number, name: `Dates ${tag}`, layout: "roadmap" });
  const v = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:30){nodes{number name}}}}}`, { p: rm.id })).data.node.views.nodes).find((x: any) => x.name === `Dates ${tag}`);
  const state = async () => { await page.locator("summary", { hasText: "Date fields" }).first().click(); const t = await page.$$eval(".rm-menu a[aria-current]", (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim())); await page.keyboard.press("Escape"); return `ticked ${JSON.stringify(t)} | bars ${await page.locator(".rm-bar").count()} | one-ended ${await page.locator(".rm-bar.rm-one").count()}`; };
  await page.goto(`${at}/views/${v.number}`); say("new roadmap:", await state());
  await page.locator("summary", { hasText: "Date fields" }).first().click();
  const starts = await page.$$eval(".rm-menu ul:first-of-type a", (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim())); say("Bars start on offers:", JSON.stringify(starts));
  await go(page.locator(".rm-menu ul").first().locator("a", { hasText: /^Start$/ }).first()); say("Start chosen:", await state(), "| url:", page.url().split("?")[1]);
  await frame("move-roadmap-start");
  await pop("vt-menu"); await go(page.locator("#vt-menu button", { hasText: "Save changes" }).first()); say("saved:", await flash());
  await page.goto(`${at}/views/${v.number}`); say("fresh load:", await state());
});

await step("P24, P26: Insights signed out", async () => {
  say("public:", JSON.stringify((await gql(`mutation($p:ID!){updateProjectV2(input:{projectId:$p,public:true}){projectV2{public}}}`, { p: it.id })).data));
  const look = async (u: string) => { const r = await fetch(u, { redirect: "manual" }); const h = await r.text(); return { status: r.status, at: r.headers.get("location"), chart: /<svg|<canvas|data-chart/.test(h), newChart: />\s*New chart\s*</.test(h), redacted: (h.match(/Redacted item/g) ?? []).length, title: (h.match(/<title>([^<]*)/) ?? [])[1], body: h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) }; };
  const pub = await look(`${url}/insights`); say("public, signed out:", JSON.stringify(pub));
  say("public, signed out, page:", JSON.stringify(await look(`${url}/views/1`)).slice(0, 200));
  say("private:", JSON.stringify((await gql(`mutation($p:ID!){updateProjectV2(input:{projectId:$p,public:false}){projectV2{public}}}`, { p: it.id })).data));
  const priv = await look(`${url}/insights`), none = await look(`${B}/orgs/${OWNER}/projects/9999/insights`), noorg = await look(`${B}/orgs/no-such-${tag}/projects/1/insights`);
  say("private, signed out:", JSON.stringify(priv)); say("missing, signed out:", JSON.stringify(none)); say("no such org, signed out:", JSON.stringify(noorg));
  say("private and missing alike:", priv.status === none.status && priv.at === none.at && priv.title === none.title && priv.body === none.body);
});

await step("Saves: a cell changed after someone else changed it", async () => {
  const notes = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{fields(first:40){nodes{... on ProjectV2FieldCommon{id name}}}}}}`, { p: it.id })).data.node.fields.nodes).find((x: any) => x.name === "Notes").id;
  await page.goto(`${url}/views/1`); const row = page.locator("main tbody tr").first(); const title = (await row.innerText()).split("\n").map((s) => s.trim()).filter(Boolean)[0];
  const cell = page.locator(`[name="value:${it.fields.Notes}"][aria-label*="${title}"]`).first(); say("item:", title, "| the page shows:", await cell.inputValue());
  const item = (await items(it.id)).find((n: any) => n.content?.title === title);
  say("someone else sets it:", JSON.stringify((await gql(`mutation($p:ID!,$i:ID!,$f:ID!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{text:"${tag}: set behind the page"}}){projectV2Item{id}}}`, { p: it.id, i: item.id, f: notes })).errors ?? "ok"));
  await cell.fill(`${tag}: typed on the page`); await cell.press("Tab"); await page.waitForTimeout(8000);
  say("page says:", (await page.$$eval(".flash, [role=alert]", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 400));
  say("offers:", await page.$$eval(".flash button, .flash a, [role=alert] button, [role=alert] a", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)), "| the cell holds:", await cell.inputValue().catch(() => "?"));
  const v = await gql(`query($i:ID!){node(id:$i){... on ProjectV2Item{fieldValueByName(name:"Notes"){... on ProjectV2ItemFieldTextValue{text}}}}}`, { i: item.id }); say("stored now:", JSON.stringify(v.data?.node?.fieldValueByName ?? v.errors));
  await frame("move-conflict");
});
await browser.close();
void ctx;
