// Look at /docs pages: viewport frames (screencast, never screenshots) at 1440 and 390, light and dark.
//   node look.ts <base> <out dir> <path>... [--full]
import { chromium } from "playwright-core";
import { writeFileSync, mkdirSync } from "node:fs";
const shoot = await import(new URL("../../../../githost/tests/ui/shoot.mjs", import.meta.url).href);
const [base, out, ...rest] = process.argv.slice(2);
const full = rest.includes("--full");
const paths = rest.filter((p) => !p.startsWith("--"));
mkdirSync(out!, { recursive: true });
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
for (const width of [1440, 390])
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const buf = full ? await shoot.fullShot(page) : await shoot.capture(page);
      const name = `${p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "docs"}.${scheme}.${width}.png`;
      writeFileSync(`${out}/${name}`, buf);
      console.log(name);
    }
    await ctx.close();
  }
await browser.close();
