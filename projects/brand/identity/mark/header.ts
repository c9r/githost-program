// Header mock: the mark beside the shipped wordmark (from githost's lockup.svg) at 24 and 28 CSS px, on the UI's grounds.
// Usage: node header.ts <lockup.svg> <out.html>
import fs from "node:fs";
import { brandSmall, brandSmallInk, type Mode } from "./colony.ts";
const [lockup, out] = process.argv.slice(2);
const src = fs.readFileSync(lockup!, "utf8");
// the wordmark: everything in the lockup after its nested mark <svg>
// The lockup's wordmark with the new mark set beside it: 1.15x the ascender (the creature is airy where the old
// G was solid), centered on the ascender, with an optical gap of a third of the mark's width at every size.
const ASC = 73.9; // the ascender, in lockup units (baseline 0, up negative)
const wordG = src.replace(/^<svg[^>]*>/, "").replace(/<svg[\s\S]*?<\/svg>/, "").replace(/<\/svg>\s*$/, "").replace(/fill="#[0-9a-fA-F]+"/g, 'fill="currentColor"');
const shift = Number(wordG.match(/translate\(([\d.]+)/)![1]);
const firstPath = wordG.match(/<path d="([^"]+)"/)![1]!;
const nums = firstPath.match(/-?[\d.]+/g)!.map(Number);
const wordLeft = shift + Math.min(...nums.filter((_, i) => i % 2 === 0));
const wordRight = 407;
const lock = (mode: Mode, markPx: number) => {
  // markPx is the mark's solid ink height; the ascender is markPx / 1.15
  // the drawing at the size it will be shown: the box in px that gives markPx of ink
  const first = brandSmallInk(markPx);
  const S = Math.round((markPx * first.box[2]) / (first.ink[3] - first.ink[1]));
  const { box, ink } = brandSmallInk(S);
  const inkH = ink[3] - ink[1],
    inkW = ink[2] - ink[0];
  const u = (1.15 * ASC) / inkH; // lockup units per drawing unit
  const M = box[2] * u;
  // the ink's right edge sits a third of the ink's width before the word; the ink is centered on the ascender
  const inkRight = wordLeft - (inkW * u) / 3;
  const mx = inkRight - (ink[2] - box[0]) * u,
    my = -ASC / 2 - ((ink[1] + ink[3]) / 2 - box[1]) * u;
  const k = markPx / (1.15 * ASC); // px per lockup unit
  const y0 = Math.min(my, -ASC - 4),
    y1 = Math.max(my + M, 31.5);
  const vb = `${f(mx)} ${f(y0)} ${f(wordRight - mx)} ${f(y1 - y0)}`;
  const mark = brandSmall(mode, S).replace(/^<svg ([^>]*?)width="\d+" height="\d+"/, `<svg $1x="${f(mx)}" y="${f(my)}" width="${f(M)}" height="${f(M)}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" height="${f((y1 - y0) * k)}">${mark}${wordG}</svg>`;
};
const f = (n: number) => n.toFixed(1);
const bar = (mode: Mode, bg: string, fg: string, h: number) =>
  `<div class="bar" style="background:${bg};color:${fg}">${lock(mode, h)}<em>mark ink ${h}px tall, ascender ${(h / 1.15).toFixed(1)}px · ${mode}</em></div>`;
fs.writeFileSync(out!, `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:13px system-ui,sans-serif}
h1{font-size:15px;margin:0;padding:10px 14px;background:#ddd}.bar{display:flex;align-items:center;gap:8px;padding:12px 16px;height:48px}
.bar em{margin-left:auto;font-style:normal;opacity:.6}svg{display:block}</style><h1>Header mock — brandSmall at 1.15× the ascender beside the shipped wordmark (mark 24 and 28px tall), its ink a third of its width from the word, rendered at 2x (retina) · 2026-12-13</h1>
${bar("day", "#ffffff", "#14232c", 24)}${bar("day", "#ffffff", "#14232c", 28)}${bar("day", "#f6f8f9", "#14232c", 24)}${bar("night", "#16181c", "#e8eef2", 24)}${bar("night", "#16181c", "#e8eef2", 28)}${bar("night", "#03050a", "#e8eef2", 24)}`);
console.log("wrote", out);
