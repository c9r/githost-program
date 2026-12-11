// Round 3 study batch (design-signal, not for main). Run ONCE, by hand, only when design-lead names
// the time:
//   CRAFTED_HOOK=$PWD/scripts/crafted-batch.mjs CRAFTED_OUT=<dir> node scripts/crafted-shots.mjs --shoot --only none
// Every image goes through design-gate's screencast capture() (tests/ui/shoot-clip.mjs is
// tests/ui/shoot.mjs from proposal/design-gate/7 @ 60d275cb: clips, and 2x regions in tiles).
// A file already in CRAFTED_OUT is kept and not taken again (batch 1 stopped at 9; this resumes). page.screenshot is disabled on
// every page this batch opens, so capture()'s screenshot fallback stops the batch instead of taking
// one. The browser is closed on every path.
//
// Budget, 46 captures (hard stop at CRAFTED_BUDGET, default 50). The names-at-12px check went with
// Casual names (revision d19e1159); batch 1's frames predate the revision and are not kept.
//   28 captures for 24 pages at 1x: faces a and c × Overview, PR conversation, Files × light, dark ×
//      1440, 390. One capture each, the viewport set to the page's height; a page over 4000px (the
//      Files tab at 390, ~4400) is two screencast strips through fullShot(), the viewport half its height.
//   12 dense rows at 2x: Lately, Overview rows, the PR timeline, per face and theme.
//    6 states at 2x, face a, light and dark: the decision (hovered, chosen with F), the header
//      focused, the merge box blocked. (The focused button was cut for the strips; the focus ring
//      shows in the decision and the header.)
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import { capture, captures, fullShot, settle } from "../tests/ui/shoot-clip.mjs";

const FACES = (process.env.CRAFTED_FACES ?? "a,c").split(",");
const WIDTHS = (process.env.CRAFTED_WIDTHS ?? "1440,390").split(",").map(Number);
const THEMES = ["light", "dark"];
const BUDGET = Number(process.env.CRAFTED_BUDGET ?? 50);
const DENSE = { "needs-you": [[".lately", "lately"], [".overview tbody:nth-of-type(2)", "overview-rows"]], "pull-branch": [["ol.tl", "timeline"]] };

export default async function ({ BASE, session, seed }) {
  const out = process.env.CRAFTED_OUT;
  if (!out) throw new Error("set CRAFTED_OUT");
  for (const d of ["", "dense", "states"]) mkdirSync(join(out, d), { recursive: true });
  const PR = `/acceptance/atlas/pull/${seed.pulls.diacritics}`;
  const GATED = `/acceptance/atlas/pull/${seed.pulls.gated}`;
  const PAGES = [["needs-you", "/"], ["pull-branch", PR], ["pull-files", `${PR}/files`]];
  const url = (path, face) => `${BASE}${path}${path.includes("?") ? "&" : "?"}s=${face}`;

  // Lead names the slot: no connection before CRAFTED_NOT_BEFORE (one wait, then one connection).
  const notBefore = Date.parse(process.env.CRAFTED_NOT_BEFORE ?? "") - Date.now();
  if (notBefore > 0) { console.error(`waiting ${Math.round(notBefore / 1000)} s for the slot`); await new Promise((r) => setTimeout(r, notBefore)); }
  console.error(`connecting at ${new Date().toISOString()}`);
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  const log = [];
  try {
    const context = async (o) => {
      const ctx = await browser.newContext({ reducedMotion: "reduce", ...o });
      await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
      return ctx;
    };
    const open = async (ctx, path, face) => {
      const page = await ctx.newPage();
      page.screenshot = async () => { throw new Error("capture() fell back to a screenshot; batch stopped"); };
      await page.goto(url(path, face), { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.mouse.move(1, 1);
      await settle(page);
      return page;
    };
    const save = async (page, file, opts, { strips = 1 } = {}) => {
      if (existsSync(join(out, file))) { console.error(`kept ${file}`); return null; }
      if (captures.n + strips > BUDGET) throw new Error(`budget of ${BUDGET} captures reached`);
      const png = strips > 1 ? await fullShot(page) : await capture(page, opts);
      writeFileSync(join(out, file), png);
      log.push(file);
      return png;
    };
    // An element's box, viewport-relative after scrolling it into view, padded and kept in the viewport.
    const boxOf = async (page, sel, pad, maxH = 560) => {
      const el = page.locator(sel).first();
      if (!(await el.count())) return null;
      await el.scrollIntoViewIfNeeded();
      await settle(page);
      const b = await el.boundingBox();
      if (!b) return null;
      const vp = page.viewportSize();
      const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad);
      return { x, y, width: Math.min(vp.width - x, b.width + 2 * pad, 780), height: Math.min(vp.height - y, b.height + 2 * pad, maxH) };
    };

    for (const face of FACES) for (const theme of THEMES) {
      // Pages at 1x, one capture each.
      for (const width of WIDTHS) {
        const ctx = await context({ viewport: { width, height: 900 }, deviceScaleFactor: 1, colorScheme: theme });
        for (const [id, path] of PAGES) {
          const page = await open(ctx, path, face);
          const h = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
          const strips = h > 4000 ? 2 : 1;
          await page.setViewportSize({ width, height: Math.ceil(h / strips) });
          await settle(page);
          const png = await save(page, `${face}.${id}.${theme}.${width}.png`, {}, { strips });
          if (png && strips === 1) tiled(png, 900, `${face}.${id}.${theme}.${width}`);
          await page.close();
        }
        await ctx.close();
      }
      // Dense rows at 2x.
      const ctx = await context({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: theme });
      for (const [id, path] of PAGES) {
        if (!DENSE[id]) continue;
        const page = await open(ctx, path, face);
        for (const [sel, name] of DENSE[id]) {
          const clip = await boxOf(page, sel, 8);
          if (clip) await save(page, `dense/${face}.${name}.${theme}.2x.png`, { clip });
          else console.error(`skip dense ${name}: ${sel} not found`);
        }
        await page.close();
      }
      await ctx.close();
    }

    // States at 2x, in the first face, from one load of the PR and one of the gated PR per theme.
    const face = FACES[0];
    for (const theme of THEMES) {
      const ctx = await context({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: theme });
      const page = await open(ctx, PR, face);
      await page.evaluate(() => document.addEventListener("click", (e) => { if (e.target?.closest?.("button, a")) e.preventDefault(); }, true));
      await page.locator(".review-form").scrollIntoViewIfNeeded();
      await page.hover(".review-form .rf-choice:nth-child(2)");
      await page.keyboard.press("f");
      let clip = await boxOf(page, ".review-form", 10);
      if (clip) await save(page, `states/${theme}-decision-chosen-hover-focus.png`, { clip });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.keyboard.press("Shift");
      await page.locator("nav.sections li:nth-child(1) a").focus();
      clip = await boxOf(page, ".app-header", 0);
      if (clip) await save(page, `states/${theme}-header-focus.png`, { clip });
      await page.close();
      const gated = await open(ctx, GATED, face);
      clip = await boxOf(gated, ".merge-box", 10);
      if (clip) await save(gated, `states/${theme}-merge-blocked.png`, { clip });
      await gated.close();
      await ctx.close();
    }
  } finally {
    await browser.close().catch(() => {});
    writeFileSync(join(out, "captures.txt"), `${captures.n} captures (${captures.screenshots} screenshot fallbacks), browser closed\n${log.join("\n")}\n`);
    console.error(`${captures.n} captures (${captures.screenshots} screenshot fallbacks) in ${out}; browser closed`);
  }
}

// A tall frame that tiles repeats its first window-height further down, row for row. A real page
// never repeats a 900px band exactly; if this one does, stop rather than trust it.
function tiled(buf, band, name) {
  const img = PNG.sync.read(buf);
  const rowBytes = img.width * 4;
  if (img.height < 2 * band) return;
  const a = img.data.subarray(0, band * rowBytes), b = img.data.subarray(band * rowBytes, 2 * band * rowBytes);
  if (Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0) throw new Error(`${name}: the frame tiles (rows 0–${band} repeat); batch stopped`);
}
