// Shoots the drawn wiki: GITHOST=<githost clone, installed> node shoot.ts <dir> [chromium|webkit] [only].
// Full page at 1440 and 390, light and dark, from setContent (no network wait). The browsers are the
// platform's ($PROGRAM_BROWSER, $PROGRAM_WEBKIT); githost's capture() takes Chromium's as screencast
// frames, so a shot never wakes the display.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const githost = resolve(process.env.GITHOST ?? "../githost");
const { chromium, webkit } = createRequire(join(githost, "package.json"))("playwright-core") as typeof import("playwright-core");
const { capture } = (await import(join(githost, "tests/ui/capture.ts"))) as { capture: (p: unknown, o?: { full?: boolean }) => Promise<Buffer> };
const [dir = ".", engine = "chromium", only = ""] = process.argv.slice(2);
const b = engine === "webkit" ? await webkit.connect(process.env.PROGRAM_WEBKIT ?? "") : await chromium.connectOverCDP(process.env.PROGRAM_BROWSER ?? "");
const combos = engine === "webkit" ? ([[390, "dark"]] as const) : ([[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]] as const);
for (const f of readdirSync(dir).filter((f) => f.endsWith(".html") && f.startsWith(only))) {
  for (const [w, scheme] of combos.filter(([w]) => w === 390 || !f.includes("-phone"))) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.setContent(readFileSync(join(dir, f), "utf8"), { waitUntil: "load" });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    writeFileSync(join(dir, f.replace(".html", `.${w}.${scheme}.${engine}.png`)), await capture(p, { full: true }));
    console.log(f, w, scheme, engine, "overflow", over);
    await ctx.close();
  }
}
await b.close();
