// P23 and P8: a roadmap made on the page, its date fields, zoom and markers chosen and saved, an
// item's dates set, and a bar moved by keyboard and by pointer.
import { kit } from "./recheck-kit.ts";
import { gql } from "./lib.ts";
const { browser, page, p, url, text, flash, shown, pop, go, step, say, frame } = await kit("roadmap");
const F = p.fields;
const dates = async (n: number) => (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:20){nodes{content{... on Issue{number}} fieldValues(first:20){nodes{... on ProjectV2ItemFieldDateValue{date field{... on ProjectV2FieldCommon{name}}}}}}}}}}`, { p: p.id })).data?.node.items.nodes.filter((x: any) => x.content?.number === n).map((x: any) => x.fieldValues.nodes.filter((v: any) => v.date).map((v: any) => `${v.field.name}=${v.date}`).join(","))[0];
let at = "";
await step("make a roadmap view", async () => {
  await page.goto(`${url}/views/1`); await pop("vt-new"); await go(page.locator("#vt-new button[name=layout][value=roadmap]"));
  at = page.url().split("?")[0]; say("landed:", at.replace(url, ""), "|", (await text()).slice(0, 420));
});
await step("choose Start and Target, quarter and a marker, then Save", async () => {
  await page.goto(`${at}?start=${F.Start}&target=${F.Target}&zoom=quarter&markers=iteration%3A${F.Sprint}`);
  say("unsaved:", (await text()).includes("Unsaved changes"), "bars:", await page.locator(".rm-bar").count());
  await go(page.locator('form:has(input[name=op][value=view-save]) button:visible').first()); say("save said:", await flash());
  await page.goto(at); const t = await text();
  say("fresh load, bare address: bars:", await page.locator(".rm-bar").count(), "| quarter:", /Quarter/.test(t), "| unsaved:", t.includes("Unsaved changes"));
  say("markers shown as on:", (await shown("a")).filter((x: string) => /, shown/.test(x)));
  await frame("recheck-roadmap");
});
const n = p.first.number;
const bar = () => page.locator(`a.rm-bar[href$="/issues/${n}"]`).first();
await step("a bar by keyboard, then by pointer", async () => {
  await page.goto(`${at}?zoom=month&at=2026-12-14`); say(`#${n} before:`, await dates(n));
  await bar().focus(); await page.keyboard.press("Space"); for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight"); await page.keyboard.press("Enter"); await page.waitForTimeout(8000); say("after keyboard, +3 days:", await dates(n));
  await page.goto(`${at}?zoom=month&at=2026-12-14`); const b = await bar().boundingBox();
  if (b) { const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 100, y, { steps: 15 }); await page.mouse.up(); await page.waitForTimeout(8000); }
  say("after pointer:", await dates(n));
});
await step("set an undated item's dates: a click on its empty track, and the Dates form", async () => {
  await page.goto(`${at}?zoom=month`); const b = page.locator("button.rm-set").first(); say("offered:", await b.getAttribute("aria-label")); say("before:", await dates(p.second.number));
  await b.click(); await page.waitForTimeout(8000); say("after a click on the track:", await dates(p.second.number), "| said:", await flash());
  await page.goto(`${at}?zoom=month`); const d = page.locator("button.rm-datesbtn").nth(2); say("form of:", await d.getAttribute("aria-label")); const id = await d.getAttribute("popovertarget");
  await d.hover(); await d.click(); const i = page.locator(`#${id} input[type=date]`); await i.nth(0).fill("2026-12-21"); await i.nth(1).fill("2026-12-24"); await frame("recheck-dates-form");
  await page.locator(`#${id} button[type=submit]`).first().click(); await page.waitForTimeout(8000); await page.goto(at); say("bars now:", await page.locator(".rm-bar").count(), "| row says:", await page.locator("li.rm-row").nth(2).innerText());
});
await browser.close();
