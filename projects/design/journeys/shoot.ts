// Shoots the drawn journeys: node shoot.ts <dir> [engine]. Full page at 1440 light and 390 dark, from setContent (no network wait).
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const req = createRequire(resolve(process.env.TOOLS ?? ".", "package.json"));
const { chromium, webkit } = req("playwright-core") as typeof import("playwright-core");
const [dir = ".", engine = "chromium"] = process.argv.slice(2);
const b = await (engine === "webkit" ? webkit : chromium).connect(process.env.GITHOST_PLAYWRIGHT ?? "", { headers: { "x-playwright-browser": engine } });
for (const f of readdirSync(dir).filter((f) => f.endsWith(".html"))) {
  for (const [w, scheme] of [[1440, "light"], [390, "dark"]] as const) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme });
    const p = await ctx.newPage();
    await p.setContent(readFileSync(join(dir, f), "utf8"), { waitUntil: "load" });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: join(dir, f.replace(".html", `.${w}.${engine}.png`)), fullPage: true });
    console.log(f, w, scheme, "overflow", over);
    await ctx.close();
  }
}
await b.close();
