// Round 3 study: only the light. Shafts of light from unseen windows, overlapping on one floor.
// Overlaps blend (screen on ink, multiply on paper) into new flat colors: hard edges, no gradients.
import { page, render } from './lib.ts';
const out = process.argv[2];
const K = 0.5523;
/** A patch of light: a window of width w and height h laid down by affine (k, m), scaled s, rotated rot, at (x,y). */
function shaft(w: number, h: number, k: number, m: number, s = 1) {
  const r = w / 2, sh = h - r;
  const T = (u: number, v: number) => `${(s * (u + k * v)).toFixed(2)},${(s * m * v).toFixed(2)}`;
  return `M${T(0, 0)} L${T(w, 0)} L${T(w, sh)} C${T(w, sh + K * r)} ${T(r + K * r, h)} ${T(r, h)} C${T(r - K * r, h)} ${T(0, sh + K * r)} ${T(0, sh)}Z`;
}
type S = { d: string; x: number; y: number; rot?: number; c: string };
const comp = (ss: S[], blend: string, bg: string, size: number, vb = '-10 -10 120 120') =>
  `<svg viewBox="${vb}" width="${size}" height="${size}" style="background:${bg}">${ss.map((s) => `<path d="${s.d}" transform="translate(${s.x},${s.y}) rotate(${s.rot ?? 0})" fill="${s.c}" style="mix-blend-mode:${blend}"/>`).join('')}</svg>`;

const warm = ['#ffb020', '#ff5f45', '#8f6bff'];
const warmD = ['#f5a524', '#ff7a5c', '#b9a6ff'];
const P = { ink: '#0e0d0c', paper: '#fafaf7' };
const parallel = (c: string[]) => [
  { d: shaft(16, 70, 1.15, 0.42), x: 4, y: 18, c: c[0] },
  { d: shaft(22, 74, 1.15, 0.42), x: 18, y: 30, c: c[1] },
  { d: shaft(14, 66, 1.15, 0.42), x: 30, y: 44, c: c[2] },
];
const fan = (c: string[]) => [
  { d: shaft(18, 80, 0, 1), x: 50, y: 92, rot: 180 + 28, c: c[0] },
  { d: shaft(18, 84, 0, 1), x: 50, y: 92, rot: 180, c: c[1] },
  { d: shaft(18, 80, 0, 1), x: 50, y: 92, rot: 180 - 28, c: c[2] },
];
const cross = (c: string[]) => [
  { d: shaft(22, 80, 1.1, 0.5), x: 6, y: 22, c: c[0] },
  { d: `${shaft(22, 80, 1.1, 0.5)}`, x: 94, y: 22, rot: 0, c: c[2] },
];
const fan5 = (c: string[]) => [-40, -20, 0, 20, 40].map((a, i) => ({ d: shaft(12, 78 - Math.abs(a) * 0.4, 0, 1), x: 50, y: 92, rot: 180 + a, c: c[i % 3] }));
const sets: [string, (c: string[]) => S[]][] = [['parallel', parallel], ['fan', fan], ['fan5', fan5]];
const mono = ['#f5a524', '#f5a524', '#f5a524'];
const rows = sets.map(([n, f]) => `<div class="r"><b>${n}</b>
  ${comp(f(warmD), 'screen', P.ink, 300)}${comp(f(warm), 'multiply', P.paper, 300)}${comp(f(mono.map(() => '#f5a52499')), 'screen', P.ink, 300)}
  <div class="sm" style="background:${P.ink}">${[64, 32, 16].map((s) => comp(f(warmD), 'screen', P.ink, s)).join('')}</div>
  <div class="sm" style="background:${P.paper}">${[64, 32, 16].map((s) => comp(f(warm), 'multiply', P.paper, s)).join('')}</div></div>`).join('');
await render(page(rows, `body{padding:20px}.r{display:flex;gap:14px;align-items:center;margin-bottom:14px}.r b{width:70px}.sm{display:flex;gap:12px;align-items:center;padding:20px;height:300px}`), out, 1800, 1000, 1);
