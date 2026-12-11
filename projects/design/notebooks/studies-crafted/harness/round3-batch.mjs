// Round 3 study batch (design-signal, not for main). Run ONCE, by hand, only when design-lead names
// the time:
//   CRAFTED_HOOK=$PWD/scripts/crafted-batch.mjs CRAFTED_OUT=<dir> node scripts/crafted-shots.mjs --shoot --only none
// Every image goes through design-gate's screencast capture() (tests/ui/shoot.mjs on main at 4e15a0e2;
// tests/ui/shoot.mjs from proposal/design-gate/7 @ 60d275cb: clips, and 2x regions in tiles).
// A file already in CRAFTED_OUT is kept and not taken again (batch 1 stopped at 9; this resumes). page.screenshot is disabled on
// every page this batch opens, so capture()'s screenshot fallback stops the batch instead of taking
// one. The browser is closed on every path.
//
// Budget, 30 captures (hard stop at CRAFTED_BUDGET; revision 2, face c only):
//   14 for 12 pages at 1x: Overview, PR conversation, Files × light, dark × 1440, 390 (Files at
//      390 is two strips).
//    2 the study sheet (/-/study-warm) at 1440, light and dark.
//   10 dense rows at 2x: Lately, Overview rows, the PR timeline, the PR head with the decision row,
//      and the row of githost's icons (lead: show the octagon / no-curve cut at 2x).
//    2 states at 2x: the decision chosen with F (the note and the named submit open).
//    2 githost's icon rows at 1x on the study sheet (lead, pin-up 2 read).
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { PNG } from "pngjs";
import { capture, captures, fullShot, settle } from "../tests/ui/shoot.mjs";

const FACES = [""];
const WIDTHS = (process.env.CRAFTED_WIDTHS ?? "1440,390").split(",").map(Number);
const THEMES = (process.env.CRAFTED_THEMES ?? "light,dark").split(",");
const BUDGET = Number(process.env.CRAFTED_BUDGET ?? 50);
const DENSE = { "needs-you": [['section[aria-labelledby="since-h"] ul.list', "lately"], [['section[aria-labelledby="ready-h"]', 'section[aria-labelledby="motion-h"]'], "overview-rows"]], "pull-branch": [["ol.tl", "timeline"], [[".pull-header", ".review-form"], "pr-head"]], study: [[[".iconrow"], "icons"]] };

export default async function ({ BASE, session, seed }) {
  const out = process.env.CRAFTED_OUT;
  if (!out) throw new Error("set CRAFTED_OUT");
  for (const d of ["", "dense", "states"]) mkdirSync(join(out, d), { recursive: true });
  const PR = `/acceptance/atlas/pull/${seed.pulls.diacritics}`;
  const GATED = `/acceptance/atlas/pull/${seed.pulls.gated}`;
  const ALL = [["needs-you", "/"], ["pull-branch", PR], ["pull-files", `${PR}/files`], ["study", "/-/study-warm"]];
  // A revision reshoot names its pages (CRAFTED_PAGES) and may skip the dense crops and states.
  const only = process.env.CRAFTED_PAGES?.split(",");
  const PAGES = only ? ALL.filter(([id]) => only.includes(id)) : ALL;
  const extras = !process.env.CRAFTED_NO_EXTRAS;
  const url = (path) => `${BASE}${path}`;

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
    // An element's box (or the union of several), viewport-relative after scrolling it into view,
    // padded and kept in the viewport.
    const boxOf = async (page, sel, pad, maxH = 560, maxW = 780) => {
      const sels = Array.isArray(sel) ? sel : [sel];
      const first = page.locator(sels[0]).first();
      if (!(await first.count())) return null;
      await first.scrollIntoViewIfNeeded();
      await settle(page);
      const bs = [];
      for (const q of sels) { const b = await page.locator(q).first().boundingBox(); if (b) bs.push(b); }
      if (!bs.length) return null;
      const b = { x: Math.min(...bs.map((q) => q.x)), y: Math.min(...bs.map((q) => q.y)) };
      b.width = Math.max(...bs.map((q) => q.x + q.width)) - b.x;
      b.height = Math.max(...bs.map((q) => q.y + q.height)) - b.y;
      const vp = page.viewportSize();
      const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad);
      return { x, y, width: Math.min(vp.width - x, b.width + 2 * pad, maxW), height: Math.min(vp.height - y, b.height + 2 * pad, maxH) };
    };

    for (const face of FACES) for (const theme of THEMES) {
      // Pages at 1x, one capture each.
      for (const width of WIDTHS) {
        const ctx = await context({ viewport: { width, height: 900 }, deviceScaleFactor: 1, colorScheme: theme });
        for (const [id, path] of PAGES) {
          if (id === "study" && width !== 1440) continue;
          const page = await open(ctx, path, face);
          const h = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
          const strips = h > 4000 ? 2 : 1;
          await page.setViewportSize({ width, height: Math.ceil(h / strips) });
          await settle(page);
          // Overflow check (DOM only): the page's width, and any element whose box passes the viewport's right edge.
          const over = await page.evaluate(() => { const W = document.documentElement.clientWidth; const out = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 0.5 && !e.closest("[style*=overflow], .table-scroll, pre, table.code, .diff, .tabs, nav"); }).slice(0, 8).map((e) => `${e.tagName.toLowerCase()}.${[...e.classList].join(".")}`); return { sw: document.documentElement.scrollWidth, W, out }; });
          console.error(`OVERFLOW ${id}.${theme}.${width}: scrollWidth ${over.sw} / ${over.W}${over.out.length ? ` passing: ${over.out.join(", ")}` : " none"}`);
          const png = await save(page, `${id}.${theme}.${width}.png`, {}, { strips });
          if (png && strips === 1) tiled(png, 900, `${id}.${theme}.${width}`);
          if (id === "study" && width === 1440) {
            // Lead: githost's icons at 1x, as they render in the pages (the 16px row).
            const clip = await boxOf(page, ".iconrow", 4, 200, 1280);
            if (clip) await save(page, `dense/icons.${theme}.1x.png`, { clip });
          }
          await page.close();
        }
        await ctx.close();
      }
      if (!extras) continue;
      // Dense rows at 2x.
      const ctx = await context({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: theme });
      for (const [id, path] of PAGES) {
        if (!DENSE[id]) continue;
        const page = await open(ctx, path, face);
        for (const [sel, name] of DENSE[id]) {
          const clip = await boxOf(page, sel, 8, 560, Array.isArray(sel) ? 1280 : 780);
          if (clip) await save(page, `dense/${name}.${theme}.2x.png`, { clip });
          else console.error(`skip dense ${name}: ${sel} not found`);
        }
        await page.close();
      }
      await ctx.close();
    }

    // States at 2x, in the first face, from one load of the PR and one of the gated PR per theme.
    const face = FACES[0];
    if (extras) for (const theme of THEMES) {
      const ctx = await context({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: theme });
      const page = await open(ctx, PR, face);
      await page.evaluate(() => document.addEventListener("click", (e) => { if (e.target?.closest?.("button, a")) e.preventDefault(); }, true));
      await page.locator(".review-form").scrollIntoViewIfNeeded();
      await page.hover(".review-form .rf-choice:nth-child(2)");
      await page.keyboard.press("f");
      let clip = await boxOf(page, ".review-form", 10, 560, 1280);
      if (clip) await save(page, `states/${theme}-decision-chosen-hover-focus.png`, { clip });
      await page.close();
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
