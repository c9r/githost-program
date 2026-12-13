// Working study for 05: gap width, light shape and light color, at 160 / 32 / 16 px.
import { lightMark, lightBody } from './light.ts';
import { VF } from '../../../identity/symbol/final/src/mark.ts';
import { fontCSS, write } from './lib.ts';

const variants = [
  { k: 'gap 2.6 (stones as drawn)', L: lightMark({ g: 2.6 }) },
  { k: 'gap 5', L: lightMark({ g: 5 }) },
  { k: 'gap 8', L: lightMark({ g: 8 }) },
  { k: 'gap 6, clay stone less tilted (−24°)', L: lightMark({ g: 6, b: { ...VF.b, rot: -24 } }) },
  { k: 'gap 7, more tilted (−38°)', L: lightMark({ g: 7, b: { ...VF.b, rot: -38 } }) },
];
const grounds = [
  { k: 'paper · ink stones · oak', bg: '#f4f1ea', st: '#1d1a17', li: '#b97c3e' },
  { k: 'paper · ink stones · warm light', bg: '#f4f1ea', st: '#1d1a17', li: '#e9c48a' },
  { k: 'ink · bone stones · oak light', bg: '#151311', st: '#ece6dc', li: '#d09a58' },
  { k: 'ink · dark stones · lamp', bg: '#151311', st: '#3a332d', li: '#f0cf96' },
  { k: 'oak tile · ink stones · pale light', bg: '#a8723a', st: '#1d1a17', li: '#f6e6c8' },
];
let n = 0;
const cell = (L: ReturnType<typeof lightMark>, g: (typeof grounds)[0], mode: 'hull' | 'band') =>
  [160, 32, 16].map((s) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="background:${g.bg};border-radius:${s < 40 ? s * 0.22 : 6}px">${lightBody(L, g.st, g.li, 'x' + n++, mode)}</svg>`).join('');
const rows = variants.map((v) => `<tr><th>${v.k}</th>${grounds.map((g) => `<td>${cell(v.L, g, 'hull')}<br>${cell(v.L, g, 'band')}</td>`).join('')}</tr>`).join('');
const html = `<!doctype html><meta charset=utf-8><style>${fontCSS}body{font-family:'Red Hat Text';background:#e6e1d7;padding:30px}td{padding:8px;vertical-align:middle}svg{margin:3px;vertical-align:middle}th{font-size:14px;text-align:left;width:150px}</style>
<table><tr><th></th>${grounds.map((g) => `<th>${g.k}<br><small>top: hull · bottom: band</small></th>`).join('')}</tr>${rows}</table>`;
console.log(write('study05.html', html));
