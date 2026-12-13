// Look at /docs pages: viewport frames (screencast, never screenshots) at 1440 and 390, light and dark.
// Each review shot carries a label strip saying what it is (page, githost commit, theme, width and
// scale), so it reads on its own, on a phone. Docs illustrations (pnpm docs:shots) carry none.
//   node look.ts <base> <out dir> <path>... [--full]
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
const shoot = await import(new URL("../../../tests/ui/shoot.mjs", import.meta.url).href);
const [base, out, ...rest] = process.argv.slice(2);
const full = rest.includes("--full");
const paths = rest.filter((p) => !p.startsWith("--"));
mkdirSync(out!, { recursive: true });
const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8" }).trim();
const commit = git("rev-parse", "--short=8", "HEAD") + (git("status", "--porcelain", "--untracked-files=no") ? " + uncommitted" : "");
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
// A page of its own that draws a frame with its label strip below it.
const easel = await (await browser.newContext({ deviceScaleFactor: 1 })).newPage();
const label = async (png: Buffer, text: string): Promise<Buffer> => {
  const url = (await easel.evaluate(`(async () => {
    const img = new Image();
    img.src = "data:image/png;base64,${png.toString("base64")}";
    await img.decode();
    const strip = 34;
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height + strip;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    g.fillStyle = "#1d1b16"; g.fillRect(0, img.height, c.width, strip);
    g.fillStyle = "#fff8e8"; g.font = "600 15px system-ui, sans-serif"; g.textBaseline = "middle";
    g.fillText(${JSON.stringify(text)}, 10, img.height + strip / 2, c.width - 20);
    return c.toDataURL("image/png");
  })()`)) as string;
  return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
};
for (const width of [1440, 390])
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const raw: Buffer = full ? await shoot.fullShot(page) : await shoot.capture(page);
      const buf = await label(raw, `${p} · githost ${commit} · ${scheme} · ${width}px @1x${full ? " · full page" : ""}`);
      const name = `${p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "docs"}.${scheme}.${width}.png`;
      writeFileSync(`${out}/${name}`, buf);
      console.log(name);
    }
    await ctx.close();
  }
await browser.close();
