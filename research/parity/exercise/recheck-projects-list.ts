// projects-list's pieces (githost main c1753a92d6 or later), on the items recheck Project: deleting an item from the
// Move menu and from Archived items, asked first, an issue staying in its repository and a draft gone (P21); a board
// column's menu: limit, an option's details, hide and Show, and lanes at 390 wide; a table heading's menu, unsaved
// until Save; Linked pull requests and Reviewers in the table with their filters. Then, in WebKit by taps
// (PROGRAM_WEBKIT, WEBKIT_CORE as in recheck-add-more.ts), a column hidden and shown and a draft deleted. What it
// changes is put back: the limit, the option, the hidden column, the pull request's body and reviewer.
import { api, gql, say, seed, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
import { call } from "./mcp.ts";
const { browser, page, all, step, frame, go } = await kit("items");
const it = all.items, url = `${B}/orgs/${OWNER}/projects/${it.number}`, tag = `pl${Date.now() % 100000}`;
const items = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:100){nodes{id databaseId isArchived content{__typename ... on Issue{title number} ... on DraftIssue{title}}}}}}}`, { p: it.id })).data?.node?.items?.nodes ?? []) as any[];
const views = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:30){nodes{number name layout}}}}}`, { p: it.id })).data.node.views.nodes as any[]);
const status = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{field(name:"Status"){... on ProjectV2SingleSelectField{options{id name color description}}}}}}`, { p: it.id })).data.node.field.options as any[]);
const said = async (pg = page) => (await pg.$$eval(".flash", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 240);
const count = async (pg = page) => (await pg.locator("main").innerText()).match(/\b(\d+) items?\b/)?.[0] ?? "(no count)";
const addIssue = async (title: string) => { const i = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues`, { title })).json as any; await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: it.id, c: i.node_id }); return i.number as number; };
const addDraft = async (title: string) => gql(`mutation($p:ID!,$t:String!){addProjectV2DraftIssue(input:{projectId:$p,title:$t}){projectItem{id}}}`, { p: it.id, t: title });
const del = async (pg: any, title: string, tap = false) => {
  const b = pg.locator(`button[aria-label="Move, archive or delete “${title}”"], .pj-move-b[aria-label*="${title}"]`).first(); tap ? await b.tap() : await b.click();
  const d = pg.locator(".pj-delete:visible").first(); tap ? await d.tap() : await d.click(); await pg.waitForTimeout(400);
  const asked = (await pg.locator(".di-body:visible").first().innerText()).replace(/\s+/g, " ").trim();
  const yes = pg.locator(".di-body:visible button[type=submit]").first(); tap ? await yes.tap() : await yes.click(); await pg.waitForTimeout(3000);
  return asked;
};

await step("P21: delete from the Move menu, an issue and a draft", async () => {
  const n = await addIssue(`Delete me ${tag}`); await addDraft(`Draft to delete ${tag}`);
  await page.goto(`${url}/views/1`); const before = await count(); const at = page.url();
  say("issue asked:", await del(page, `Delete me ${tag}`), "| still on the same page:", page.url() === at, "| count", before, "→", await count(), "|", await said());
  say("issue still in geo/atlas:", (await api("GET", `/api/v3/repos/${OWNER}/atlas/issues/${n}`)).status, "| on the Project:", (await items()).some((x) => x.content?.number === n));
  say("draft asked:", await del(page, `Draft to delete ${tag}`), "| count now", await count(), "| on the Project:", (await items()).some((x) => x.content?.title === `Draft to delete ${tag}`));
  await frame("pl-deleted");
});

await step("P21: delete from Archived items", async () => {
  const n = await addIssue(`Archived then deleted ${tag}`); const row = (await items()).find((x) => x.content?.number === n);
  await gql(`mutation($p:ID!,$i:ID!){archiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{id}}}`, { p: it.id, i: row.id });
  await page.goto(`${url}/archive`); const before = await count();
  await page.locator(`button[aria-label="Delete “Archived then deleted ${tag}” from project…"]`).click(); await page.waitForTimeout(400);
  const asked = (await page.locator(".di-body:visible").first().innerText()).replace(/\s+/g, " ").trim();
  await go(page.locator(".di-body:visible button[type=submit]").first());
  say("asked:", asked, "| count", before, "→", await count(), "|", await said(), "| issue still in geo/atlas:", (await api("GET", `/api/v3/repos/${OWNER}/atlas/issues/${n}`)).status, "| on the Project:", (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:100,archivedStates:[ARCHIVED,NOT_ARCHIVED]){nodes{content{... on Issue{number}}}}}}}`, { p: it.id })).data.node.items.nodes.some((x: any) => x.content?.number === n));
});

let board = 0;
await step("Board column menu: limit, details, hide and Show", async () => {
  board = (await views()).find((v) => v.layout === "BOARD_LAYOUT")?.number ?? 0;
  if (!board) { await call("project_save_view", { owner: OWNER, number: it.number, name: `Board ${tag}`, layout: "board" }); board = (await views()).find((v) => v.name === `Board ${tag}`).number; }
  const at = `${url}/views/${board}`; await page.goto(at);
  const menu = (name: string) => page.locator(`button[aria-label="Column “${name}”: limit, details and hiding"]`).first();
  say("columns with a menu:", await page.$$eval("button.cm-b", (b: Element[]) => b.map((x) => x.getAttribute("aria-label")?.match(/“(.+)”/)?.[1])));
  await menu("Todo").click(); await page.locator(".cm-menu:visible button", { hasText: "Set limit" }).click(); await page.locator(".cm-form:visible input[name=limit]").fill("1");
  await go(page.locator(".cm-form:visible button[type=submit]").first()); say("limit 1 on Todo:", await said(), "| Todo's head:", (await page.locator(".pj-col-h", { hasText: "Todo" }).first().innerText()).replace(/\s+/g, " "));
  await frame("pl-limit");
  await menu("Todo").click(); await page.locator(".cm-menu:visible button", { hasText: "Set limit" }).click(); await page.locator(".cm-form:visible input[name=limit]").fill("");
  await go(page.locator(".cm-form:visible button[type=submit]").first()); say("limit cleared:", await said());
  const was = (await status()).find((o) => o.name === "In Progress");
  await menu("In Progress").click(); await page.locator(".cm-menu:visible button", { hasText: "Edit details" }).click();
  await page.locator(".cm-form:visible input[name=name]").fill(`In Progress ${tag}`); await page.locator(`.cm-form:visible input[name=color][value=${was.color === "PINK" ? "GREEN" : "PINK"}]`).check();
  const d = page.locator(".cm-form:visible [name=description]"); if (await d.count()) await d.fill(`Described ${tag}`);
  await go(page.locator(".cm-form:visible button[type=submit]").first()); const now = (await status()).find((o) => o.id === was.id);
  say("details saved:", await said(), "| GraphQL:", JSON.stringify(now), "| shown under the head:", (await page.locator(".pj-col-desc").allInnerTexts()).join(" / "));
  await menu(`In Progress ${tag}`).click(); await page.locator(".cm-menu:visible button", { hasText: "Edit details" }).click();
  await page.locator(".cm-form:visible input[name=name]").fill(was.name); await page.locator(`.cm-form:visible input[name=color][value=${was.color}]`).check(); if (await d.count()) await page.locator(".cm-form:visible [name=description]").fill(was.description ?? "");
  await go(page.locator(".cm-form:visible button[type=submit]").first()); say("details put back:", JSON.stringify((await status()).find((o) => o.id === was.id)) === JSON.stringify(was));
  await menu("Done").click(); await go(page.locator(".cm-menu:visible button", { hasText: "Hide from view" }).first());
  say("Done hidden:", await said(), "| columns:", await page.$$eval(".pj-col-h", (h: Element[]) => h.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim())), "| hidden rail:", (await page.locator("main").innerText()).match(/Hidden[^\n]*/)?.[0]);
  await frame("pl-hidden");
  await go(page.locator('button[aria-label="Show the column “Done”"]').first()); say("Done shown again:", (await page.$$eval(".pj-col-h", (h: Element[]) => h.map((x) => (x as HTMLElement).innerText.trim()))).some((x: string) => x.startsWith("Done")));
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(at);
  say("at 390: lane heads visible:", await page.$$eval(".pj-col-h", (h: Element[]) => h.map((x) => `${(x as HTMLElement).innerText.split("\n")[0]}:${(x as HTMLElement).checkVisibility() ? "shown" : "hidden"}`)), "| page wider than 390:", await page.evaluate(() => document.documentElement.scrollWidth > 390));
  await frame("pl-phone"); await page.setViewportSize({ width: 1400, height: 1000 });
});

await step("Table heading menu: sort, move, hide, unsaved until Save", async () => {
  await page.goto(`${url}/views/1`); const head = async () => page.$$eval("main thead th", (t: Element[]) => t.map((x) => (x as HTMLElement).innerText.split("\n")[0].trim()).filter(Boolean));
  say("heads:", await head()); const open = async (name: string) => { await page.locator(`button.hm-b[aria-label^="${name}"]`).first().click(); };
  await open("Status"); say("Status's menu:", await page.$$eval(".hm .menu-panel:popover-open a", (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim())));
  await go(page.locator(".hm .menu-panel:popover-open a", { hasText: "descending" }).first()); say("sorted: url", page.url().split("?")[1], "| unsaved offered:", await page.locator("#vt-menu button", { hasText: "Save changes" }).count());
  await open("Status"); await go(page.locator(".hm .menu-panel:popover-open a", { hasText: "Move right" }).first()); say("moved right:", await head());
  await open("Status"); await go(page.locator(".hm .menu-panel:popover-open a", { hasText: "Hide field" }).first()); say("hidden:", await head());
  await page.goto(`${url}/views/1`); say("fresh load without the address's changes:", await head());
});

await step("Linked pull requests and Reviewers, with filters", async () => {
  const pr = ((await api("GET", `/api/v3/repos/${OWNER}/atlas/pulls/21`)).json as any); const body = pr.body ?? "";
  const n = await addIssue(`Fixed by 21 ${tag}`);
  say("pull request's body links it:", (await api("PATCH", `/api/v3/repos/${OWNER}/atlas/pulls/21`, { body: `${body}\n\nCloses #${n}` })).status, "| rhea asked to review:", (await api("POST", `/api/v3/repos/${OWNER}/atlas/pulls/21/requested_reviewers`, { reviewers: ["rhea"] })).status);
  await page.waitForTimeout(8000);
  await call("project_save_view", { owner: OWNER, number: it.number, name: `Links ${tag}`, layout: "table", fields: ["Title", "Linked pull requests", "Reviewers"] });
  const v = (await views()).find((x) => x.name === `Links ${tag}`).number;
  await page.goto(`${url}/views/${v}`);
  const rows = async () => page.$$eval("main tbody tr", (r: Element[]) => r.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter((t) => /Radius|Fixed by 21/.test(t)));
  say("rows:", JSON.stringify(await rows())); await frame("pl-links");
  for (const f of ["has:reviewers", "no:reviewers", "reviewers:rhea", "has:linked-pull-requests", "no:linked-pull-requests"]) {
    await call("project_save_view", { owner: OWNER, number: it.number, view: v, filter: f });
    const r = await api("GET", `/api/v3/orgs/${OWNER}/projectsV2/${it.number}/views/${v}/items?per_page=50`);
    say(`${f}:`, r.status, Array.isArray(r.json) ? `${(r.json as any[]).length} items: ${(r.json as any[]).map((x) => x.content?.title ?? "draft").filter((t: string) => /Radius|Fixed by 21/.test(t)).join(", ") || "(neither of ours)"}` : JSON.stringify(r.json).slice(0, 160));
  }
  await page.goto(`${url}/views/1?layout=board`); say("on a card:", JSON.stringify((await page.$$eval("main article, main .pj-card, main li", (c: Element[]) => c.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter((t) => /Radius search/.test(t)))).slice(0, 1)));
  say("put back: body", (await api("PATCH", `/api/v3/repos/${OWNER}/atlas/pulls/21`, { body })).status, "| rhea's request withdrawn", (await api("DELETE", `/api/v3/repos/${OWNER}/atlas/pulls/21/requested_reviewers`, { reviewers: ["rhea"] })).status);
});
await browser.close();

if (process.env.PROGRAM_WEBKIT) {
  const { webkit } = await import(process.env.WEBKIT_CORE!);
  // Taps, not clicks: headless WebKit on macOS sends a mouse click far from where it's aimed. The endpoint's address
  // holds a credential, so an error from it isn't passed on.
  const wk = await webkit.connect(process.env.PROGRAM_WEBKIT, { timeout: 120_000 }).catch(() => { throw new Error("the WebKit endpoint refused or didn't answer"); });
  const c = await wk.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true }); await c.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
  const pg = await c.newPage(); pg.setDefaultTimeout(60_000);
  say(`\n== In WebKit ${wk.version()}, by taps: a column hidden and shown, a draft deleted`);
  try {
    await pg.goto(`${url}/views/${board}`);
    await pg.locator('button[aria-label="Column “Done”: limit, details and hiding"]').first().tap();
    await Promise.all([pg.waitForNavigation({ waitUntil: "load" }), pg.locator(".cm-menu:visible button", { hasText: "Hide from view" }).first().tap()]);
    say("Done hidden:", await said(pg)); await Promise.all([pg.waitForNavigation({ waitUntil: "load" }), pg.locator('button[aria-label="Show the column “Done”"]').first().tap()]);
    say("Done shown:", (await pg.$$eval(".pj-col-h", (h: Element[]) => h.map((x) => (x as HTMLElement).innerText.trim()))).some((x: string) => x.startsWith("Done")));
    await addDraft(`WebKit draft ${tag}`); await pg.goto(`${url}/views/1`);
    say("draft asked:", await del(pg, `WebKit draft ${tag}`, true), "| on the Project:", (await items()).some((x) => x.content?.title === `WebKit draft ${tag}`));
  } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); }
  await wk.close();
}
