// node look.ts <githost dir> <workdir> <outdir> <theme.width>[,..] <path> [<path>...]
// Signs in as the seed's human, opens each path at each view, writes one screencast-frame PNG per view
// (full page, capped), and prints the page's title, h1s and any console errors.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const [root, work, out, views, ...paths] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const { chromium, webkit } = await import(join(root, "node_modules/playwright-core/index.mjs"));
const { capture } = await import(join(root, "tests/ui/capture.ts"));
const BASE = readFileSync(join(work, "base.txt"), "utf8").trim();
const seed = JSON.parse(readFileSync(join(work, "seed.json"), "utf8"));
const s = await (await fetch(BASE + "/api/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: seed.human, token: seed.token }) })).json();
const WK = process.env.ENGINE === "webkit";
const browser = WK ? await webkit.connect(process.env.PROGRAM_WEBKIT!) : await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
try {
  for (const v of views.split(",")) {
    const [theme, w] = v.split(".");
    const ctx = await browser.newContext({ viewport: { width: Number(w), height: 900 }, colorScheme: theme as "dark" | "light" });
    if (!process.env.NOAUTH) await ctx.addCookies([{ name: "githost_session", value: s.session, url: BASE }]);
    const page = await ctx.newPage();
    const errs: string[] = [];
    page.on("console", (m: any) => m.type() === "error" && errs.push(m.text()));
    page.on("pageerror", (e: any) => errs.push(String(e)));
    for (const p of paths) {
      const res = await page.goto(BASE + p, { waitUntil: "networkidle" });
      const info = await page.evaluate(() => ({ title: document.title, h1: [...document.querySelectorAll("h1")].map((h) => h.textContent!.trim().slice(0, 60)), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      const name = `${p.replace(/[^a-z0-9]+/gi, "_").slice(0, 60)}.${v}.png`;
      writeFileSync(join(out, (WK ? "wk." : "") + name), WK ? await page.screenshot({ fullPage: true }) : await capture(page, { full: true }));
      console.log(`${res?.status()} ${p} [${v}] ${name} title=${JSON.stringify(info.title)} h1=${JSON.stringify(info.h1)}${info.sw > info.cw ? ` OVERFLOW ${info.sw}>${info.cw}` : ""}${errs.length ? " ERR " + errs.splice(0).join(" | ").slice(0, 300) : ""}`);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
