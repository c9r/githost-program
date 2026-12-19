// What landed for P7, P23, P24 and the Project's saves (githost main 348f41ea5b or later), used as a person would:
// views put in order by the tab menu and by dragging a tab; the roadmap's iteration names and a draft's icon, in
// pictures; a public Project read signed out; and saves that can't be made: a cell changed after someone else
// changed it, and a move after the sign-in has gone. Ends with the Project private again.
import { readFileSync } from "node:fs";
import { gql, say, tmp, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const { browser, page, all, url, flash, tabs, pop, go, step, frame } = await kit("views");
const at = (name: string) => `${B}/orgs/${OWNER}/projects/${all[name].number}`;
const order = async (name: string) => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:20){nodes{number name}}}}}`, { p: all[name].id })).data?.node?.views?.nodes ?? []).map((v: any) => v.name);

await step("P7: Move right from the tab's menu, kept on a fresh load", async () => {
  await page.goto(`${url}/views/1`); say("tabs:", await tabs(), "| API:", await order("views"));
  await pop("vt-menu"); say("menu offers:", await page.$$eval("#vt-menu button, #vt-menu a", (b: Element[]) => b.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)));
  await go(page.locator("#vt-menu button", { hasText: "Move right" }).first()); say("flash:", await flash(), "| tabs:", await tabs());
  await page.goto(`${url}/views/1`); say("fresh load:", await tabs(), "| API:", await order("views"));
  await pop("vt-menu"); await go(page.locator("#vt-menu button", { hasText: "Move left" }).first()); say("Move left back:", await tabs());
});
await step("P7: a tab dragged to the end of the strip", async () => {
  await page.goto(`${url}/views/1`); const t = page.locator("li.vt-tab[data-view]"); const n = await t.count(); const first = await t.nth(0).innerText();
  const a = (await t.nth(0).boundingBox())!, b = (await t.nth(n - 1).boundingBox())!;
  await t.nth(0).dragTo(t.nth(n - 1), { targetPosition: { x: b.width - 4, y: b.height / 2 } }).catch(async () => { await page.mouse.move(a.x + 10, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width - 4, b.y + b.height / 2, { steps: 15 }); await page.mouse.up(); });
  await page.waitForTimeout(10_000); await page.goto(`${url}/views/1`); say(`dragged "${first.trim()}" to the end; fresh load:`, await tabs(), "| API:", await order("views"));
});

await step("P23: the roadmap at Quarter with iteration markers, and a draft's icon", async () => {
  for (const name of ["roadmap", "items"]) {
    const v = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:20){nodes{number layout}}}}}`, { p: all[name].id })).data?.node?.views?.nodes ?? []).find((x: any) => x.layout === "ROADMAP_LAYOUT");
    const where = v ? `${at(name)}/views/${v.number}` : `${at(name)}/views/1?layout=roadmap`;
    await page.goto(`${where}${where.includes("?") ? "&" : "?"}zoom=quarter`); await page.waitForTimeout(3000); await frame(`later-roadmap-${name}`);
    say(name, "roadmap:", where.replace(B, ""), "| draft icons:", await page.locator('main [aria-label*="raft" i], main .pj-state-draft').count());
  }
});

const pid = all.agent.id, secret = ["Recheck one", "Recheck two", "Radius search for reverse lookups", "geo/atlas"];
await step("P24: a public Project, read signed out", async () => {
  say("public:", JSON.stringify((await gql(`mutation($p:ID!){updateProjectV2(input:{projectId:$p,public:true}){projectV2{public}}}`, { p: pid })).data));
  for (const path of ["/views/1", "/views/1?layout=board", "/archive", "/insights"]) {
    const r = await fetch(at("agent") + path, { redirect: "manual" }); const h = await r.text();
    say(`signed out ${path}: ${r.status}${r.headers.get("location") ? " -> " + r.headers.get("location") : ""} | private titles: ${secret.filter((s) => h.includes(s)).join(", ") || "none"} | "Redacted item" ×${(h.match(/Redacted item/g) ?? []).length} | a draft shown: ${h.includes("A draft to open")} | Add item offered: ${/Add item/.test(h)}`);
  }
  say("private:", JSON.stringify((await gql(`mutation($p:ID!){updateProjectV2(input:{projectId:$p,public:false}){projectV2{public}}}`, { p: pid })).data));
  const r = await fetch(at("agent") + "/views/1", { redirect: "manual" }); say(`signed out, private again: ${r.status}${r.headers.get("location") ? " -> " + r.headers.get("location") : ""}`);
});

const F = all.items.fields;
await step("Saves: a cell changed after someone else changed it", async () => {
  await page.goto(`${at("items")}/views/1`); const row = page.locator("main tbody tr").first(); const title = (await row.innerText()).split("\n").map((s) => s.trim()).filter(Boolean)[0];
  const cell = page.locator(`[name="value:${F.Notes}"][aria-label*="${title}"]`).first(); say("item:", title, "| Notes now:", await cell.inputValue());
  const notes = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{fields(first:40){nodes{... on ProjectV2FieldCommon{id name}}}}}}`, { p: all.items.id })).data.node.fields.nodes).find((x: any) => x.name === "Notes").id;
  const item = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:20){nodes{id content{... on Issue{title} ... on DraftIssue{title}}}}}}}`, { p: all.items.id })).data.node.items.nodes).find((n: any) => n.content?.title === title);
  say("changed by someone else:", JSON.stringify((await gql(`mutation($p:ID!,$i:ID!,$f:ID!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{text:"set behind the page"}}){projectV2Item{id}}}`, { p: all.items.id, i: item.id, f: notes })).errors ?? "ok"));
  await cell.fill("typed on the page"); await cell.press("Tab"); await page.waitForTimeout(8000);
  say("page says:", (await page.$$eval('.flash, [role=alert], [role=status]', (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 400));
  say("offers:", await page.$$eval(".flash button, .flash a, [role=alert] button, [role=alert] a", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)), "| the cell holds:", await cell.inputValue().catch(() => "?"));
  await frame("later-conflict");
});
await step("Saves: a move after the sign-in has gone", async () => {
  await page.goto(`${at("items")}/views/1`); await page.context().clearCookies();
  const b = page.locator('button[aria-label^="Move or archive “"]').first(); const lab = await b.getAttribute("aria-label"); await b.click();
  await page.locator(`#${await b.getAttribute("popovertarget")} button`, { hasText: "Move to bottom" }).click(); await page.waitForTimeout(8000);
  say(lab, "| page says:", (await page.$$eval('.flash, [role=alert], [role=status]', (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 400));
  const offers = await page.$$eval(".flash button, .flash a, [role=alert] button, [role=alert] a", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim() + " " + (x.getAttribute("href") ?? "")).filter(Boolean)); say("offers:", offers);
  await frame("later-signed-out");
});
await browser.close();
