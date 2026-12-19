// The drawn pages at 390 and 1440, a screen at a time down the page (-1, -2, …): a screencast frame
// comes at the window's size and no taller.
//
//   node shot.ts <playwright-core dir> <html dir> <png dir> [screens] [--dark]

import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [pw, html, png, screens = "1", ...flags] = process.argv.slice(2);
if (pw === undefined || html === undefined || png === undefined)
  throw new Error("usage: node shot.ts <playwright-core dir> <html dir> <png dir> [screens] [--dark]");
const endpoint = process.env["PROGRAM_BROWSER"];
if (endpoint === undefined) throw new Error("PROGRAM_BROWSER isn't set");
const { chromium } = createRequire(join(resolve(pw), "noop.js"))("playwright-core") as typeof import("playwright-core");
mkdirSync(png, { recursive: true });
const dark = flags.includes("--dark");
const DARK = ":root { color-scheme: dark !important; } .mark .cr-day { display: none; } .mark .cr-night { display: block !important; }";

const browser = await chromium.connectOverCDP(endpoint, { timeout: 180_000 });

/** One page at one size, a screen at a time. A frame can come at the window's own size: the caller tries again. */
async function shoot(file: string, size: { width: number; height: number }): Promise<void> {
  const context = await browser.newContext({ viewport: size, colorScheme: dark ? "dark" : "light", deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    await page.goto(pathToFileURL(resolve(html!, file)).href, { waitUntil: "load" });
    if (dark) await page.addStyleTag({ content: DARK });
    await page.evaluate("document.fonts.ready");
    const tall = (await page.evaluate("document.documentElement.scrollHeight")) as number;
    const wide = (await page.evaluate("document.documentElement.scrollWidth")) as number;
    const cdp = await context.newCDPSession(page);
    let data: Buffer | undefined;
    let saw = "none";
    cdp.on("Page.screencastFrame", (f: { data: string; sessionId: number }) => {
      void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => undefined);
      const b = Buffer.from(f.data, "base64");
      saw = `${String(b.readUInt32BE(16))}×${String(b.readUInt32BE(20))}`;
      if (saw === `${String(size.width)}×${String(size.height)}`) data = b;
    });
    await cdp.send("Page.startScreencast", { format: "png", maxWidth: size.width, maxHeight: size.height, everyNthFrame: 1 });
    const last = Math.max(1, Math.min(Number(screens), Math.ceil(tall / size.height)));
    for (let n = 0; n < last; n++) {
      await page.evaluate(`scrollTo(0, ${String(n * size.height)})`);
      for (let i = 0; i < 24 && (data === undefined || i < 4); i++) {
        if (i === 2) data = undefined;
        // Something has to repaint for a frame to come.
        await page.evaluate(`document.body.style.borderTop = '${String(i % 2)}px solid transparent'`);
        await page.waitForTimeout(200);
      }
      if (data === undefined) throw new Error(`${file} at ${String(size.width)}: the last frame was ${saw}`);
      writeFileSync(join(png!, `${file.replace(/\.html$/, "")}-${String(size.width)}${dark ? "-dark" : ""}${last > 1 ? `-${String(n + 1)}` : ""}.png`), data);
    }
    console.log(file, size.width, `${String(tall)}px`, wide > size.width ? `WIDER THAN THE SCREEN: ${String(wide)}` : "");
  } finally {
    await context.close();
  }
}

try {
  for (const file of readdirSync(html).filter((f) => f.endsWith(".html")).sort())
    for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }])
      for (let tries = 1; ; tries++)
        try {
          await shoot(file, size);
          break;
        } catch (e) {
          console.log(`try ${String(tries)}: ${(e as Error).message.split("\n")[0]!}`);
          if (tries === 5) throw e;
        }
} finally {
  await browser.close();
}
