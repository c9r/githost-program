// Working study for 05, third pass: luminous light rather than lamplight (the owner's direction: cutting-edge AI, not a bank).
import { lightMark, sliverBody, glowBody } from './light.ts';
import { fontCSS, write } from './lib.ts';
const L = lightMark({ g: 6 });
const G = [
  { k: 'paper · ink · vermilion', bg: '#f6f4ef', st: '#16140f', f: (id: string) => sliverBody(L, '#16140f', '#ff5a2a', id, 7) },
  { k: 'paper · ink · clay (today)', bg: '#f6f4ef', st: '#16140f', f: (id: string) => sliverBody(L, '#16140f', '#c2492f', id, 7) },
  { k: 'paper · ink · orange w/ core', bg: '#f6f4ef', st: '#16140f', f: (id: string) => glowBody(L, '#16140f', '#ff5a2a', '#ffd9bf', id, 7, 1.3) },
  { k: 'paper · ink · amber', bg: '#f6f4ef', st: '#16140f', f: (id: string) => sliverBody(L, '#16140f', '#ff8a2a', id, 7) },
  { k: 'night · bone · vermilion', bg: '#121110', st: '#f1ede6', f: (id: string) => sliverBody(L, '#f1ede6', '#ff6a3a', id, 7) },
  { k: 'night · dark stones · glow', bg: '#121110', st: '#2a2622', f: (id: string) => glowBody(L, '#2a2622', '#ff6a3a', '#fff1e4', id, 7, 1.3) },
  { k: 'night · ink stones on graphite · glow', bg: '#2b2824', st: '#121110', f: (id: string) => glowBody(L, '#121110', '#ff6a3a', '#fff1e4', id, 7, 1.3) },
  { k: 'vermilion tile · ink · white light', bg: '#ff5a2a', st: '#16140f', f: (id: string) => sliverBody(L, '#16140f', '#fff6ee', id, 7) },
];
let n = 0;
const html = `<!doctype html><meta charset=utf-8><style>${fontCSS}body{font-family:'Red Hat Text';background:#e8e5df;padding:30px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px}svg{margin:3px;vertical-align:middle}p{font-size:14px;margin:4px}</style>
${G.map((g) => `<div><p>${g.k}</p>${[220, 48, 32, 16].map((s) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="background:${g.bg};border-radius:${s < 60 ? s * .22 : 8}px">${g.f('q' + n++)}</svg>`).join('')}</div>`).join('')}`;
console.log(write('study05c.html', html));
