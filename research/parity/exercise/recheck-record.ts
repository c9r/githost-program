// The file-backed record's points the first round left: R13's card dragged by pointer, R14's Change
// dates form, R21's show_project, and what stands at the addresses of the two removals, X1 and X2.
import { open, say, api, B } from "./lib.ts";
import { call, mcp } from "./mcp.ts";
const { browser, page, frame } = await open();
const step = async (what: string, f: () => Promise<void>) => { say(`\n== ${what}`); try { await f(); } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 4).join(" ").slice(0, 400)); } };
const front = async (path: string) => { const j = (await api("GET", `/api/v3/repos/geo/orbit/contents/${path}?ref=project/geocoding`)).json as any; return j.content ? Buffer.from(j.content, "base64").toString().split("\n").filter((l) => /^(state|start|due):/.test(l)) : j; };
const main = async () => (await page.innerText("main")).replace(/\s+/g, " ");
const W = "projects/geocoding/issues/warm-tiles.md";

await step("R13: a card dragged by pointer to another column, and back", async () => {
  page.on("response", (r: any) => { if (r.request().method() === "POST") say("POST", r.url().replace(B, ""), r.status()); });
  for (let n = 0; n < 2; n++) {
    await page.goto(`${B}/geo/orbit/projects/projects/geocoding?group=none`);
    const card = page.locator(".board-list a", { hasText: "Warm the tile cache" }).first(); await card.scrollIntoViewIfNeeded();
    const here = await card.evaluate((e: Element) => e.closest<HTMLElement>("[data-column]")?.dataset.column), cols = await page.$$eval("[data-column]", (c: Element[]) => c.map((x) => (x as HTMLElement).dataset.column));
    const to = here === "todo" ? "doing" : "todo"; say("in:", here, "| columns:", cols, "| file:", await front(W));
    const a = (await card.boundingBox())!, b = (await page.locator(`[data-column="${to}"]`).first().boundingBox())!;
    await page.mouse.move(a.x + 10, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(a.x + 25, a.y + a.height / 2 + 8, { steps: 5 }); await page.waitForTimeout(500);
    await page.mouse.move(b.x + b.width / 2, b.y + 90, { steps: 25 }); await page.waitForTimeout(800); if (n === 0) await frame("record-drag"); await page.mouse.up(); await page.waitForTimeout(12_000);
    say(`dragged to ${to}; file:`, await front(W), "| page:", (await main()).slice(0, 220));
  }
});
// A wide screen opens the form from the bar; a narrow one lists the issues instead, each with a button.
for (const [where, width, start, due] of [["its bar, 1400 wide", 1400, "2026-12-21", "2026-12-30"], ["its button, 390 wide", 390, "2026-12-22", "2026-12-31"]] as const) await step("R14: an issue's dates from " + where, async () => {
  await page.setViewportSize({ width, height: 1000 }); await page.goto(`${B}/geo/orbit/projects/board?view=roadmap`);
  const b = page.locator('button[popovertarget][aria-label*="Rate-limit"]:visible').first(); say("offered:", await b.count(), await b.getAttribute("aria-label"));
  const id = await b.getAttribute("popovertarget"), was = await front("projects/geocoding/issues/rate-limit.md"); await b.scrollIntoViewIfNeeded(); await b.click();
  await page.locator(`#${id} input[name=start]`).fill(start); await page.locator(`#${id} input[name=due]`).fill(due); await frame("record-dates-" + width);
  await page.locator(`#${id} button.btn-primary`).click(); await page.waitForTimeout(12_000); say("before:", was, "after:", await front("projects/geocoding/issues/rate-limit.md"), "| page:", (await main()).slice(0, 200));
});
await page.setViewportSize({ width: 1400, height: 1000 });
await step("R21: show_project", async () => { await call("show_project", { repo: "geo/orbit", project: "projects/geocoding" }); });
await step("X1: decisions", async () => {
  const l = await mcp("tools/list", {}, 2); say("tools with ask or decide in the name:", l.result.tools.map((t: any) => t.name).filter((n: string) => /ask|decid|decision/i.test(n))); await call("ask_decision", { repo: "geo/orbit", question: "Which?" });
  await page.goto(`${B}/geo/orbit`); say("Open questions on the Overview:", (await main()).match(/Open questions.{0,160}/)?.[0]);
});
await step("X2: Standing", async () => { for (const path of ["/geo/orbit/standing", "/geo/atlas/standing"]) { const r = await page.goto(B + path); say(path, r?.status(), page.url().replace(B, ""), (await main()).slice(0, 120)); } });
await browser.close();
