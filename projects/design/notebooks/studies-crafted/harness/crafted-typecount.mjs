// DOM only (no captures): per view, the text runs at weight 600+, at 700+, and the distinct font sizes.
// A "run" is an element with its own visible, non-empty text (not sr-only). CRAFTED_TAG names the output.
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
export default async function ({ BASE, session, seed }) {
  const PR = `/acceptance/atlas/pull/${seed.pulls.diacritics}`;
  const views = [["needs-you", "/"], ["pull-branch", PR]];
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  const out = {};
  try {
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: "light" });
      await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
      for (const [id, path] of views) {
        const page = await ctx.newPage();
        page.screenshot = async () => { throw new Error("no screenshots"); };
        await page.goto(BASE + path, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        out[`${id}.${width}`] = await page.evaluate(() => {
          const runs = [];
          for (const el of document.querySelectorAll("body *")) {
            const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" ");
            if (!own) continue;
            const cs = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height || cs.visibility === "hidden" || cs.display === "none" || el.closest(".sr-only") || (r.width <= 1 && r.height <= 1)) continue;
            if (el.closest("[hidden], details:not([open]) > :not(summary)")) continue;
            runs.push({ w: Number(cs.fontWeight), s: parseFloat(cs.fontSize), t: own.slice(0, 40), sel: `${el.tagName.toLowerCase()}${el.classList.length ? "." + [...el.classList].slice(0, 2).join(".") : ""}` });
          }
          const sizes = {};
          for (const r of runs) sizes[r.s] = (sizes[r.s] ?? 0) + 1;
          const heavy = runs.filter((r) => r.w >= 600);
          return { runs: runs.length, w600: heavy.length, w700: runs.filter((r) => r.w >= 700).length, sizes, heavy: heavy.map((r) => `${r.w} ${r.s} ${r.sel} «${r.t}»`) };
        });
        await page.close();
      }
      await ctx.close();
    }
  } finally { await browser.close(); }
  writeFileSync(process.env.CRAFTED_OUT, JSON.stringify(out, null, 1));
  for (const [k, v] of Object.entries(out)) console.error(`TYPE ${k}: runs ${v.runs}, 600+ ${v.w600}, 700+ ${v.w700}, sizes ${JSON.stringify(v.sizes)}`);
}
