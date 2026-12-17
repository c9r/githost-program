// Shoots the drawn wiki: node shoot.ts <dir> [engine] [only]. Full page at 1440 and 390, light and dark, from setContent (no network wait).
// TOOLS=<dir with node_modules/playwright-core>, GITHOST_PLAYWRIGHT=<ws endpoint>.
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const req = createRequire(resolve(process.env.TOOLS ?? ".", "package.json"));
const { chromium, webkit } = req("playwright-core") as typeof import("playwright-core");
const [dir = ".", engine = "chromium", only = ""] = process.argv.slice(2);
const b = await (engine === "webkit" ? webkit : chromium).connect(process.env.GITHOST_PLAYWRIGHT ?? "", { headers: { "x-playwright-browser": engine } });
const combos = engine === "webkit" ? ([[390, "dark"]] as const) : ([[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]] as const);
for (const f of readdirSync(dir).filter((f) => f.endsWith(".html") && f.startsWith(only))) {
  for (const [w, scheme] of combos.filter(([w]) => w === 390 || !f.includes("-phone"))) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.setContent(readFileSync(join(dir, f), "utf8"), { waitUntil: "load" });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.screenshot({ path: join(dir, f.replace(".html", `.${w}.${scheme}.${engine}.png`)), fullPage: true });
    console.log(f, w, scheme, engine, "overflow", over);
    await ctx.close();
  }
}
await b.close();
