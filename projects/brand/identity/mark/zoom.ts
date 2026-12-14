// The tab sizes at true 1x pixels: writes strip.html (each size on each tab ground at 1x); after it is captured
// to strip-<engine>.png, view.html shows that PNG enlarged 6x with pixelated scaling, labeled.
// Usage: node zoom.ts <dir> <title>
import fs from "node:fs";
import path from "node:path";
import { brandSmall, individual, type Mode } from "./colony.ts";
const [dir, title] = process.argv.slice(2);
const grounds: [Mode, string, string][] = [
  ["day", "#f2f2f7", "Safari light"],
  ["day", "#dee1e6", "Chrome light"],
  ["day", "#ffffff", "page"],
  ["night", "#3a3a3c", "Safari dark"],
  ["night", "#202124", "Chrome dark"],
  ["night", "#03050a", "deep"],
];
const sizes = [16, 24, 28, 32];
let strip = `<!doctype html><style>body{margin:0}div{display:flex}span{display:flex;align-items:center;justify-content:center;width:44px;height:44px}svg{display:block}</style>`;
for (const [m, bg] of grounds) {
  strip += `<div style="background:${bg}">`;
  for (const s of sizes) strip += `<span>${brandSmall(m, s)}</span>`;
  strip += `<span>${individual("ines", "person", m, 16)}</span><span>${individual("builder-7", "agent", m, 16)}</span></div>`;
}
fs.writeFileSync(path.join(dir!, "strip.html"), strip);
const cols = [...sizes.map(String), "ines 16", "builder-7 16"];
const view = (engine: string) =>
  `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:14px system-ui,sans-serif;background:#ddd;color:#222}h1{font-size:16px;margin:0;padding:10px 14px}
.g{display:grid;grid-template-columns:120px repeat(${cols.length},264px);align-items:center}.h{padding:4px;text-align:center}
img{image-rendering:pixelated;width:${264 * cols.length}px;grid-column:2/-1;grid-row:2/${grounds.length + 2}}</style>
<h1>${title} · ${engine} · 1x pixels, enlarged 6x</h1><div class="g"><div></div>${cols.map((c) => `<div class="h">${c}</div>`).join("")}
${grounds.map(([m, bg, n], i) => `<div style="grid-row:${i + 2};height:264px;display:flex;align-items:center;padding-left:8px">${m} · ${n} ${bg}</div>`).join("")}
<img src="strip-${engine}.png"></div>`;
for (const e of ["chrome", "webkit"]) fs.writeFileSync(path.join(dir!, `view-${e}.html`), view(e));
console.log("wrote", dir);
