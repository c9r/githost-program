// The steps recheck-move.ts couldn't finish, with their selectors as the page draws them (a menu is a popover
// opened by `.menu-btn`): P13's slice menu, P23's start chosen, P12's parent title on a view that shows Parent
// issue (`TAG` is recheck-move.ts's tag), the conflicting save; and what pat, given Write, gets for a repository
// they can't read: the chooser's words beside a missing repository's and owner's, and a posted add of a new issue
// there.
import { readFileSync } from "node:fs";
import { api, gql, say, tmp, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
import { call } from "./mcp.ts";
const { browser, page, all, flash, step, frame, pop, go, shown } = await kit("items");
const it = all.items, url = `${B}/orgs/${OWNER}/projects/${it.number}`, tag = process.env.TAG!;
const pat = readFileSync(`${tmp}/use/pat.txt`, "utf8").trim().replace(/^githost_session=/, "");
const views = async (p: string) => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:30){nodes{number name}}}}}`, { p })).data.node.views.nodes as any[]);
const items = async (p: string) => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:100){nodes{id content{... on Issue{title number}}}}}}}`, { p })).data?.node?.items?.nodes ?? []);
const menuBtn = (scope: string, words?: string) => page.locator(`${scope} .menu-btn`, words ? { hasText: words } : {}).first();

await step("P13: the slice heading as a menu", async () => {
  const v = (await views(it.id)).find((x) => x.name === `Sliced ${tag}`); await page.goto(`${url}/views/${v.number}`);
  const menu = async () => { await menuBtn(".pj-slice").click(); await page.waitForTimeout(500); return page.$$eval(".pj-slice-menu a", (a: Element[]) => a.map((x) => (x.getAttribute("aria-current") ? "✓ " : "") + (x as HTMLElement).innerText.trim())); };
  say("heading:", (await menuBtn(".pj-slice").innerText()).trim(), "| menu:", JSON.stringify(await menu()));
  await frame("move-slice-menu");
  await go(page.locator(".pj-slice-menu a", { hasText: "Priority" }).first());
  say("chose Priority: url", page.url().split("?")[1], "| heading:", (await menuBtn(".pj-slice").innerText()).trim(), "| values:", await shown(".pj-slice > ul a"));
  say("menu now:", JSON.stringify(await menu()));
  await go(page.locator(".pj-slice-menu a", { hasText: "Status" }).first()); say("Status again (the saved one): url", page.url().split("?")[1] ?? "(none)");
  await menu(); await go(page.locator(".pj-slice-menu a", { hasText: "No slice" }).first());
  say("No slice: url", page.url().split("?")[1], "| panel shown:", await page.locator(".pj-slice").count());
  say("view for WebKit:", v.number);
});

await step("P23: a roadmap keeps its target when a start is chosen", async () => {
  const rm = all.roadmap, at = `${B}/orgs/${OWNER}/projects/${rm.number}`, v = (await views(rm.id)).find((x) => x.name === `Dates ${tag}`);
  const state = async () => { await menuBtn("main", "Date fields").click(); await page.waitForTimeout(400); const t = await page.$$eval(".rm-menu a[aria-current]", (a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim())); await page.keyboard.press("Escape"); return `ticked ${JSON.stringify(t)} | bars ${await page.locator(".rm-bar").count()} | one-ended ${await page.locator(".rm-bar.rm-one").count()}`; };
  await page.goto(`${at}/views/${v.number}`); say("new roadmap:", await state());
  await menuBtn("main", "Date fields").click(); say("Bars start on offers:", JSON.stringify(await page.$$eval(".rm-menu ul", (u: Element[]) => u.map((x) => (x as HTMLElement).innerText.split("\n").map((s) => s.trim()).filter(Boolean)))));
  await go(page.locator(".rm-menu ul").first().locator("a", { hasText: /^\s*Start\s*$/ }).first()); say("Start chosen:", await state(), "| url:", page.url().split("?")[1]);
  await frame("move-roadmap-start");
  await pop("vt-menu"); await go(page.locator("#vt-menu button", { hasText: "Save changes" }).first()); say("saved:", await flash());
  await page.goto(`${at}/views/${v.number}`); say("fresh load:", await state());
});

await step("P12: a parent's new title on its sub-issue's item", async () => {
  await call("project_save_view", { owner: OWNER, number: it.number, name: `Parents ${tag}`, layout: "table", fields: ["Title", "Parent issue"] });
  const v = (await views(it.id)).find((x) => x.name === `Parents ${tag}`); await page.goto(`${url}/views/${v.number}`);
  const row = async () => page.$$eval("main tbody tr", (r: Element[], t: string) => r.filter((x) => (x as HTMLElement).innerText.includes(t)).map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()), `Child ${tag}`);
  say("child's row:", JSON.stringify(await row()));
  const parent = ((await api("GET", `/api/v3/repos/${OWNER}/atlas/issues?state=all&per_page=100`)).json as any[]).find((x) => x.title.endsWith(tag) && x.title.startsWith("Parent"));
  say("parent renamed again:", (await api("PATCH", `/api/v3/repos/${OWNER}/atlas/issues/${parent.number}`, { title: `Parent third name ${tag}` })).status); await page.waitForTimeout(5000);
  await page.goto(`${url}/views/${v.number}`); say("child's row now:", JSON.stringify(await row()));
  await frame("move-parent");
});

await step("Saves: a cell changed after someone else changed it", async () => {
  const notes = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{fields(first:40){nodes{... on ProjectV2FieldCommon{id name}}}}}}`, { p: it.id })).data.node.fields.nodes).find((x: any) => x.name === "Notes").id;
  await page.goto(`${url}/views/1`);
  const cell = page.locator(`[name="value:${it.fields.Notes}"]`).first(); const label = (await cell.getAttribute("aria-label")) ?? "";
  const item = (await items(it.id)).find((n: any) => n.content?.title && label.includes(n.content.title));
  say("cell:", label, "| item:", item?.content?.title, "| the page shows:", await cell.inputValue());
  say("someone else sets it:", JSON.stringify((await gql(`mutation($p:ID!,$i:ID!,$f:ID!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{text:"${tag}: set behind the page"}}){projectV2Item{id}}}`, { p: it.id, i: item.id, f: notes })).errors ?? "ok"));
  await cell.fill(`${tag}: typed on the page`); await cell.press("Tab"); await page.waitForTimeout(8000);
  say("page says:", (await page.$$eval(".flash, [role=alert]", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 400));
  say("offers:", await page.$$eval(".flash button, .flash a, [role=alert] button, [role=alert] a", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)), "| the cell holds:", await cell.inputValue().catch(() => "?"));
  const v = await gql(`query($i:ID!){node(id:$i){... on ProjectV2Item{fieldValueByName(name:"Notes"){... on ProjectV2ItemFieldTextValue{text}}}}}`, { i: item.id }); say("stored now:", JSON.stringify(v.data?.node?.fieldValueByName ?? v.errors));
  await frame("move-conflict");
});

await step("P19: pat, given Write, and a repository pat can't read", async () => {
  await page.goto(`${url}/settings/access`); await page.fill("#pja-login", "pat"); await page.selectOption("#pja-role", "write");
  await Promise.all([page.waitForURL(/access/), page.locator("form:has(#pja-login) button[type=submit]").click()]); await page.waitForTimeout(3000); say("pat write:", await flash());
  const secret = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues`, { title: `Not for pat ${tag}` })).json as any;
  const c = await browser.newContext(); await c.addCookies([{ name: "githost_session", value: pat, url: B }]);
  const words = async (repo: string, q = "") => { const r = await c.request.get(`${url}/views/1/add?repo=${repo}&state=all${q ? `&q=${q}` : ""}`); const h = await r.text(); return `${r.status()} | ${(h.match(/class="[^"]*blankslate[^"]*"[\s\S]{0,400}/i)?.[0] ?? h.match(/(There's no repository[^<]*|[^>]*has no issues or pull requests[^<]*)/)?.[0] ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160)} | rows ${(h.match(/name="n"/g) ?? []).length}`; };
  // A repository pat can't read should answer as a missing one does, word for word.
  say("pat, geo/atlas (exists, can't read):", await words(`${OWNER}/atlas`));
  say("pat, geo/atlas searching our title:", await words(`${OWNER}/atlas`, tag));
  say("pat, a missing repository:", await words(`${OWNER}/no-such-${tag}`));
  say("pat, a missing owner:", await words(`no-such-${tag}/x`));
  say("pat, geo/orbit (can read):", await words(`${OWNER}/orbit`));
  const csrf = await (async () => { const pp = await c.newPage(); await pp.goto(`${url}/views/1`); const t = await pp.locator('form[data-pj-op="add"] input[name="_csrf"], input[name="_csrf"]').first().getAttribute("value").catch(() => null); await pp.close(); return t; })();
  const form: Record<string, string> = { op: "add-batch", repo: `${OWNER}/atlas`, n: String(secret.number) }; if (csrf) form._csrf = csrf;
  const r = await c.request.post(`${url}/views/1`, { form, maxRedirects: 0, headers: { origin: B, referer: `${url}/views/1/add` } });
  say("pat posts an add of geo/atlas's new issue:", r.status(), r.headers()["location"] ?? "", (await r.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 160));
  const follow = r.headers()["location"]; if (follow) { const pp = await c.newPage(); await pp.goto(new URL(follow, B).href); say("pat is told:", (await pp.$$eval(".flash", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()))).join(" | ")); await pp.close(); }
  say("on the Project now:", (await items(it.id)).some((n: any) => n.content?.title === `Not for pat ${tag}`));
  await c.close();
  await page.goto(`${url}/settings/access`); await page.locator('a[aria-label="Remove pat"]').click(); await page.waitForLoadState("load");
  await Promise.all([page.waitForURL(/access/), page.locator("button", { hasText: "Yes, remove this role" }).click()]); await page.waitForTimeout(3000); say("pat removed:", await flash());
});
await browser.close();
