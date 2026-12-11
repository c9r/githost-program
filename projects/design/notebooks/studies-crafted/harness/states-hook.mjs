// Crafted states (design-signal, not for main): crops of every interaction state at 2x, both themes.
// Run: CRAFTED_HOOK=$PWD/scripts/crafted-hook.mjs CRAFTED_OUT=<dir> node scripts/crafted-shots.mjs --shoot
throw new Error("retired (round 1-2 study tool): page.screenshot is banned; lead 2026-12-11. Use design-gate's capture().");
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

export default async function ({ BASE, session, seed }) {
  const out = process.env.CRAFTED_OUT;
  mkdirSync(out, { recursive: true });
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  const PR = `/acceptance/atlas/pull/${seed.pulls.diacritics}`;
  const GATED = `/acceptance/atlas/pull/${seed.pulls.gated}`;
  const shots = [];
  const ctxFor = async (theme, width = 1440, reduced = false) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, colorScheme: theme, reducedMotion: reduced ? "reduce" : "no-preference" });
    await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
    return ctx;
  };
  const go = async (page, path) => {
    await page.goto(BASE + path, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(1, 899);
  };
  const shoot = async (page, sel, name, pad = 8) => {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    const b = await el.boundingBox();
    const vw = page.viewportSize().width;
    const clip = { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: Math.min(vw - Math.max(0, b.x - pad), b.width + 2 * pad), height: b.height + 2 * pad };
    const path = join(out, `${name}.png`);
    await page.screenshot({ path, clip, animations: "allow" });
    shots.push(name);
  };
  const resetPointer = async (page) => { await page.mouse.up().catch(() => {}); await page.mouse.move(1, 899); await page.evaluate(() => document.activeElement?.blur()); };
  const center = async (page, sel) => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

  for (const theme of ["dark", "light"]) {
    const ctx = await ctxFor(theme);
    const page = await ctx.newPage();
    const t = (n) => `${theme}-${n}`;

    // Header: rest, hover, keyboard focus, search focused.
    await go(page, PR);
    await shoot(page, ".app-header", t("header-rest"), 0);
    await page.hover('nav.sections a[href*="pull"], nav.sections li:nth-child(3) a');
    await shoot(page, ".app-header", t("header-hover-section"), 0);
    await resetPointer(page);
    await page.keyboard.press("Shift"); await page.locator("nav.sections li:nth-child(1) a").focus();
    await shoot(page, ".app-header", t("header-focus-section"), 0);
    await page.locator("#global-search").focus();
    await shoot(page, ".app-header", t("header-search-focus"), 0);
    await resetPointer(page);

    // Repo tabs and PR tabs: hover and focus.
    await page.hover('nav.underline-nav[aria-label="Pull request"] a:not([aria-current])');
    await shoot(page, 'nav.underline-nav[aria-label="Pull request"]', t("tabs-hover"), 6);
    await resetPointer(page);
    await page.keyboard.press("Shift"); await page.locator('nav.underline-nav[aria-label="Pull request"] a[aria-current]').focus();
    await shoot(page, 'nav.underline-nav[aria-label="Pull request"]', t("tabs-focus"), 6);
    await resetPointer(page);

    // The decision: rest, hover, pressed, ink drawing, ink set, keyboard (F), and the send key.
    const tile = '.review-form .rf-choice:nth-child(2)';
    await shoot(page, ".review-form", t("decision-rest"), 12);
    await page.hover(tile);
    await shoot(page, ".rf-choices", t("decision-hover"), 10);
    const [x, y] = await center(page, tile);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await shoot(page, ".rf-choices", t("decision-pressed"), 10);
    await page.mouse.up();
    await page.waitForTimeout(70);
    await shoot(page, ".rf-choices", t("decision-ink-drawing"), 10);
    await page.waitForTimeout(500);
    await page.mouse.move(1, 899);
    await shoot(page, ".review-form", t("decision-ink-set"), 12);
    await page.keyboard.press("f");
    await page.waitForTimeout(500);
    await shoot(page, ".review-form", t("decision-key-F-focus"), 12);
    await resetPointer(page);

    // Keycaps: rest, hover, pressed, focus, for the primary and a secondary.
    for (const [sel, name] of [[".composer .btn-primary, form .btn-primary", "btn-primary"], ['.btn:not(.btn-primary):not(.merge):has(.octicon)', "btn-secondary"]]) {
      await go(page, PR);
      await page.evaluate(() => document.addEventListener("click", (e) => e.preventDefault(), true));
      const s = page.locator(sel).last();
      const handle = await s.elementHandle();
      await handle.evaluate((el) => el.setAttribute("data-shot", "1"));
      const q = '[data-shot="1"]';
      await shoot(page, q, t(`${name}-1-rest`), 10);
      await page.hover(q);
      await shoot(page, q, t(`${name}-2-hover`), 10);
      const [bx, by] = await center(page, q);
      await page.mouse.move(bx, by);
      await page.mouse.down();
      await shoot(page, q, t(`${name}-3-pressed`), 10);
      await page.mouse.up().catch(() => {});
      await resetPointer(page);
      await page.keyboard.press("Shift"); await page.locator(q).focus();
      await shoot(page, q, t(`${name}-4-focus`), 10);
      await resetPointer(page);
    }

    // Merge box, blocked: a required check failing (the error state of the strongest object).
    await go(page, GATED);
    await shoot(page, ".merge-box", t("merge-blocked"), 12);

    // Files changed: a line number's "+" on hover, and the line comment form open.
    await go(page, `${PR}/files`);
    await page.hover("table.code tr.add td.ln a");
    await shoot(page, "table.code tr.add", t("diff-line-hover"), 2);
    await resetPointer(page);
    await go(page, `${PR}/files?line=0:RIGHT:6#f0-RIGHT6`);
    await shoot(page, "form.line-form", t("diff-comment-form"), 2);

    // Overview: the merge key rest, hover and pressed; a row hovered; the failure flash.
    await go(page, "/");
    await page.evaluate(() => document.addEventListener("click", (e) => e.preventDefault(), true));
    await shoot(page, ".overview tbody:first-of-type", t("overview-group"), 4);
    await page.hover(".overview .btn.merge");
    await shoot(page, ".overview tbody:first-of-type", t("overview-merge-hover"), 4);
    const [mx, my] = await center(page, ".overview .btn.merge");
    await page.mouse.move(mx, my);
    await page.mouse.down();
    await shoot(page, ".overview .btn.merge", t("overview-merge-pressed"), 10);
    await page.mouse.up().catch(() => {});
    await resetPointer(page);
    await go(page, "/?failed=%E2%80%9CCache%20lookups%20for%20an%20hour%E2%80%9D%3A%20The%20target%20branch%20moved%20while%20merging.%20Try%20again.");
    await shoot(page, ".flash, .notice", t("overview-error"), 8);
    await go(page, "/acceptance/atlas/issues?q=is%3Aissue+is%3Aopen+nothing-matches-this");
    await shoot(page, ".blankslate, .empty, .calm", t("empty-search"), 12).catch((e) => console.error("empty", e.message));
    await ctx.close();
  }
  // Last, as it changes state: mark everything seen, so Lately is empty.
  for (const theme of ["dark", "light"]) {
    const ctx = await ctxFor(theme);
    const page = await ctx.newPage();
    await go(page, "/");
    const b = page.locator('form[action="/seen"] button');
    if (await b.count()) { await b.click(); await page.waitForLoadState("load"); }
    await shoot(page, "section[aria-labelledby=since-h]", `${theme}-lately-empty`, 8);
    await ctx.close();
  }
  console.error(`${shots.length} state crops in ${out}`);
  await browser.close().catch(() => {});
}
