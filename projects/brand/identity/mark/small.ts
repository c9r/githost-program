// Carry-down sheet: 180, 64, 32, 16 and the header's 24–28, day and night, on real grounds, at 1x and zoomed.
import fs from "node:fs";
import { brandMark, brandSmall, individual, type Mode } from "./colony.ts";
const [out, title] = process.argv.slice(2);
const grounds: Record<Mode, [string, string][]> = {
  day: [["#ffffff", "page"], ["#f2f2f7", "Safari tab, light"], ["#dee1e6", "Chrome tab strip, light"]],
  night: [["#03050a", "deep"], ["#3a3a3c", "Safari tab, dark"], ["#202124", "Chrome tab strip, dark"]],
};
const cell = (svg: string, label: string, bg: string, zoom = 1) =>
  `<figure style="background:${bg}"><div style="zoom:${zoom}">${svg}</div><figcaption>${label}</figcaption></figure>`;
const row = (mode: Mode) => {
  const day = mode === "day";
  const fg = day ? "#12465f" : "#cfe3ee";
  let h = `<section style="background:${day ? "#fff" : "#03050a"};color:${fg}"><h2>${mode}</h2><div class="r">`;
  h += cell(brandMark(mode, 180), `brandMark · ${mode} · 180 tile`, day ? "#fff" : "#03050a");
  h += cell(brandMark(mode, 64), `brandMark · ${mode} · 64 tile`, day ? "#fff" : "#03050a");
  for (const [bg, name] of grounds[mode]) {
    let tabs = "";
    for (const s of [16, 24, 28, 32]) tabs += `<span class="t">${brandSmall(mode, s)}<i>${s}</i></span>`;
    tabs += `<span class="t">${individual("ines", "person", mode, 16)}<i>ines 16</i></span><span class="t">${individual("builder-7", "agent", mode, 16)}<i>builder-7 16</i></span>`;
    h += `<figure style="background:${bg}"><div class="tabs">${tabs}</div><figcaption>${name} (${bg}), 1x</figcaption></figure>`;
  }
  h += `</div></section>`;
  return h;
};
fs.writeFileSync(out!, `<!doctype html><meta charset="utf-8"><style>
body{margin:0;font:14px/1.3 -apple-system,system-ui,sans-serif;background:#ddd}
h1{font-size:18px;margin:0;padding:14px 20px;color:#222} h2{margin:0 0 10px;font-size:15px}
section{padding:18px 20px} .r{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;margin-bottom:14px}
figure{margin:0;padding:12px;border-radius:8px;display:flex;flex-direction:column;gap:6px}
figcaption{opacity:.8} svg{display:block}
.tabs{display:flex;gap:18px;align-items:center}.t{display:flex;flex-direction:column;align-items:center;gap:4px}.t i{font-style:normal;font-size:11px;opacity:.7}
.z{image-rendering:pixelated}
</style><h1>${title}</h1>${row("day")}${row("night")}</body>`);
console.log("wrote", out);
