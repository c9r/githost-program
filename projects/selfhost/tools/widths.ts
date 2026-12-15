// Horizontal overflow of a live page at tablet and mid widths: node widths.ts <url>
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const p = await (b.contexts()[0] ?? (await b.newContext())).newPage();
for (const w of [390, 768, 834, 1000, 1024, 1280]) {
  await p.setViewportSize({ width: w, height: 1100 });
  const r = await p.goto(process.argv[2]!, { waitUntil: "load", timeout: 60000 });
  await p.waitForTimeout(1500);
  const m = await p.evaluate(() => {
    const d = document.documentElement, cw = d.clientWidth;
    const clipped = (e: Element) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return true; return false; };
    const past = [...document.querySelectorAll("body *")].filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && q.right > cw + 1 && !clipped(e) && getComputedStyle(e).visibility !== "hidden"; });
    return { cw, sw: d.scrollWidth, n: past.length, first: past.slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${String((e as HTMLElement).className?.toString?.() ?? "").slice(0, 40)} → ${Math.round(e.getBoundingClientRect().right)}`) };
  });
  console.log(`${m.sw > m.cw || m.n > 0 ? "OVERFLOW" : "ok      "} ${w}px: HTTP ${r?.status()}, scrollWidth ${m.sw}/${m.cw}, elements past the edge ${m.n} ${m.first.join("; ")}`);
}
await p.close(); await b.close();
