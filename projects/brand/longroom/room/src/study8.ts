// Round 3 study: light in a long room, as pictures rather than diagrams. Flat color, hard edges.
import { page, render } from './lib.ts';
import { squircle } from './lito.ts';
const out = process.argv[2];
const K = 0.5523;
const f2 = (n: number) => n.toFixed(2);
/** window-shaped patch (arch end) through an affine map T(u,v) */
function patch(w: number, h: number, T: (u: number, v: number) => [number, number]) {
  const r = w / 2, sh = h - r, P = (u: number, v: number) => T(u, v).map(f2).join(',');
  return `M${P(0, 0)} L${P(w, 0)} L${P(w, sh)} C${P(w, sh + K * r)} ${P(r + K * r, h)} ${P(r, h)} C${P(r - K * r, h)} ${P(0, sh + K * r)} ${P(0, sh)}Z`;
}
const C = { ink: '#0e0d0c', wall: '#1b1916', paper: '#fafaf7', honey: '#f5a524', apricot: '#ff7a5c', pale: '#ffe9c2', sky: '#a9c8ff', dusk: '#8c7bff' };

// 1. Perspective: the floor of a long room, window light receding to a vanishing point.
function perspective(bg: string, c: string[]) {
  const vx = 86, vy = 34; let s = '';
  const n = 6;
  for (let i = 0; i < n; i++) {
    const t0 = Math.pow(0.62, i), t1 = t0 * 0.7; // distance falloff
    const xa = vx + (4 - vx) * t0, xb = vx + (4 - vx) * t1;
    const ya = vy + (96 - vy) * t0, yb = vy + (96 - vy) * t1;
    const spread = 46 * t0, spread2 = 46 * t1;
    s += `<path d="M${f2(xa)},${f2(ya)} L${f2(xa + spread)},${f2(ya - spread * 0.05)} L${f2(xb + spread2)},${f2(yb - spread2 * 0.05)} L${f2(xb)},${f2(yb)}Z" fill="${c[i % c.length]}"/>`;
  }
  return `<rect x="0" y="0" width="100" height="100" fill="${bg}"/>${s}`;
}
// 2. A window into the room: dark aperture, one long blade of light across its floor.
function aperture(bg: string, frame: string, c: string) {
  const id = 'ap' + Math.random().toString(36).slice(2, 6);
  const sq = squircle(50, 50, 44, 44, 3.4);
  return `<defs><clipPath id="${id}"><path d="${sq}"/></clipPath></defs><path d="${sq}" fill="${frame}"/>
  <g clip-path="url(#${id})"><path d="${patch(22, 58, (u, v) => [8 + 1.25 * (u + 1.05 * v), 56 + 0.62 * v])}" fill="${c}"/></g>`;
}
// 3. The blade alone, the light without its window.
const blade = (c: string) => `<path d="${patch(26, 66, (u, v) => [6 + 1.15 * (u + 1.0 * v), 24 + 0.62 * v])}" fill="${c}"/>`;
// 4. Skyspace: an aperture in a ceiling; its color is the time of day.
const sky = (frame: string, c: string) => `<rect x="6" y="6" width="88" height="88" rx="4" fill="${frame}"/><rect x="27" y="27" width="46" height="46" fill="${c}"/>`;
// 5. Afternoon: a long floor, light from a row of windows laid down in rhythm (horizontal).
function afternoon(c: string[]) {
  let s = '';
  for (let i = 0; i < 5; i++) s += `<path d="${patch(9, 40, (u, v) => [4 + i * 19 + (u + 0.9 * v) * 0.95, 40 + 0.5 * v])}" fill="${c[i % c.length]}"/>`;
  return s;
}
// 6. Two lights crossing: windows on both walls, their light meeting on the floor.
function crossing(c1: string, c2: string, mix: string) {
  const a = patch(24, 74, (u, v) => [4 + u + 1.0 * v, 30 + 0.55 * v]);
  const b = patch(24, 74, (u, v) => [96 - u - 1.0 * v, 30 + 0.55 * v]);
  const id = 'x' + Math.random().toString(36).slice(2, 6);
  return `<path d="${a}" fill="${c1}"/><path d="${b}" fill="${c2}"/><clipPath id="${id}"><path d="${a}"/></clipPath><path d="${b}" fill="${mix}" clip-path="url(#${id})"/>`;
}
// 7. Day: the same patch at five hours, laid over one another (dawn to dusk), flat.
function day(cs: string[]) {
  return cs.map((c, i) => { const a = -50 + i * 25, r = (a * Math.PI) / 180; const k = Math.sin(r) * 1.3, m = 0.5 + Math.cos(r) * 0.2;
    return `<path d="${patch(16, 60, (u, v) => [42 + u + k * v, 70 - m * v * -0.0 + m * v * 0 + (v * -0.0)])}" fill="none"/>` + `<path d="${patch(14, 56, (u, v) => [50 - 7 + u + k * v * 0.9, 74 - m * v])}" fill="${c}" style="mix-blend-mode:screen"/>`; }).join('');
}
const cells: [string, string, string][] = [
  ['perspective', `<svg viewBox="0 0 100 100">${perspective(C.ink, [C.honey, C.apricot, C.pale])}</svg>`, `<svg viewBox="0 0 100 100">${perspective(C.paper, [C.honey, '#e35a2a', '#c27400'])}</svg>`],
  ['aperture', `<svg viewBox="0 0 100 100">${aperture(C.ink, C.wall, C.honey)}</svg>`, `<svg viewBox="0 0 100 100">${aperture(C.paper, '#141311', C.honey)}</svg>`],
  ['blade', `<svg viewBox="0 0 100 100">${blade(C.honey)}</svg>`, `<svg viewBox="0 0 100 100">${blade('#e35a2a')}</svg>`],
  ['skyspace', `<svg viewBox="0 0 100 100">${sky('#1b1916', C.apricot)}</svg>`, `<svg viewBox="0 0 100 100">${sky('#e9e6df', C.sky)}</svg>`],
  ['afternoon', `<svg viewBox="0 0 100 100">${afternoon([C.honey, C.apricot, C.pale])}</svg>`, `<svg viewBox="0 0 100 100">${afternoon([C.honey, '#e35a2a', '#c27400'])}</svg>`],
  ['crossing', `<svg viewBox="0 0 100 100">${crossing(C.honey, C.dusk, C.pale)}</svg>`, `<svg viewBox="0 0 100 100">${crossing(C.honey, '#7b61ff', '#141311')}</svg>`],
  ['day', `<svg viewBox="0 0 100 100">${day(['#ff7a5c', '#f5a524', '#ffe9c2', '#f5a524', '#8c7bff'])}</svg>`, `<svg viewBox="0 0 100 100">${day(['#ff7a5c', '#f5a524', '#ffd27a', '#f5a524', '#8c7bff'])}</svg>`],
];
const html = page(`<div class="g">${cells.map(([n, d, l]) => `<div class="c"><div class="p" style="background:${C.ink}">${d.replace('<svg', '<svg width="300" height="300"')}</div><div class="p" style="background:${C.paper}">${l.replace('<svg', '<svg width="300" height="300"')}</div>
  <div class="s" style="background:${C.ink}">${[48, 32, 16].map((s) => d.replace('<svg', `<svg width="${s}" height="${s}"`)).join('')}</div><small>${n}</small></div>`).join('')}</div>`,
  `body{padding:16px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.p{height:310px;display:flex;align-items:center;justify-content:center}.s{display:flex;gap:14px;align-items:center;padding:10px}`);
await render(html, out, 1800, 1500, 1);
