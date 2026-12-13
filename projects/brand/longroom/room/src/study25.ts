// Study: by day, clear, straight on white: no tile at any size. Current drawing vs a small-size redraw.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const HOOK_S: Pt[] = [[36, 14], [32, 32], [38, 52], [56, 66], [74, 60], [76, 44], [64, 40]];
const HOOK_T: Pt[] = [[40, 14], [36, 34], [44, 54], [62, 62], [72, 50], [64, 40]];
const MEM = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
const BASE = { seed: 4, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.8, stemW: 0.7, glass: true, spread: 0.42, t: 0.35, members: MEM, clear: true, wash: false };
const FIT = 'translate(50,50) scale(.9) translate(-49,-41)';
let n = 0;
const mk = (o: any, s: number, g: number, bg = '') => { const id = 'm' + n++; const fit = s < 48 ? 'translate(50,50) scale(1.02) translate(-50,-42)' : bg ? 'translate(50,50) scale(.84) translate(-47,-41)' : FIT; return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block;overflow:visible"><defs>${glowFilter(g).replace('lr-glow', id)}<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafb"/><stop offset="1" stop-color="#e9f0f3"/></linearGradient></defs>${bg === 'mist' ? '<rect width="100" height="100" rx="22" fill="#f1f5f7"/>' : bg === 'pearl' ? `<rect width="100" height="100" rx="22" fill="url(#${id}t)" stroke="rgba(20,60,80,.06)" stroke-width="1"/>` : ''}<g transform="${fit}">${colony(o).replace(/lr-glow\b/g, id)}</g></svg>`; };
const cur = (s: number) => mk({ ...BASE, ...(s < 40 ? { bells: 3, groups: 5, scale: 1.5, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.4, ctrl: HOOK_S } : { ctrl: HOOK }) }, s, s > 60 ? 2.4 : s > 30 ? 1.6 : 1.2);
const px = (s: number) => (s >= 64 ? 1 : s >= 32 ? 1.1 : 1.25); // rim in display px
const red = (s: number, bg = '') => {
  const tiny = s < 28, small = s < 48;
  const o = tiny ? { bells: 2, groups: 4, scale: 1.9, headEnd: 0.38, bellScale: 1.6, stemW: 1.4, lightGlow: 2.6, ctrl: HOOK_T, bold: true }
    : small ? { bells: 3, groups: 5, scale: 1.55, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.4, ctrl: HOOK_S, bold: true }
    : { ctrl: HOOK };
  return mk({ ...BASE, ...o, lineW: s < 48 ? (100 / s) * px(s) : undefined }, s, s > 60 ? 2.4 : s > 30 ? 1.5 : 1.1, bg);
};
const row = (f: (s: number) => string, label: string) => `<div style="display:flex;gap:26px;align-items:center;padding:14px 20px;font:12px sans-serif"><span style="width:130px">${label}</span>${[128, 64, 48, 32, 24, 16].map(f).join('')}</div>`;
const tab = (f: (s: number) => string) => `<div style="background:#dfe1e5;height:40px;display:flex;align-items:flex-end;padding:0 8px;width:520px"><div style="background:#fff;height:32px;width:240px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:8px 8px 0 0;font:12px system-ui">${f(16)}<span>Overview · Longroom</span></div></div>`;
await render(page(row((x) => red(x), 'free on white') + row((x) => red(x, 'mist'), 'mist tile #f1f5f7') + row((x) => red(x, 'pearl'), 'pearl tile, graded') + `<div style="display:flex;gap:30px;padding:10px 20px">${tab((x) => red(x))}${tab((x) => red(x, 'pearl'))}</div>`, 'body{background:#fff}'), process.argv[2], 900, 620, 2);
