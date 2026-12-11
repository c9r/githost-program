// Round 3 study batch (design-signal, not for main). Run ONCE, by hand, only when lead clears
// captures: CRAFTED_HOOK=$PWD/scripts/crafted-batch.mjs CRAFTED_OUT=<dir> node scripts/crafted-shots.mjs --shoot --only none
// One capture per page (viewport set to the page's height, no strips), 2x crops of dense rows as
// clips from the same loads, then the browser is closed. Budget: 24 pages + 12 dense crops +
// 4 name-at-12px checks + 8 state clips = 48 captures.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const FACES = (process.env.CRAFTED_FACES ?? "a,c").split(",");
const WIDTHS = (process.env.CRAFTED_WIDTHS ?? "1440,390").split(",").map(Number);

export default async function ({ BASE, session, seed }) {
  // Lead's rule (2026-12-11): only design-gate's exported screencast capture() may take pictures;
  // never page.screenshot / Page.captureScreenshot / full page. This batch must be ported to it
  // (and the host's warm-up fullPage shot dropped) before it can run.
  throw new Error("crafted-batch: not ported to design-gate's capture() yet; do not run");
  const out = process.env.CRAFTED_OUT;
  mkdirSync(join(out, "dense"), { recursive: true });
  mkdirSync(join(out, "states"), { recursive: true });
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  let n = 0;
  const PR = `/acceptance/atlas/pull/${seed.pulls.diacritics}`;
  const GATED = `/acceptance/atlas/pull/${seed.pulls.gated}`;
  const pages = [["pull-branch", PR], ["pull-files", `${PR}/files`], ["needs-you", "/"]];
  // Dense rows, cropped at 2x from the 1440 loads: the Lately list, the timeline, Overview rows.
  const dense = { "needs-you": [[".lately", "lately"], [".overview tbody:nth-of-type(2)", "overview-rows"]], "pull-branch": [["ol.tl", "timeline"]] };
  const sep = (p) => (p.includes("?") ? "&" : "?");
  try {
    for (const face of FACES) {
      for (const theme of ["light", "dark"]) {
        for (const width of WIDTHS) {
          const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: width === 1440 ? 2 : 1, colorScheme: theme });
          await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
          const page = await ctx.newPage();
          for (const [id, path] of pages) {
            await page.setViewportSize({ width, height: 900 });
            await page.goto(`${BASE}${path}${sep(path)}s=${face}`, { waitUntil: "load" });
            await page.evaluate(() => document.fonts.ready);
            const h = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
            await page.setViewportSize({ width, height: h });
            await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
            // The page at 1x even when the context is 2x (scale: "css").
            await page.screenshot({ path: join(out, `${face}.${id}.${theme}.${width}.png`), animations: "disabled", caret: "hide", scale: "css" });
            n++;
            if (width === 1440) for (const [sel, name] of dense[id] ?? []) {
              const b = await page.locator(sel).first().boundingBox();
              if (!b) continue;
              await page.screenshot({ path: join(out, "dense", `${face}.${name}.${theme}.png`), clip: { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: Math.min(760, b.width + 16), height: Math.min(520, b.height + 16) }, animations: "disabled" });
              n++;
            }
            // Lead's check: do people's names (Recursive Casual) still read as names at 12px meta size,
            // at 1x? The Lately list, set at 12px for this one capture (labeled as a test, not a page).
            if (id === "needs-you" && width === 1440) {
              await page.addStyleTag({ content: ".lately { font-size: 12px !important; } .lately .who { font-size: 12px; }" });
              const b = await page.locator(".lately").first().boundingBox();
              await page.screenshot({ path: join(out, "dense", `${face}.names-at-12px.${theme}.1x.png`), clip: { x: b.x - 8, y: b.y - 8, width: Math.min(760, b.width + 16), height: Math.min(360, b.height + 16) }, scale: "css", animations: "disabled" });
              n++;
            }
          }
          await ctx.close();
        }
      }
    }
    n += await states(browser, BASE, session, PR, GATED, join(out, "states"), FACES[0]);
  } finally {
    await browser.close().catch(() => {});
  }
  console.error(`${n} captures in ${out}; browser closed`);
}

// State clips at 2x in the first face, both themes, from one load of the PR and one of the gated PR.
async function states(browser, BASE, session, PR, GATED, out, face) {
  let n = 0;
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: theme });
    await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
    const page = await ctx.newPage();
    const clip = async (sel, name, pad = 8) => {
      const el = page.locator(sel).first();
      await el.scrollIntoViewIfNeeded();
      const b = await el.boundingBox();
      await page.screenshot({ path: join(out, `${theme}-${name}.png`), clip: { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: Math.min(1440, b.width + 2 * pad), height: b.height + 2 * pad } });
      n++;
    };
    await page.goto(`${BASE}${PR}?s=${face}`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => document.addEventListener("click", (e) => { if (e.target?.closest?.("button, a")) e.preventDefault(); }, true));
    // The decision: one tile hovered, then chosen with its key (F), focus showing.
    await page.hover(".review-form .rf-choice:nth-child(2)");
    await page.keyboard.press("f");
    await clip(".review-form", "decision-chosen-hover-focus", 10);
    // The header with a section focused by keyboard.
    await page.keyboard.press("Shift");
    await page.locator("nav.sections li:nth-child(1) a").focus();
    await clip(".app-header", "header-focus", 0);
    // The primary button, focused.
    await page.locator("form .btn-primary").last().focus();
    await clip("form .btn-primary >> nth=-1", "button-focus", 10);
    await page.goto(`${BASE}${GATED}?s=${face}`, { waitUntil: "load" });
    await clip(".merge-box", "merge-blocked", 10);
    await ctx.close();
  }
  return n;
}
