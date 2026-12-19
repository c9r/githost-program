// The file board's remaining capabilities, each step on its own so one failure doesn't stop the rest.
import { open, say, api, B } from "./lib.ts";

const { browser, page, frame } = await open();
const R = B + "/geo/orbit";
const BOARD = R + "/projects/board";
const text = async () => (await page.innerText("main")).replace(/\s+/g, " ");
const flash = async () => (await page.$$eval(".flash", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 250);
const file = async (path: string) => {
  const r = await api("GET", `/api/v3/repos/geo/orbit/contents/${path}`);
  const j = r.json as { content?: string };
  return j.content ? Buffer.from(j.content, "base64").toString() : `HTTP ${r.status}`;
};
const step = async (name: string, f: () => Promise<void>) => {
  say(`\n== ${name}`);
  try { await f(); } catch (e) { say("FAILED:", String(e).slice(0, 300)); }
};

await step("table layout", async () => {
  await page.goto(BOARD + "?layout=table");
  const heads = await page.$$eval("main th", (t) => t.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean));
  say("headers:", heads, "rows:", await page.$$eval("main tbody tr", (r) => r.length));
  const t = await text();
  say(t.slice(t.indexOf("issues match"), t.indexOf("issues match") + 300));
  await frame("file-table");
});

await step("sort and group by URL on the table", async () => {
  await page.goto(BOARD + "?layout=table&group=project&sort=-due");
  const t = await text();
  say(t.slice(t.indexOf("issues match"), t.indexOf("issues match") + 400));
});

await step("roadmap view", async () => {
  await page.goto(BOARD + "?view=roadmap");
  const t = await text();
  say(t.slice(t.indexOf("Roadmap"), t.indexOf("Roadmap") + 600));
  const btns = await page.$$eval('main button[aria-label^="Set dates"], main button[aria-label^="Change dates"], main [aria-label^="Schedule"], main [aria-label="Zoom"], main a[aria-label^="Back a"], main a[aria-label^="Forward"]', (b) => b.map((x) => x.getAttribute("aria-label")));
  say("roadmap controls:", btns.slice(0, 12), "…", btns.length);
  await frame("file-roadmap");
});

await step("roadmap: change an issue's dates", async () => {
  await page.goto(BOARD + "?view=roadmap");
  const b = page.locator('button[aria-label^="Change dates: Rate-limit"], button[aria-label^="Set dates: Rate-limit"]').first();
  if (!(await b.count())) { say("no dates button for Rate-limit; all:", await page.$$eval('button[aria-label*="dates"]', (x) => x.map((y) => y.getAttribute("aria-label")).slice(0, 8))); return; }
  const before = (await file("projects/geocoding/issues/rate-limit.md")).split("\n").filter((l) => /^(start|due):/.test(l));
  await b.click();
  const pop = page.locator("#" + (await b.getAttribute("popovertarget")));
  say("panel:", (await pop.innerText()).replace(/\s+/g, " ").slice(0, 200));
  const dates = pop.locator("input[type=date]");
  say("date inputs:", await dates.count(), await pop.locator("input").evaluateAll((i) => i.map((x) => (x as HTMLInputElement).name + "=" + (x as HTMLInputElement).value)));
  const names = await dates.evaluateAll((i) => i.map((x) => (x as HTMLInputElement).name));
  for (let k = 0; k < names.length; k++) await dates.nth(k).fill(names[k] === "start" ? "2026-12-19" : "2026-12-29");
  await Promise.all([page.waitForLoadState("load"), pop.locator("button[type=submit]").first().click()]);
  say("flash:", await flash());
  await page.waitForTimeout(2000);
  const after = (await file("projects/geocoding/issues/rate-limit.md")).split("\n").filter((l) => /^(start|due):/.test(l));
  say("front matter before:", before, "after:", after);
});

await step("roadmap: drag a bar", async () => {
  await page.goto(BOARD + "?view=roadmap");
  const bar = page.locator('[aria-label^="Schedule Warm"], a[aria-label*="Warm the tile cache"], .rm-bar').first();
  say("bar found:", await bar.count());
  const bb = await bar.boundingBox();
  if (!bb) return;
  const before = (await file("projects/geocoding/issues/warm-tiles.md")).split("\n").filter((l) => /^(start|due):/.test(l));
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2 + 20, bb.y + bb.height / 2, { steps: 4 });
  await page.mouse.move(bb.x + bb.width / 2 + 120, bb.y + bb.height / 2, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(3000);
  say("flash:", await flash());
  const after = (await file("projects/geocoding/issues/warm-tiles.md")).split("\n").filter((l) => /^(start|due):/.test(l));
  say("front matter before:", before, "after:", after);
});

await step("board: add a column, then delete it", async () => {
  await page.goto(BOARD);
  const add = page.locator('button:has-text("Add column"), summary:has-text("Add column"), [aria-label*="Add a column"], [aria-label*="Add column"]').first();
  say("add column control:", await add.count());
  if (!(await add.count())) return;
  await add.click();
  const form = page.locator('form:has(input[name=op][value=add])').first();
  const inp = form.locator('input[name=name], input[name=value], input[type=text]').first();
  await inp.fill("Review");
  await Promise.all([page.waitForLoadState("load"), inp.press("Enter")]);
  say("flash:", await flash());
  say("schema now:", (await file("projects/geocoding/issues/schema.yaml")).slice(0, 300).replace(/\n/g, " ⏎ "), "| root:", (await file("issues/schema.yaml")).slice(0, 200).replace(/\n/g, " ⏎ "));
  await page.reload();
  say("columns after reload include Review:", (await text()).includes("Review"));
});

await step("board: a card's move menu", async () => {
  await page.goto(BOARD);
  const m = page.locator('button[popovertarget^="pop"], button[aria-label^="Move"]').first();
  say("card menu buttons:", await page.locator('button[aria-label^="Move"]').count());
  const lbl = await m.getAttribute("aria-label");
  await m.click();
  const pop = page.locator("#" + (await m.getAttribute("popovertarget")));
  say(lbl, "menu:", (await pop.innerText()).replace(/\s+/g, " ").slice(0, 300));
});

await step("filter by the query box", async () => {
  await page.goto(BOARD + "?q=" + encodeURIComponent("is:open label:bug"));
  const t = await text();
  say(t.slice(t.indexOf("issues match") - 30, t.indexOf("issues match") + 120));
  await page.goto(BOARD + "?q=" + encodeURIComponent("assignee:ines/builder-7"));
  const t2 = await text();
  say(t2.slice(t2.indexOf("match") - 40, t2.indexOf("match") + 100));
});

await step("issue file page", async () => {
  await page.goto(R + "/issues/projects/geocoding/issues/warm-tiles.md");
  say(page.url(), (await text()).slice(0, 500));
});

await step("project overview page", async () => {
  const r = await page.goto(R + "/projects/projects/geocoding/overview");
  say(r?.status(), page.url(), (await text()).slice(0, 500));
});

await step("a project's own board", async () => {
  const r = await page.goto(R + "/projects/projects/billing");
  say(r?.status(), page.url(), (await text()).slice(0, 300));
});

await step("new issue as a file", async () => {
  const r = await page.goto(R + "/issues/new");
  say(r?.status(), page.url(), (await text()).slice(0, 300));
  const inputs = await page.$$eval("main form input, main form textarea, main form select", (i) => i.map((x) => `${x.tagName}:${(x as HTMLInputElement).name}:${(x as HTMLInputElement).type}`));
  say("form:", inputs);
});

await browser.close();
