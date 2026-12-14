// GITHOST=<dir> node overflow.ts <base> <path> <width>: in Chrome and WebKit, signed out, list elements wider than the viewport.
import { join, resolve } from "node:path";
const [base, path, w] = process.argv.slice(2);
const { chromium, webkit } = await import(join(resolve(process.env.GITHOST ?? "githost"), "node_modules/playwright-core/index.mjs"));
for (const [name, b] of [["chrome", () => chromium.connectOverCDP(process.env.PROGRAM_BROWSER!)], ["webkit", () => webkit.connect(process.env.PROGRAM_WEBKIT!)]] as const) {
  const br = await b();
  const ctx = await br.newContext({ viewport: { width: Number(w), height: 844 }, colorScheme: "dark" });
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out: string[] = [];
    for (const e of document.querySelectorAll("body *")) {
      const b = e.getBoundingClientRect();
      if (b.right > vw + 1 && b.width > 0 && !(e instanceof SVGElement && !(e instanceof SVGSVGElement))) {
        const cs = getComputedStyle(e);
        out.push(`${e.closest("section,figure,header,main")?.className ?? ""} > ${e.tagName.toLowerCase()}.${[...e.classList].join(".")} right=${Math.round(b.right)} w=${Math.round(b.width)} pos=${cs.position} ${(e.textContent ?? "").trim().slice(0, 40)}`);
      }
    }
    return { sw: document.documentElement.scrollWidth, vw, out: out.slice(0, 15), ox: getComputedStyle(document.body).overflowX + "/" + getComputedStyle(document.documentElement).overflowX };
  });
  console.log(name, JSON.stringify(r, null, 1));
  await br.close();
}
