import { open, say, gql, B } from "./lib.ts";
const { browser, page } = await open();
const U = B + "/orgs/geo/projects/1/views/3?start=14&target=15&at=2026-12-05";
const q = `{organization(login:"geo"){projectV2(number:1){items(first:20){nodes{content{... on Issue{number}} fieldValues(first:20){nodes{... on ProjectV2ItemFieldDateValue{date field{... on ProjectV2FieldCommon{name}}}}}}}}}}`;
const dates = async () => { const d = await gql(q); return d.data.organization.projectV2.items.nodes.filter((n: any) => n.content?.number === 6).map((n: any) => n.fieldValues.nodes.filter((v: any) => v.date).map((v: any) => `${v.field.name}=${v.date}`).join(",")); };
page.on("request", (r: any) => { if (r.method() === "POST") say("POST sent", r.url().slice(0, 120)); });
page.on("response", (r: any) => { if (r.request().method() === "POST") say("POST answered", r.status()); });
await page.goto(U);
const bar = page.locator('a.rm-bar[href="/geo/atlas/issues/6"]').first();
say("before:", await dates(), "bar visible:", await bar.isVisible());
// keyboard
await bar.focus();
await page.keyboard.press("Space");
for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
const live = await page.$$eval("[aria-live]", (l) => l.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean));
say("live region:", live);
await page.keyboard.press("Enter");
await page.waitForTimeout(3000);
say("after keyboard:", await dates());
// pointer
await page.goto(U);
const b2 = page.locator('a.rm-bar[href="/geo/atlas/issues/6"]').first();
const bb = await b2.boundingBox();
say("box:", bb);
if (bb) {
  const y = bb.y + bb.height / 2, x = bb.x + bb.width / 2;
  await page.mouse.move(x, y); await page.mouse.down();
  for (let k = 1; k <= 20; k++) { await page.mouse.move(x + k * 8, y); await page.waitForTimeout(20); }
  const pill = await page.$$eval("[class*=pill], [data-rm-pill]", (p) => p.map((x) => (x as HTMLElement).innerText));
  say("pill:", pill);
  await page.mouse.up();
  await page.waitForTimeout(3000);
  say("after pointer:", await dates());
}
await browser.close();
