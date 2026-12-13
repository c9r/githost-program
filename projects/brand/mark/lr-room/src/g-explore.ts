// Board comparing the G spines at real sizes, with the H3 curl and its mirror for reference.
import path from 'node:path';
import { page, render } from '../../../longroom/room/src/lib.ts';
import { curl3, GROUND, type Ground } from './marks.ts';
import { gcurl, SPINES } from './g.ts';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const svg = (inner: string, s: number, extra = '') => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block;flex-shrink:0;color:#1f2328" ${extra}>${inner}</svg>`;
const mirror = (s: string) => `<g transform="translate(100,0) scale(-1,1)">${s}</g>`;
const rows: [string, (g: Ground | 'ink', small: boolean) => string][] = [
  ['H3', (g, s) => curl3(g, { small: s })], ['H3 mirrored', (g, s) => mirror(curl3(g, { small: s }))],
  ...Object.keys(SPINES).map((v) => [`G-${v}`, (g: Ground | 'ink', s: boolean) => gcurl(g, { small: s, v })] as [string, (g: Ground | 'ink', small: boolean) => string]),
];
const row = ([name, fn]: (typeof rows)[number]) => `<div style="display:flex;gap:18px;align-items:center;margin-bottom:14px"><b style="width:110px">${name}</b>
${(['day', 'night'] as Ground[]).map((g) => `<div style="background:${GROUND[g].paper};padding:12px;border-radius:10px;display:flex;gap:14px;align-items:center">${[120, 40, 20, 16].map((s) => svg(fn(g, s <= 20), s)).join('')}<span style="font:600 18px 'Red Hat Text';color:${GROUND[g].ink};display:flex;gap:6px;align-items:center">${svg(fn(g, true), 20)}githost</span></div>`).join('')}
<div style="display:flex;gap:12px;align-items:center">${svg(fn('ink', false), 64)}${svg(fn('ink', true), 16)}</div></div>`;
await render(page(rows.map(row).join(''), `body{font-family:'Red Hat Text';padding:30px;background:#e9e7e2;width:1500px}`), path.join(HERE, '..', 'g', 'explore.webp'), 1500, 900, 2);
