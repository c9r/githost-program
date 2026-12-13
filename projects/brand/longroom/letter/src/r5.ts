// R5: the lettered word, first pen studies. Nib angle and contrast; how far the g's loop runs.
import { render } from './board.ts';
import { layout } from './letters.ts';
import { penStroke } from './pen.ts';
const gaps = [30, 30, 30, 26, 26, 24, 30];
const variants: [string, any, (gx: number, xs: number[]) => number][] = [
  ['broad nib 30°, high contrast, loop to the 2nd o', { w: 24, h: 5, angle: -30 }, (gx, xs) => xs[6] + 96 - gx],
  ['broad nib 20°, low contrast, loop to the 2nd o', { w: 20, h: 10, angle: -20 }, (gx, xs) => xs[6] + 96 - gx],
  ['flat nib 0° (thick verticals), loop to the m', { w: 20, h: 8, angle: 0 }, (gx, xs) => xs[7] + 124 - gx],
  ['monoline-ish, loop short (g only)', { w: 15, h: 13, angle: -30 }, (gx) => 80],
];
const rows = variants.map(([label, nib, reach]) => {
  const w = layout('longroom', gaps, reach);
  const p = penStroke(w.d, nib, { taperEnds: false });
  return `<div class="r"><svg viewBox="-20 -200 ${w.width + 60} 290" style="height:240px;width:auto"><path d="${p.d}" fill="#141311"/></svg><svg viewBox="-20 -200 ${w.width + 60} 290" style="height:40px;width:auto"><path d="${p.d}" fill="#141311"/></svg><svg viewBox="-20 -200 ${w.width + 60} 290" style="height:22px;width:auto;background:#0f0e0d"><path d="${p.d}" fill="#f2f1ed"/></svg><small>${label}</small></div>`;
}).join('');
render('R5-pen-1', `<!doctype html><style>*{margin:0}body{background:#fafaf7;padding:30px;font-family:sans-serif}.r{display:flex;gap:30px;align-items:center;margin-bottom:24px}small{color:#888}</style>${rows}`, 1900, 1300, 1);
