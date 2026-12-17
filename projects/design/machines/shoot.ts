// Shoots the drawn frames: node shoot.ts <dir> [engine]. Full page at 1440 and 390, each in light and dark, from setContent.
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const req = createRequire(resolve(process.env.TOOLS ?? ".", "package.json"));
const { chromium, webkit } = req("playwright-core") as typeof import("playwright-core");
const [dir = ".", engine = "chromium", only = ""] = process.argv.slice(2);
const b = await (engine === "webkit" ? webkit : chromium).connect(process.env.GITHOST_PLAYWRIGHT ?? "", { headers: { "x-playwright-browser": engine } });
for (const f of readdirSync(dir).filter((f) => f.endsWith(".html") && f.includes(only))) {
  for (const [w, scheme] of [[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]] as const) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.setContent(readFileSync(join(dir, f), "utf8"), { waitUntil: "load" });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: join(dir, f.replace(".html", `.${w}.${scheme}.png`)), fullPage: true });
    console.log(f, w, scheme, "overflow", over);
    await ctx.close();
  }
}
await b.close();
