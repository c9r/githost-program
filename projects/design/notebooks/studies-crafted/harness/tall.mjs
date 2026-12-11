// Screenshot a tall page by scrolling a 900px viewport and stitching (big viewports tile wrongly here).
throw new Error("retired (round 1-2 study tool): page.screenshot is banned; lead 2026-12-11. Use design-gate's capture().");
import { chromium } from "/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/design-signal/githost/node_modules/playwright-core/index.mjs";
import { execFileSync } from "node:child_process";
const [url, out, w = "1440"] = process.argv.slice(2);
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const ctx = await b.newContext({ viewport: { width: +w, height: 900 } });
const p = await ctx.newPage(); await p.goto(url, { waitUntil: "load", timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
const h = await p.evaluate(() => document.documentElement.scrollHeight);
const parts = [];
for (let y = 0, i = 0; y < h; y += 700, i++) {
  await p.evaluate((y) => { document.documentElement.style.transform = `translateY(-${y}px)`; document.documentElement.style.height = (y + 900) + "px"; }, y); await p.waitForTimeout(150);
  const sy = y;
  const f = `${out}.part${i}.png`; await p.screenshot({ path: f }); parts.push([f, y - sy, Math.min(700, h - y)]);
}
await b.close();
const args = []; for (const [f, off, hh] of parts) args.push("(", f, "-crop", `${w}x${hh}+0+${off}`, "+repage", ")");
execFileSync("magick", [...args, "-append", out]); for (const [f] of parts) execFileSync("rm", [f]);
console.log("ok", out, h);
