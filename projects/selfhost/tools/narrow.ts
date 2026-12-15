// A live page top to bottom at narrow widths, with motion on as most people have it:
//   node narrow.ts <url> <outdir>     (frames <width>-<n>.png, one screen each, for WIDTHS)
// Reports any heading or paragraph left narrower than 60% of the screen, which is what columns that
// didn't stack look like and what a check for sideways overflow misses (githost.ai, 2026-12-15).
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");
const [url, out] = process.argv.slice(2) as [string, string];
const shots = new Set((process.env.SHOTS ?? "390").split(",").map(Number));
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
for (const w of [375, 390, 393, 430, 600, 834, 1000]) {
  const h = 844;
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 600, hasTouch: w < 600, reducedMotion: "no-preference" })).newPage();
  await p.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  const r = await p.evaluate(() => {
    const cw = document.documentElement.clientWidth;
    const thin = [...document.querySelectorAll("main section h2, main section > p, main section div > p")].filter((e) => {
      const box = e.getBoundingClientRect(), col = e.parentElement!.getBoundingClientRect();
      return box.height > 0 && (e as HTMLElement).innerText.length > 24 && !e.closest("[aria-hidden=true], .win, .phone, .term, .relay, .colony, .plan-list") && col.width < cw * 0.6;
    });
    const off = [...document.querySelectorAll("main section *")].filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left < -1 && !e.closest(".colony, .hero, [aria-hidden=true]"); });
    return { motion: matchMedia("(prefers-reduced-motion: no-preference)").matches, sw: document.documentElement.scrollWidth, cw, h: document.documentElement.scrollHeight, thin: thin.map((e) => (e as HTMLElement).innerText.slice(0, 40)), off: off.length };
  });
  console.log(`${r.thin.length > 0 || r.off > 0 || r.sw > r.cw ? "LOOK" : "ok  "} ${w}px motion ${r.motion ? "on" : "off"} scrollWidth ${r.sw}/${r.cw}, ${r.off} past the left edge, squeezed: ${JSON.stringify(r.thin)}`);
  if (shots.has(w)) {
    const cdp = await p.context().newCDPSession(p);
    for (let n = 0, y = 0; y < r.h; n++, y += h) {
      await p.evaluate((to: number) => window.scrollTo({ top: to, behavior: "instant" }), y);
      await p.waitForTimeout(900);
      const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
      writeFileSync(`${out}/${w}-${String(n).padStart(2, "0")}.jpg`, Buffer.from(data, "base64"));
    }
  }
  await p.close();
}
await b.close();
