// P5 to P16: the view controls on the Project page, each checked again after a fresh load.
import { kit } from "./recheck-kit.ts";
import { gql } from "./lib.ts";
const { browser, page, p, url, text, flash, tabs, shown, pop, go, step, say, frame } = await kit("views");
const menu = async (id: string, label: string) => { await pop("vt-menu"); await pop(id); await go(page.locator(`#${id} a`, { hasText: label }).first()); };
const api = async () => JSON.stringify((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{views(first:20){nodes{number name layout filter groupByFields(first:3){nodes{... on ProjectV2FieldCommon{name}}} verticalGroupByFields(first:3){nodes{... on ProjectV2FieldCommon{name}}} sortByFields(first:3){nodes{direction field{... on ProjectV2FieldCommon{name}}}}}}}}}`, { p: p.id })).data?.node.views.nodes.map((v: any) => ({ n: v.number, name: v.name, layout: v.layout, filter: v.filter, group: v.groupByFields.nodes.map((f: any) => f.name), columns: v.verticalGroupByFields.nodes.map((f: any) => f.name), sort: v.sortByFields.nodes.map((s: any) => `${s.field.name} ${s.direction}`) })));

await step("P9, P10, P12: group and sort from the menu, then Save (P8)", async () => {
  await page.goto(`${url}/views/1`);
  say("buttons and links:", (await shown("main button:visible, main a:visible, main summary:visible")).slice(0, 40));
  await menu("vt-group", "Priority");
  await menu("vt-sort", "Title");
  say("address:", page.url().split("?")[1], "| unsaved:", (await text()).includes("Unsaved changes"));
  await go(page.locator('form:has(input[name=op][value=view-save]) button:visible').first());
  say("save said:", await flash());
  await page.goto(`${url}/views/1`);
  const t = await text(); say("fresh load, no overrides: grouped by priority:", /P0 1/.test(t) && /P1 1/.test(t), "| unsaved:", t.includes("Unsaved changes"));
  say("API:", await api());
});
const save = async () => { await go(page.locator('form:has(input[name=op][value=view-save]) button:visible').first()); return flash(); };
const heads = async (sel = "main") => (await text(sel)).match(/.{0,30}Estimate.{0,20}/g);
await step("P16: field sum, on a grouped table and on a board", async () => {
  await page.goto(`${url}/views/1`); await menu("vt-sums", "Estimate");
  say("address:", page.url().split("?")[1], "| group headings:", await heads());
  say("save said:", await save()); await page.goto(`${url}/views/1`); say("fresh load:", await heads());
  await page.goto(`${url}/views/1?layout=board`); say("as a board:", await heads());
});
await step("P15: show and hide a field", async () => {
  const heads = () => shown("main th[scope=col], main thead th");
  await page.goto(`${url}/views/1`); say("before:", await heads());
  await pop("pj-fields"); say("offered:", await shown("#pj-fields a"));
  await go(page.locator("#pj-fields a", { hasText: "Estimate" }).first());
  say("after:", await heads());
  await go(page.locator('form:has(input[name=op][value=view-save]) button:visible').first());
  await page.goto(`${url}/views/1`); say("saved, fresh load:", await heads());
});
await step("P6: + New view, each layout", async () => {
  for (const l of ["board", "roadmap", "table"]) {
    await page.goto(`${url}/views/1`); await pop("vt-new");
    await go(page.locator(`#vt-new button[name=layout][value=${l}]`));
    say(l, "->", page.url().replace(url, ""), "|", await flash(), "| tabs:", await tabs());
  }
});
await step("P11, P9: the board's Column by, and Layout", async () => {
  await page.goto(`${url}/views/2`); await menu("vt-columns", "Priority");
  say("columns:", (await text()).match(/No Priority \d+|P0 \d+|P1 \d+/g));
  await go(page.locator('form:has(input[name=op][value=view-save]) button:visible').first());
  await page.goto(`${url}/views/2`); say("saved, fresh load:", (await text()).match(/No Priority \d+|P0 \d+|P1 \d+/g));
  await frame("recheck-board");
  await pop("vt-menu"); say("menu:", await shown("#vt-menu a, #vt-menu button"));
  await go(page.locator("#vt-menu a", { hasText: "Table" }).first()); say("Layout > Table:", page.url().split("?")[1], "table drawn:", await page.locator("main table").count());
});
await step("P7: rename, duplicate, delete", async () => {
  await page.goto(`${url}/views/4`); await pop("vt-menu"); await pop("vt-rename");
  await page.fill("#vt-rename-name", "Renamed"); await go(page.locator("#vt-rename button[type=submit]")); say("rename:", await flash(), await tabs());
  await pop("vt-menu"); await pop("vt-dup"); await page.fill("#vt-dup-name", "Twin"); await go(page.locator("#vt-dup button[type=submit]")); say("duplicate:", await flash(), await tabs());
  await pop("vt-menu"); await pop("vt-delete"); await go(page.locator("#vt-delete button[type=submit]")); say("delete:", await flash(), await tabs());
});
await step("P7: reorder, by a control and by dragging a tab", async () => {
  await page.goto(`${url}/views/2`); await pop("vt-menu");
  say("a move control:", (await shown("#vt-menu a, #vt-menu button")).filter((x: string) => /move|left|right|order/i.test(x)));
  await page.keyboard.press("Escape");
  const before = await tabs(); const a = await page.locator('nav[aria-label="Views"] a').nth(2).boundingBox(), b = await page.locator('nav[aria-label="Views"] a').nth(0).boundingBox();
  if (a && b) { await page.mouse.move(a.x + a.width / 2, a.y + 10); await page.mouse.down(); await page.mouse.move(b.x + 5, b.y + 10, { steps: 12 }); await page.mouse.up(); await page.waitForTimeout(8000); }
  await page.goto(`${url}/views/2`); say("tabs before:", before, "after a drag:", await tabs());
});
await step("P13: slice by, saved, and kept through a rename", async () => {
  await page.goto(`${url}/views/1`); await menu("vt-slice", "Status");
  say("panel:", await shown(".pj-slice a")); say("save said:", await save());
  await page.goto(`${url}/views/1`); say("fresh load:", await shown(".pj-slice a"));
  await go(page.locator(".pj-slice a", { hasText: "Todo" }).first());
  say("Todo chosen:", page.url().split("?")[1], "| items:", await shown(".pj-shown"), "| unsaved:", (await text()).includes("Unsaved changes"));
  await page.goto(`${url}/views/1`); await pop("vt-menu"); await pop("vt-rename"); await page.fill("#vt-rename-name", "Sliced"); await go(page.locator("#vt-rename button[type=submit]"));
  await page.goto(`${url}/views/1`); say("after a rename:", await tabs(), await shown(".pj-slice a"));
});
await step("P14: filter", async () => {
  for (const f of ["status:Todo", "priority:P0", "is:draft", "estimate:>2", "is:archived"]) { await page.goto(`${url}/views/1?filter=${encodeURIComponent(f)}`); say(f, "->", await shown(".pj-shown"), (await shown(".pj-errors li")).join(" ").slice(0, 120)); }
});
say("\nAPI at the end:", await api());
await browser.close();
