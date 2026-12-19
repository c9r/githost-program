// The database Project's page as a person uses it: add a draft, move by menu, set a field, drag,
// roadmap dates, filters, URL overrides, and the item menu's offers. Each step re-reads after reload.
import { open, say, gql, B } from "./lib.ts";

const { browser, page, frame } = await open();
const P = B + "/orgs/geo/projects/1";
const flash = async () => (await page.$$eval(".flash, [role=alert]", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 300);
const cols = async () => page.$$eval(".pj-col, [data-column]", (cs) => cs.map((c) => (c as HTMLElement).innerText.split("\n").filter(Boolean).slice(0, 6).join(" / ")));
const step = (s: string) => say(`\n== ${s}`);

step("add a draft from the board's Todo column");
await page.goto(P + "/views/2");
const sums = await page.$$("summary");
for (const s of sums) if ((await s.innerText()).includes("to Todo")) { await s.click(); break; }
const inp = await page.$('details[open] input[name=title]');
await inp!.fill("Draft from the page");
await Promise.all([page.waitForLoadState("load"), inp!.press("Enter")]);
await page.waitForTimeout(1500);
await page.reload();
say("Todo after reload:", (await page.innerText("main")).includes("Draft from the page"), "| flash:", await flash());

step("move #6 to In Progress by its menu");
const btn = await page.$('button[aria-label*="Queries with diacritics"]');
await btn!.click();
const pop = await page.$(`#${await btn!.getAttribute("popovertarget")}`);
const target = await pop!.$('button:has-text("In Progress")');
await Promise.all([page.waitForLoadState("load"), target!.click()]);
await page.waitForTimeout(1000);
await page.reload();
const ip = await page.$$eval("section, .pj-col, [class*=col]", (cs) => cs.map((c) => (c as HTMLElement).innerText.replace(/\s+/g, " ").slice(0, 120)));
say("columns:", ip.filter((t) => t.startsWith("In Progress")).slice(0, 1));
await frame("db-board-after-move");

step("drag #8 from Todo to Done");
const card = page.locator("a", { hasText: "Document the reverse endpoint" }).first();
const done = page.locator("text=This has been completed").first();
const cb = await card.boundingBox(), db = await done.boundingBox();
if (cb && db) {
  await page.mouse.move(cb.x + 10, cb.y + 5);
  await page.mouse.down();
  await page.mouse.move(cb.x + 60, cb.y + 20, { steps: 5 });
  await page.mouse.move(db.x + 40, db.y + 40, { steps: 15 });
  await page.mouse.up();
  await page.waitForTimeout(2500);
  await page.reload();
  const txt = await page.innerText("main");
  const doneIdx = txt.indexOf("Done"), docIdx = txt.lastIndexOf("Document the reverse endpoint");
  say("after drag, #8 listed after the Done heading:", docIdx > doneIdx, "| flash:", await flash());
}

step("table: set Status by its select, View 1");
await page.goto(P + "/views/1");
const sel = page.locator("select").nth(1);
await sel.selectOption({ label: "Done" });
const setBtn = page.locator('button:has-text("Set Status")').nth(1);
if (await setBtn.isVisible()) await Promise.all([page.waitForLoadState("load"), setBtn.click()]);
else await page.waitForTimeout(2000);
await page.reload();
say("selects now:", await page.$$eval("select", (ss) => ss.map((s) => (s as HTMLSelectElement).selectedOptions[0]?.textContent)));

step("filters");
for (const f of ["status:Todo", "priority:P0", "is:issue", "is:draft", "no:status", "label:bug", "assignee:ines/builder-7", "-status:Done", "estimate:>2", "is:archived", "sprint:@current", "diacritics"]) {
  await page.goto(`${P}/views/1?filter=${encodeURIComponent(f)}`);
  const shown = await page.$eval(".pj-shown", (e) => (e as HTMLElement).innerText).catch(() => "?");
  const err = await page.$$eval(".pj-errors li", (e) => e.map((x) => (x as HTMLElement).innerText)).catch(() => []);
  say(`filter ${f}: ${shown} ${err.join(" ")}`);
}

step("URL overrides on View 1: group, sort, layout, and whether Save exists");
const fields = await gql(`{organization(login:"geo"){projectV2(number:1){fields(first:30){nodes{... on ProjectV2FieldCommon{databaseId name}}}}}}`);
const fid = Object.fromEntries(fields.data.organization.projectV2.fields.nodes.map((f: any) => [f.name, f.databaseId]));
say("field ids:", fid);
for (const q of [`group=${fid.Status}`, `sort=${fid.Title}:desc`, `layout=board`, `layout=board&columns=${fid.Priority}`, `group=${fid.Priority}`]) {
  await page.goto(`${P}/views/1?${q}`);
  const t = (await page.innerText("main")).replace(/\s+/g, " ");
  const saveBtn = await page.$$eval("main button, main a", (b) => b.map((x) => (x as HTMLElement).innerText.trim()).filter((x) => /^Save/.test(x)));
  say(`${q}: unsaved=${t.includes("Unsaved changes")} save=${JSON.stringify(saveBtn)} | ${t.slice(t.indexOf("items") , t.indexOf("items") + 220)}`);
}
await page.goto(`${P}/views/1?group=${fid.Status}`);
await frame("db-table-grouped");

step("the item menu's offers (archive? delete? open?)");
await page.goto(P + "/views/1");
const m = await page.$('button[aria-label^="Move “Document"]');
await m!.click();
say("menu:", await page.$eval(`#${await m!.getAttribute("popovertarget")}`, (e) => (e as HTMLElement).innerText.replace(/\s+/g, " ")));
const draft = page.locator("text=Draft from the page").first();
say("draft title is a link/button:", await draft.evaluate((e) => e.closest("a,button")?.outerHTML.slice(0, 120) ?? "plain text"));

step("roadmap: pick dates, set an item's dates in the page");
await page.goto(`${P}/views/3?start=${fid.Start}&target=${fid.Target}`);
const sd = page.locator('button[aria-label^="Set dates: Document"]').first();
if (await sd.count()) {
  await sd.click();
  const panel = page.locator("#" + (await sd.getAttribute("popovertarget")));
  say("set-dates panel:", (await panel.innerText()).replace(/\s+/g, " ").slice(0, 200));
  const ins = panel.locator("input[type=date]");
  say("date inputs:", await ins.count());
  if ((await ins.count()) >= 2) {
    await ins.nth(0).fill("2026-12-18");
    await ins.nth(1).fill("2026-12-30");
    await Promise.all([page.waitForLoadState("load"), panel.locator("button[type=submit]").first().click()]);
    await page.waitForTimeout(1000);
    await page.reload();
    say("after set dates:", (await page.innerText("main")).replace(/\s+/g, " ").match(/Document the reverse endpoint.{0,80}/)?.[0], "| flash:", await flash());
  }
}
await frame("db-roadmap-dates");
await browser.close();
