// P13's slice heading as a menu, in WebKit: `VIEW` is a view of the items recheck Project saved with a slice by
// Status (recheck-move.ts makes one and prints its number). Needs PLAYWRIGHT_BROWSERS_PATH where WebKit is, or
// WEBKIT_RUN, a WebKit build's pw_run.sh.
import { readFileSync } from "node:fs";
import { say, seed, tmp, B, OWNER } from "./lib.ts";
const { webkit } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const it = JSON.parse(readFileSync(`${tmp}/recheck.json`, "utf8")).items;
const browser = await webkit.launch(process.env.WEBKIT_RUN ? { executablePath: process.env.WEBKIT_RUN } : {});
const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
await ctx.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
const page = await ctx.newPage(); page.setDefaultTimeout(60_000);
page.on("pageerror", (e: Error) => say("PAGEERROR", e.message));
const at = `${B}/orgs/${OWNER}/projects/${it.number}/views/${process.env.VIEW}`;
const menu = async () => { await page.locator(".pj-slice summary").first().click(); await page.waitForTimeout(500); return page.$$eval(".pj-slice-menu a", (a: Element[]) => a.map((x) => ((x as HTMLElement).checkVisibility() ? "" : "(hidden) ") + (x.getAttribute("aria-current") ? "✓ " : "") + (x as HTMLElement).innerText.trim())); };
const step = async (what: string, f: () => Promise<void>) => { say(`\n== ${what}`); try { await f(); } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); } };
await step(`P13 in WebKit ${browser.version()}: the slice heading's menu`, async () => {
  await page.goto(at);
  say("heading:", (await page.locator(".pj-slice summary").first().innerText()).trim(), "| menu:", JSON.stringify(await menu()));
  await page.screenshot({ path: `${tmp}/frames/move-slice-webkit.png` });
  await Promise.all([page.waitForNavigation(), page.locator(".pj-slice-menu a", { hasText: "Priority" }).first().click()]);
  say("chose Priority: url", page.url().split("?")[1], "| heading:", (await page.locator(".pj-slice summary").first().innerText()).trim());
  await menu(); await Promise.all([page.waitForNavigation(), page.locator(".pj-slice-menu a", { hasText: "No slice" }).first().click()]);
  say("No slice: url", page.url().split("?")[1], "| panel shown:", await page.locator(".pj-slice").count());
  await page.goto(at); await menu(); await page.keyboard.press("Escape"); await page.waitForTimeout(300);
  say("Escape closes it:", !(await page.locator(".pj-slice-menu").isVisible()));
});
await browser.close();
