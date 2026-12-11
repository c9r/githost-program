// Reference screens for the PR page study, through capture() only (screencast frames). Closes the browser.
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import { capture, captures, settle } from "../tests/ui/shoot.mjs";
const out = process.argv[2];
const SHOTS = [
  ["gitlab-mr", "https://gitlab.com/gitlab-org/gitlab/-/merge_requests/150000", 1440, 900],
  ["linear-docs", "https://linear.app/docs/editing-issues", 1440, 900],
];
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
try {
  for (const [id, url, w, h] of SHOTS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: "light" });
    const page = await ctx.newPage();
    page.screenshot = async () => { throw new Error("no screenshots"); };
    try {
      await page.goto(url, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(2500);
      await settle(page);
      writeFileSync(`${out}/${id}.png`, await capture(page));
      for (const k of [2]) { await page.mouse.wheel(0, 800); await page.waitForTimeout(1800); try { writeFileSync(`${out}/${id}-${k}.png`, await capture(page)); } catch (e) { console.error("skip", id, k, e.message); } }
      console.error("ok", id, page.url());
    } catch (e) { console.error("fail", id, e.message); }
    await ctx.close();
  }
} finally { await browser.close(); console.error(`${captures.n} captures, browser closed`); }
