// Full-page shots of a few pages, at 390 and 1440, light and dark, signed in by token, through
// $PROGRAM_BROWSER, with frames from a DevTools screencast (they don't hold the owner's display awake).
//   node standing-shots.ts <base> <name> <token> <outdir> <path>...
// Each shot is <outdir>/<slug>-<width>-<scheme>.png. playwright-core from $PW (a node_modules dir).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base = "", name = "", token = "", out = "", ...paths] = process.argv.slice(2);
const require = createRequire(join(process.env["PW"] ?? ".", "x.js"));
const { chromium } = require("playwright-core") as typeof import("playwright-core");
mkdirSync(out, { recursive: true });

const r = await fetch(`${base}/signin`, { method: "POST", headers: { origin: base }, body: new URLSearchParams({ name, token }), redirect: "manual" });
const session = /githost_session=([^;]+)/.exec(r.headers.get("set-cookie") ?? "")?.[1];
if (session === undefined) throw new Error(`couldn't sign in: ${String(r.status)}`);

const browser = await chromium.connectOverCDP(process.env["PROGRAM_BROWSER"] ?? "");
const slug = (p: string) => p.replace(/^\/+/, "").replace(/[^\w-]+/g, "_") || "home";
for (const scheme of ["light", "dark"] as const)
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    await ctx.addCookies([{ name: "githost_session", value: session, url: base }]);
    const page = await ctx.newPage();
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const height = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 8000);
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      const cdp = await ctx.newCDPSession(page);
      const frame = await new Promise<string>((res) => {
        cdp.on("Page.screencastFrame", (f: { data: string; sessionId: number }) => {
          void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
          res(f.data);
        });
        void cdp.send("Page.startScreencast", { format: "png", maxWidth: width, maxHeight: height, everyNthFrame: 1 });
      });
      await cdp.send("Page.stopScreencast");
      await cdp.detach();
      const file = join(out, `${slug(p)}-${String(width)}-${scheme}.png`);
      writeFileSync(file, Buffer.from(frame, "base64"));
      console.log(file, page.url() === base + p ? "" : `(at ${page.url()})`);
      await page.setViewportSize({ width, height: 900 });
    }
    await ctx.close();
  }
await browser.close();
