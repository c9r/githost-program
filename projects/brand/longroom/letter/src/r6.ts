// R6: the lettered word, second pass. Heavier, low-contrast pen; three g's; tail reach.
import { render } from './board.ts';
import { layout } from './letters.ts';
import { penStroke } from './pen.ts';
const gaps = [26, 26, 26, 22, 22, 20, 26];
const nib = { w: 27, h: 14, angle: -18 };
const rows: [string, any, any][] = [
  ['loop · reach to end of 2nd o', { kind: 'loop' }, (gx: number, xs: number[]) => xs[6] + 90 - gx],
  ['loop · reach to end of m', { kind: 'loop' }, (gx: number, xs: number[]) => xs[7] + 124 - gx],
  ['hook · reach to end of 2nd o', { kind: 'hook' }, (gx: number, xs: number[]) => xs[6] + 90 - gx],
  ['open two-story · reach to end of m', { kind: 'open' }, (gx: number, xs: number[]) => xs[7] + 124 - gx],
];
const html = rows.map(([label, go, reach]) => {
  const w = layout('longroom', gaps, reach, go);
  const p = penStroke(w.d, nib);
  const sv = (h: number, fg: string, bg = 'transparent') => `<svg viewBox="-24 -200 ${w.width + 60} 290" style="height:${h}px;width:auto;background:${bg}"><path d="${p.d}" fill="${fg}"/></svg>`;
  return `<div class="r">${sv(260, '#141311')}${sv(48, '#141311')}${sv(26, '#f2f1ed', '#0f0e0d')}<small>${label}</small></div>`;
}).join('');
render('R6-pen-2', `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{background:#fafaf7;padding:30px;font-family:sans-serif}.r{display:flex;gap:30px;align-items:center;margin-bottom:18px}small{color:#888}</style>${html}`, 2000, 1400, 1);
