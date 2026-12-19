// P13's slice heading as a menu, in WebKit: `VIEW` is a view of the items recheck Project saved with a slice by
// Status (recheck-move.ts makes one and prints its number). It connects to PROGRAM_WEBKIT, the platform's WebKit,
// with PLAYWRIGHT_CORE at the version PROGRAM_WEBKIT_PLAYWRIGHT names; without it, it launches WebKit itself
// (WEBKIT_RUN, a WebKit build's pw_run.sh, if given).
import { readFileSync } from "node:fs";
import { say, seed, tmp, B, OWNER } from "./lib.ts";
const { webkit } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");
const it = JSON.parse(readFileSync(`${tmp}/recheck.json`, "utf8")).items;
// The endpoint's address holds a credential: an error from it isn't passed on.
const browser = process.env.PROGRAM_WEBKIT
  ? await webkit.connect(process.env.PROGRAM_WEBKIT, { timeout: 120_000 }).catch(() => { throw new Error("the WebKit endpoint refused or didn't answer"); })
  : await webkit.launch(process.env.WEBKIT_RUN ? { executablePath: process.env.WEBKIT_RUN } : {});
// Taps, not clicks: headless WebKit on macOS sends a mouse click far from where it's aimed (a Playwright bug), but a
// tap lands. Hover and mouse-only events are Chrome's to check.
const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, hasTouch: true });
await ctx.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
const page = await ctx.newPage(); page.setDefaultTimeout(60_000);
page.on("pageerror", (e: Error) => say("PAGEERROR", e.message));
const at = `${B}/orgs/${OWNER}/projects/${it.number}/views/${process.env.VIEW}`;
const items = () => page.$$eval(".pj-slice-menu a", (a: Element[]) => a.map((x) => ((x as HTMLElement).checkVisibility() ? "" : "(hidden) ") + (x.getAttribute("aria-current") ? "✓ " : "") + (x as HTMLElement).innerText.trim()));
const tapped = async () => { await page.locator(".pj-slice .menu-btn").first().tap(); await page.waitForTimeout(500); return items(); };
const menu = async () => { await page.locator(".pj-slice .menu-btn").first().focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(500); return page.$$eval(".pj-slice-menu a", (a: Element[]) => a.map((x) => ((x as HTMLElement).checkVisibility() ? "" : "(hidden) ") + (x.getAttribute("aria-current") ? "✓ " : "") + (x as HTMLElement).innerText.trim())); };
const step = async (what: string, f: () => Promise<void>) => { say(`\n== ${what}`); try { await f(); } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); } };
await step(`P13 in WebKit ${browser.version()}: the slice heading's menu`, async () => {
  await page.goto(at);
  say("heading:", (await page.locator(".pj-slice .menu-btn").first().innerText()).trim(), "| menu:", JSON.stringify(await menu()));
  await page.screenshot({ path: `${tmp}/frames/move-slice-webkit.png` });
  await page.locator(".pj-slice-menu a", { hasText: "Priority" }).first().focus(); await Promise.all([page.waitForNavigation(), page.keyboard.press("Enter")]);
  say("chose Priority: url", page.url().split("?")[1], "| heading:", (await page.locator(".pj-slice .menu-btn").first().innerText()).trim());
  say("menu now:", JSON.stringify(await menu()));
  await page.locator(".pj-slice-menu a", { hasText: "No slice" }).first().focus(); await Promise.all([page.waitForNavigation(), page.keyboard.press("Enter")]);
  say("No slice: url", page.url().split("?")[1], "| panel shown:", await page.locator(".pj-slice").count());
  await page.goto(at); await menu(); await page.keyboard.press("Escape"); await page.waitForTimeout(300);
  say("Escape closes it:", !(await page.locator(".pj-slice-menu").isVisible()));
});
await step(`P13 in WebKit ${browser.version()}: the same menu by taps`, async () => {
  await page.goto(at); say("tapped open:", JSON.stringify(await tapped()));
  await Promise.all([page.waitForNavigation(), page.locator(".pj-slice-menu a", { hasText: "Priority" }).first().tap()]);
  say("tapped Priority: url", page.url().split("?")[1], "| heading:", (await page.locator(".pj-slice .menu-btn").first().innerText()).trim());
  await tapped(); await Promise.all([page.waitForNavigation(), page.locator(".pj-slice-menu a", { hasText: "No slice" }).first().tap()]);
  say("tapped No slice: url", page.url().split("?")[1], "| panel shown:", await page.locator(".pj-slice").count());
  await page.goto(at); await tapped(); await page.locator("main h1, main").first().tap({ position: { x: 5, y: 5 } }); await page.waitForTimeout(400);
  say("a tap outside closes it:", !(await page.locator(".pj-slice-menu").isVisible()));
});
await browser.close();
