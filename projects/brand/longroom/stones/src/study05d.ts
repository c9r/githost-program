// Working study for 05, fourth pass: spill short enough that the light reads as a crack, not a flame.
import { lightMark, sliverBody } from './light.ts';
import { fontCSS, write } from './lib.ts';
const combos = [[5, 2.5], [5, 4], [7, 3], [7, 5], [9, 3]];
const G = [
  { k: 'paper', bg: '#f6f4ef', st: '#16140f', li: '#ff5a2a' },
  { k: 'night', bg: '#121110', st: '#f1ede6', li: '#ff6a3a' },
  { k: 'tile', bg: '#ff5a2a', st: '#16140f', li: '#fff6ee' },
  { k: 'ink tile', bg: '#16140f', st: '#3a342e', li: '#ffe6d2' },
];
let n = 0;
const html = `<!doctype html><meta charset=utf-8><style>${fontCSS}body{font-family:'Red Hat Text';background:#e8e5df;padding:30px}td{padding:6px 14px}svg{margin:3px;vertical-align:middle}</style><table>
${combos.map(([g, r]) => { const L = lightMark({ g, h: 70, w: 78 }); return `<tr><th>gap ${g} spill ${r}</th>${G.map((c) => `<td>${[150, 32, 16].map((s) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="background:${c.bg};border-radius:${s < 60 ? s * .22 : 8}px">${sliverBody(L, c.st, c.li, 'q' + n++, r)}</svg>`).join('')}</td>`).join('')}</tr>`; }).join('')}</table>`;
console.log(write('study05d.html', html));
