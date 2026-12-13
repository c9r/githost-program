// R8: the written signature, first pass: slant and pressure.
import { render } from './board.ts';
import { sigSvg, write } from './sig2.ts';
const hands = [
  ['slant .26, heavy 13', { slant: 0.26, heavy: 13, hair: 2.4 }],
  ['slant .34, heavy 16', { slant: 0.34, heavy: 16, hair: 2.2 }],
  ['slant .2, heavy 10', { slant: 0.2, heavy: 10, hair: 2.6 }],
] as const;
const rows = hands.map(([l, h]) => `<div class="r">${sigSvg('#15141a', 300, { hand: h as any })}<small>${l}</small></div>`).join('');
const sk = write();
const skel = `<svg viewBox="${sk.box.join(' ')}" style="height:300px"><path d="${sk.d}" fill="#15141a" opacity=".15"/><polyline points="${sk.skel.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#2f45ff" stroke-width="1"/></svg>`;
render('R8-written-1', `<!doctype html><style>*{margin:0}body{background:#f7f5f0;padding:30px;font-family:sans-serif}.r{margin-bottom:10px}small{color:#888}</style>${rows}${skel}`, 1800, 1600, 1);
