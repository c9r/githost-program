import { FORMS, tunnel } from './pierced.ts';
import { fontCSS, write } from './lib.ts';
let n = 0;
const pals = [
  { bg: '#fafaf7', stone: '#141311', wall: '#4a4540', light: '#ff8a5c' },
  { bg: '#fafaf7', stone: '#141311', wall: '#6b3a24', light: '#ffd9c2' },
  { bg: '#0f0e0d', stone: '#2a2926', wall: '#120f0d', light: '#ff8a5c' },
  { bg: '#0f0e0d', stone: '#efece6', wall: '#8c8379', light: '#ff8a5c' },
];
const offs = [[-5, 5, 0.8], [6, 6, 0.78], [-3, 8, 0.7]];
const cells = [0, 2, 4, 1].map((fi) => FORMS[fi]).flatMap((f) => offs.map(([dx, dy, k]) => `<div><p>${f.name} · far opening ${dx},${dy} ×${k}</p>${pals.map((p) => `<svg viewBox="0 0 100 100" width="190" style="background:${p.bg}">${tunnel(f, p, dx, dy, k, 'c' + n++)}</svg>`).join('')}<svg viewBox="0 0 100 100" width="32" style="background:#fafaf7">${tunnel(f, pals[0], dx, dy, k, 'c' + n++)}</svg><svg viewBox="0 0 100 100" width="16" style="background:#0f0e0d">${tunnel(f, pals[3], dx, dy, k, 'c' + n++)}</svg></div>`)).join('');
console.log(write('st.html', `<!doctype html><meta charset=utf-8><style>${fontCSS}body{font:13px 'Red Hat Text';display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin:14px}svg{margin-right:4px;vertical-align:bottom}p{margin:2px}</style>${cells}`));
