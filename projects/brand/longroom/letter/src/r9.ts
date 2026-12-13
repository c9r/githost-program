// R9: from copperplate toward a quick signature: lower contrast (a felt pen, not a dip pen), more slant, forward stretch, decay.
import { render } from './board.ts';
import { sigSvg } from './sig2.ts';
const v: [string, any][] = [
  ['dip pen (R8), for reference', { hand: { slant: 0.26, heavy: 13, hair: 2.4 } }],
  ['felt pen, quick: slant .32, heavy 8 / hair 3, stretch 1.15, decay .22', { hand: { slant: 0.32, heavy: 8, hair: 3 }, quick: { stretch: 1.15, decay: 0.22, lTall: 1.1 } }],
  ['marker, quick: heavy 11 / hair 5, stretch 1.18, decay .3', { hand: { slant: 0.34, heavy: 11, hair: 5 }, quick: { stretch: 1.18, decay: 0.3, lTall: 1.15 } }],
  ['fine liner, fast: heavy 5.5 / hair 3, stretch 1.22, decay .35', { hand: { slant: 0.36, heavy: 5.5, hair: 3 }, quick: { stretch: 1.22, decay: 0.35, lTall: 1.2 } }],
];
const rows = v.map(([l, o]) => `<div class="r">${sigSvg('#15141a', 260, o)}${sigSvg('#2f45ff', 60, o)}${sigSvg('#f1f0ec', 34, { ...o, style: 'background:#0e0e13;padding:6px 10px' })}<small>${l}</small></div>`).join('');
render('R9-written-2', `<!doctype html><style>*{margin:0}body{background:#f7f5f0;padding:30px;font-family:sans-serif}.r{margin-bottom:16px;display:flex;align-items:center;gap:30px;flex-wrap:wrap}small{color:#888;width:100%}</style>${rows}`, 2000, 1700, 1);
