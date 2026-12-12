// Working study for 05, second pass: the light as a sliver (overlap of the grown stones), by gap, spill and color.
import { lightMark, sliverBody } from './light.ts';
import { fontCSS, write } from './lib.ts';

const rows = [[4, 5], [4, 8], [6, 7], [6, 10], [8, 10]];
const grounds = [
  { k: 'paper · oak', bg: '#f4f1ea', st: '#1d1a17', li: '#b97c3e' },
  { k: 'paper · honey', bg: '#f4f1ea', st: '#1d1a17', li: '#d99a4e' },
  { k: 'paper · clay ember', bg: '#f4f1ea', st: '#1d1a17', li: '#d0603a' },
  { k: 'ink · bone stones · honey', bg: '#151311', st: '#ece6dc', li: '#dea35a' },
  { k: 'ink · dark stones · pale light', bg: '#151311', st: '#38312b', li: '#f3dcb0' },
  { k: 'ink · ink stones · pale light', bg: '#2a2520', st: '#151311', li: '#f3dcb0' },
];
let n = 0;
const html = `<!doctype html><meta charset=utf-8><style>${fontCSS}body{font-family:'Red Hat Text';background:#e6e1d7;padding:30px}td{padding:8px}svg{margin:3px;vertical-align:middle}th{font-size:14px;text-align:left}</style><table>
<tr><th></th>${grounds.map((g) => `<th>${g.k}</th>`).join('')}</tr>
${rows.map(([g, r]) => { const L = lightMark({ g }); return `<tr><th>gap ${g}, spill ${r}</th>${grounds.map((G) => `<td>${[150, 32, 16].map((s) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="background:${G.bg};border-radius:${s < 40 ? s * .22 : 6}px">${sliverBody(L, G.st, G.li, 'k' + n++, r)}</svg>`).join('')}</td>`).join('')}</tr>`; }).join('')}</table>`;
console.log(write('study05b.html', html));
