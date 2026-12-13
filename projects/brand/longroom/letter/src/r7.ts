// R7: weight and temperament: the loop g at three pens, and the g alone.
import { render } from './board.ts';
import { g, layout } from './letters.ts';
import { penStroke } from './pen.ts';
const gaps = [26, 26, 26, 22, 22, 20, 26];
const reach = (gx: number, xs: number[]) => xs[6] + 90 - gx;
const nibs: [string, any][] = [['medium, cool (0°)', { w: 19, h: 11, angle: 0 }], ['medium, warm (−24°)', { w: 21, h: 9, angle: -24 }], ['bold (−18°)', { w: 27, h: 14, angle: -18 }], ['light (−20°)', { w: 13, h: 7, angle: -20 }]];
const html = nibs.map(([label, nib]) => {
  const w = layout('longroom', gaps, reach, { kind: 'loop' });
  const p = penStroke(w.d, nib);
  const gg = penStroke(g(150, { kind: 'loop', lift: 8 }).d, nib);
  const sv = (h: number, fg: string, bg = 'transparent') => `<svg viewBox="-24 -200 ${w.width + 60} 290" style="height:${h}px;width:auto;background:${bg}"><path d="${p.d}" fill="${fg}"/></svg>`;
  const gs = (h: number, fg: string, bg: string) => `<svg viewBox="-20 -118 190 200" style="height:${h}px;width:auto;background:${bg}"><path d="${gg.d}" fill="${fg}"/></svg>`;
  return `<div class="r">${sv(230, '#141311')}${gs(200, '#141311', '#f2f1ed')}${gs(200, '#f2f1ed', '#0f0e0d')}<small>${label}</small></div>`;
}).join('');
render('R7-pen-3', `<!doctype html><meta charset="utf-8"><style>*{margin:0}body{background:#fafaf7;padding:30px;font-family:sans-serif}.r{display:flex;gap:30px;align-items:center;margin-bottom:18px}small{color:#888}</style>${html}`, 1900, 1200, 1);
