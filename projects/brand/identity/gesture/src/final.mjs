// The three marks, drawn for final. Exports SVG strings (viewBox 0 0 100 100) and writes svg/ files.
import fs from 'node:fs';
import { outline, centerline, knock } from './pen.mjs';
import { swell, ease, taper } from './brush.mjs';
const f = x => +x.toFixed(2);

function crossing(d) { // t of the later pass where the path crosses itself
  const p = centerline(d); let best = [1e9, 0, 0];
  for (let i = 0; i < p.length; i += 2) for (let j = i; j < p.length; j += 2) { const a = p[i], b = p[j]; if (b.t - a.t < .3 || a.t > .2) continue; const dd = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]); if (dd < best[0]) best = [dd, a.t, b.t]; }
  return best;
}

export function loopMark({ d, w, nib, gap = 2.2, win = .07, caps = ['round', 'round'], id = 'l' }) {
  const full = outline(d, w, { nib, caps });
  if (!gap) return `<path d="${full.d}"/>`;
  const [, , tc] = crossing(d);
  const over = outline(d, w, { nib, caps: ['butt', 'butt'], range: [tc - win, tc + win] });
  return `<mask id="${id}k" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="white"/>${knock(d, [tc - win * .4, tc + win * .4], w, gap)}</mask><path d="${full.d}" mask="url(#${id}k)"/><path d="${over.d}"/>`;
}

export function arcC(cx, cy, r, a0, a1) { // degrees, screen coords; returns ' C..' pieces
  const n = Math.ceil(Math.abs(a1 - a0) / 90), da = (a1 - a0) / n, k = 4 / 3 * Math.tan(da * Math.PI / 720); let s = '';
  for (let i = 0; i < n; i++) { const A = (a0 + da * i) * Math.PI / 180, Bn = (a0 + da * (i + 1)) * Math.PI / 180;
    const p0 = [cx + r * Math.cos(A), cy + r * Math.sin(A)], p1 = [cx + r * Math.cos(Bn), cy + r * Math.sin(Bn)];
    s += ` C${f(p0[0] - k * r * Math.sin(A))} ${f(p0[1] + k * r * Math.cos(A))} ${f(p1[0] + k * r * Math.sin(Bn))} ${f(p1[1] - k * r * Math.cos(Bn))} ${f(p1[0])} ${f(p1[1])}`; }
  return s;
}
const ramp = (a, b, c, t0 = .28) => t => t < t0 ? a + (b - a) * ((x => x * x * (3 - 2 * x))(t / t0)) : b + (c - b) * ((t - t0) / (1 - t0));
const leapW = (a, b, c) => t => t < .6 ? a + (b - a) * ((x => x * x * (3 - 2 * x))(t / .6)) : b - (b - c) * ((t - .6) / .4) ** 1.6;
export const NIB = { angle: 35, min: .62 };
export const LOOP_D = 'M4 75 C20 75 34 74 46 70 C54 67 62 58 66.45 50.3' + arcC(48, 38, 22, 33, -213) + ' C34 57 40 66 46 70 C56 77 70 84 80 80 C88 77 92 67 94 57';
const ROT = inner => `<g transform="translate(50 52) scale(.9) rotate(-12) translate(-50 -50)">${inner}</g>`;
export const marks = {
  leapIcon: () => `<g transform="translate(0 -3)">${marks.leap()}</g>`,
  loop: () => ROT(loopMark({ d: LOOP_D, w: ramp(3, 12, 10.5), nib: { angle: 35, min: .85 }, gap: 0 })),
  loopGap: (o = {}) => ROT(loopMark({ d: LOOP_D, w: ramp(3, 12, 10.5), nib: { angle: 35, min: .85 }, win: .09, ...o })),
  loopSmall: () => ROT(loopMark({ d: LOOP_D, w: ramp(8, 15, 14), gap: 0 })),
  loopEnds: () => ROT(loopMark({ d: LOOP_D, w: ramp(8, 12, 11), nib: { angle: 35, min: .85 }, gap: 0, caps: ['butt', 'round'] })),
  leapEnds: () => `<path d="${outline('M9 85 C13 36 56 18 68 56', leapW(8, 13, 6), { caps: ['butt', 'round'] }).d}"/><circle cx="78.5" cy="76" r="12.5"/>`,
  leap: () => `<path d="${outline('M9 85 C13 36 56 18 68 56', leapW(2, 13, 6)).d}"/><circle cx="78.5" cy="76" r="12.5"/>`,
  leapSmall: () => `<path d="${outline('M9 85 C13 36 56 18 68 56', leapW(6, 16, 10)).d}"/><circle cx="78.5" cy="76" r="14"/>`,
  leapFav: () => `<g transform="translate(50 50) scale(1.16) translate(-49 -53)">${marks.leapSmall()}</g>`,
  loopFav: () => `<g transform="translate(50 50) scale(1.1) translate(-50 -50)">${marks.loopSmall()}</g>`,
  ret: () => `<path d="${outline('M6 72 C38 72 82 68 85 44 C88 22 61 20 53 37', swell(4, 19, .45), { nib: NIB }).d}"/>`,
  retSmall: () => `<path d="${outline('M6 72 C38 72 82 68 85 44 C88 22 61 20 53 37', swell(8, 21, .45), { nib: { angle: 35, min: .8 } }).d}"/>`,
};
export const svg = (inner, color = '#1d1a16') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="${color}">${inner}</svg>`;
if (process.argv[2] === 'write') {
  fs.mkdirSync(process.argv[3], { recursive: true });
  for (const [k, fn] of Object.entries(marks)) fs.writeFileSync(`${process.argv[3]}/${k}.svg`, svg(fn()));
}
