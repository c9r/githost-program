// scrollWidth - viewport at many widths, both engines, motion on and off. usage: node widths.ts <url> [css]
import { createRequire } from "node:module";
const tmp = process.env.TMPDIR!;
const { chromium } = createRequire(tmp + "/pw/")(tmp + "/pw/node_modules/playwright-core");
const { webkit } = createRequire(tmp + "/pw-webkit/")(tmp + "/pw-webkit/node_modules/playwright-core");
const [url, css] = process.argv.slice(2);
let bad = 0, n = 0;
for (const engine of ["webkit", "chromium"]) {
  const b = engine === "webkit" ? await webkit.connect(process.env.PROGRAM_WEBKIT) : await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  for (const motion of ["no-preference", "reduce"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: motion });
    const p = await ctx.newPage();
    await p.goto(url!, { waitUntil: "networkidle" });
    if (css) await p.addStyleTag({ content: css });
    for (const w of [320, 360, 375, 390, 412, 430, 600, 767, 768, 820, 900, 1000, 1023, 1024, 1100, 1194, 1280, 1366, 1440, 1728, 1920]) {
      await p.setViewportSize({ width: w, height: 844 });
      await p.waitForTimeout(80);
      const r = await p.evaluate(() => {
        const d = document.documentElement, rel = document.querySelector(".relay"), you = document.querySelector(".you"), se = document.querySelector(".at-se .ask-say");
        const y = you?.getBoundingClientRect(), s = se?.getBoundingClientRect();
        return { over: d.scrollWidth - d.clientWidth, relay: Math.round(rel?.getBoundingClientRect().height ?? 0), hit: y && s ? !(s.left >= y.right || s.right <= y.left || s.top >= y.bottom || s.bottom <= y.top) : null };
      });
      n++;
      if (r.over > 0 || r.hit) { bad++; console.log(engine, motion, w, JSON.stringify(r)); }
    }
    if (motion === "reduce") { await p.setViewportSize({ width: 390, height: 844 }); console.log(engine, "code", await p.evaluate(() => { const c = [...document.querySelectorAll("p code")].find((e) => e.textContent === ".githost/register.ts"); const s = getComputedStyle(c!); const ps = getComputedStyle(c!.parentElement!); return [s.whiteSpace, s.overflowWrap, s.wordBreak, ps.textWrap, c!.getClientRects().length]; })); }
    await ctx.close();
  }
  await b.close();
}
console.log(`${bad} bad of ${n}`);
