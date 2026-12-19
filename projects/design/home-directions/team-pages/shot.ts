// The first screen of each drawn case, as a person sees it before scrolling, at 390 and 1440.
//
//   node shot.ts <playwright-core dir> <html dir> <png dir> [--dark]
//
// Through the platform's browser ($PROGRAM_BROWSER), one screencast frame per shot.

import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [pw, html, png, ...flags] = process.argv.slice(2);
if (pw === undefined || html === undefined || png === undefined)
  throw new Error("usage: node shot.ts <playwright-core dir> <html dir> <png dir> [--dark]");
const endpoint = process.env["PROGRAM_BROWSER"];
if (endpoint === undefined) throw new Error("PROGRAM_BROWSER isn't set");
const { chromium } = createRequire(join(resolve(pw), "noop.js"))(
  "playwright-core",
) as typeof import("playwright-core");

const SIZES = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
] as const;
const schemes = flags.includes("--dark") ? (["light", "dark"] as const) : (["light"] as const);
mkdirSync(png, { recursive: true });

const browser = await chromium.connectOverCDP(endpoint, { timeout: 180_000 });

/** One frame at the size asked for, or the size of the last one that came. A frame can arrive at the window's own size, so it repaints until the right one comes. */
async function shoot(file: string, size: (typeof SIZES)[number], scheme: "light" | "dark"): Promise<{ data: Buffer; wide: number } | string> {
  const context = await browser.newContext({ viewport: size, colorScheme: scheme, deviceScaleFactor: 1 });
  try {
    const page = await context.newPage();
    await page.goto(pathToFileURL(resolve(html!, file)).href, { waitUntil: "load" });
    if (scheme === "dark") await page.addStyleTag({ content: ":root { color-scheme: dark !important; }" });
    await page.evaluate("document.fonts.ready");
    const wide = (await page.evaluate("document.documentElement.scrollWidth")) as number;
    const cdp = await context.newCDPSession(page);
    let data: Buffer | undefined;
    let last = "none";
    cdp.on("Page.screencastFrame", (f: { data: string; sessionId: number }) => {
      void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => undefined);
      const frame = Buffer.from(f.data, "base64");
      last = `${String(frame.readUInt32BE(16))}×${String(frame.readUInt32BE(20))}`;
      if (last === `${String(size.width)}×${String(size.height)}`) data = frame;
    });
    await cdp.send("Page.startScreencast", { format: "png", maxWidth: size.width, maxHeight: size.height, everyNthFrame: 1 });
    for (let i = 0; i < 20 && (data === undefined || i < 3); i++) {
      await page.evaluate(`document.body.style.paddingBottom = '${String(i % 2)}px'`);
      await page.waitForTimeout(250);
    }
    return data === undefined ? last : { data, wide };
  } finally {
    await context.close();
  }
}

try {
  for (const file of readdirSync(html).filter((f) => f.endsWith(".html")).sort())
    for (const size of SIZES)
      for (const scheme of schemes) {
        const name = `${file.replace(/\.html$/, "")}-${String(size.width)}${scheme === "dark" ? "-dark" : ""}.png`;
        let shot: Awaited<ReturnType<typeof shoot>> = "none";
        for (let tries = 0; tries < 5 && typeof shot === "string"; tries++) shot = await shoot(file, size, scheme);
        if (typeof shot === "string") throw new Error(`${name}: no frame at the size asked for; the last was ${shot}`);
        writeFileSync(join(png, name), shot.data);
        console.log(name, shot.wide > size.width ? `WIDER THAN THE SCREEN: ${String(shot.wide)}` : "");
      }
} finally {
  await browser.close();
}
