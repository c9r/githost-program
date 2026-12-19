// Shots of a Project's views as mara, signed in by a session cookie, at 1440 and 390, light and dark, by
// screencast frames (they don't hold the display awake).
//
//   PW=<dir with playwright-core> BASE=… SESSION=<githost_session's value> node shots.ts <out dir> <name>=<path> [<name>=<path> …]
//
// A path may end with `#click=<selector>` to open a menu before the shot.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const { chromium } = (await import(join(process.env.PW!, "node_modules/playwright-core/index.mjs"))) as typeof import("playwright-core");
const BASE = process.env.BASE!;
const [out, ...pages] = process.argv.slice(2);
mkdirSync(out!, { recursive: true });
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const host = new URL(BASE).hostname;
for (const [w, h] of [[1440, 900], [390, 844]] as const)
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
    await ctx.addCookies([{ name: "githost_session", value: process.env.SESSION!, domain: host, path: "/" }]);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    for (const p of pages) {
      const name = p.slice(0, p.indexOf("="));
      const rest = p.slice(p.indexOf("=") + 1);
      const [path, click] = rest.split("#click=");
      await page.goto(BASE + path, { waitUntil: "networkidle" });
      if (click !== undefined) await page.click(click);
      await page.waitForTimeout(300);
      const frame = new Promise<string>((done) => cdp.once("Page.screencastFrame", (f) => done(f.data)));
      await cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: h });
      const data = await frame;
      await cdp.send("Page.stopScreencast");
      const file = join(out!, `${name}-${w}-${scheme}.png`);
      writeFileSync(file, Buffer.from(data, "base64"));
      console.log(file);
    }
    await ctx.close();
  }
await browser.close();
