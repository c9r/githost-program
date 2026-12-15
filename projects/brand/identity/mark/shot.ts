// Renders an HTML file to a PNG in a real browser, captured as a screencast frame (not a screenshot).
// Usage: node shot.ts <in.html> <out.png> <width> <height> [chrome|webkit] [scale]
// Needs playwright-core resolvable (NODE_PATH or a local install) and $PROGRAM_BROWSER / $PROGRAM_WEBKIT.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const [inp, out, w, h, engine = "chrome", scale = "1"] = process.argv.slice(2);
if (inp === undefined || out === undefined || w === undefined || h === undefined)
  throw new Error("usage: shot.ts in.html out.png width height [chrome|webkit] [scale]");
const require = createRequire(path.resolve(process.env.PW_HOME ?? ".", "x.js"));
const pw = require("playwright-core") as typeof import("playwright-core");
const W = Number(w),
  H = Number(h),
  S = Number(scale);
const url = "file://" + path.resolve(inp);

if (engine === "chrome") {
  const browser = await pw.chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
  const ctx = browser.contexts()[0] ?? (await browser.newContext());
  const page = await ctx.newPage();
  await page.setViewportSize({ width: W, height: H });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: S, mobile: false });
  await page.goto(url);
  await page.waitForTimeout(400);
  const frame = new Promise<string>((res) =>
    cdp.on("Page.screencastFrame", async (e: { data: string; sessionId: number }) => {
      await cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId });
      res(e.data);
    }),
  );
  await cdp.send("Page.startScreencast", { format: "png", maxWidth: W * S, maxHeight: H * S, everyNthFrame: 1 });
  // nudge a repaint so a frame is produced
  await page.evaluate(() => document.body.style.setProperty("outline", "0px solid transparent"));
  const data = await frame;
  await cdp.send("Page.stopScreencast");
  fs.writeFileSync(out, Buffer.from(data, "base64"));
  await browser.close();
} else {
  // WebKit through Playwright's server has no screencast API; a page screenshot there is rendered offscreen by the headless engine.
  const browser = await pw.webkit.connect(process.env.PROGRAM_WEBKIT!);
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: S });
  await page.goto(url);
  await page.waitForTimeout(400);
  await page.screenshot({ path: out });
  await browser.close();
}
console.log("wrote", out);
