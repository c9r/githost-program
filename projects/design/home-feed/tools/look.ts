// Home (or any page) signed in, at 1440 and 390, light and dark: the first screen, and the whole page. Screencast
// frames, which don't hold the machine's display awake. Says what each page asked, and whether it overflows.
//
//   PW=<folder playwright-core is installed in> SESSION=<session> node look.ts <base> <out dir> <name>=<path> …
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base, out, ...pages] = process.argv.slice(2);
const { PW, SESSION, PROGRAM_BROWSER } = process.env;
if (base === undefined || out === undefined || pages.length === 0 || PW === undefined || SESSION === undefined || PROGRAM_BROWSER === undefined)
  throw new Error("usage: PW=… SESSION=… node look.ts <base> <out dir> <name>=<path> …");
const { chromium } = (await import(join(PW, "node_modules/playwright-core/index.mjs"))) as typeof import("playwright-core");
mkdirSync(out, { recursive: true });
const browser = await chromium.connectOverCDP(PROGRAM_BROWSER, { timeout: 300_000 });
try {
  for (const [w, h] of [[1440, 900], [390, 844]] as const)
    for (const scheme of ["light", "dark"] as const) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
      await ctx.addCookies([{ name: "githost_session", value: SESSION, url: base }]);
      const page = await ctx.newPage();
      page.on("pageerror", (e) => console.log(`  page error: ${e.message}`));
      const cdp = await ctx.newCDPSession(page);
      const shoot = async (file: string) => {
        const frame = new Promise<string>((done) => cdp.once("Page.screencastFrame", (f) => done(f.data)));
        await cdp.send("Page.startScreencast", { format: "png" });
        const data = await frame;
        await cdp.send("Page.stopScreencast");
        writeFileSync(join(out, file), Buffer.from(data, "base64"));
      };
      for (const p of pages) {
        const at = p.indexOf("=");
        const [name, path] = [p.slice(0, at), p.slice(at + 1)];
        await page.setViewportSize({ width: w, height: h });
        const res = await page.goto(base + path, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        await shoot(`${name}.${String(w)}-${scheme}.first.png`);
        const size = await page.evaluate(() => ({ height: document.documentElement.scrollHeight, width: document.documentElement.scrollWidth }));
        await page.setViewportSize({ width: w, height: Math.min(size.height, 6000) });
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        await shoot(`${name}.${String(w)}-${scheme}.png`);
        console.log(
          `${name} ${String(w)} ${scheme}: ${String(res?.status())}, ${res?.headers()["x-githost-web-subrequests"] ?? "?"} subrequests, ${String(size.height)} px tall${size.width > w ? `, OVERFLOWS to ${String(size.width)}` : ""}`,
        );
      }
      await ctx.close();
    }
} finally {
  await browser.close();
}
