// Study 4: a history as a surface. Commits land left to right in time; each
// is a drop. Every so often the past is worked (a comb, a pull, a curl).
// The left is old and deeply folded; the right edge is fresh, round ink.
import { Surface, rng } from './marble.ts';
import fs from 'node:fs';

const out = process.argv[2] ?? 'study4.html';
const W = 1600, H = 800;

const PALS: Record<string, { bg: string; inks: string[] }> = {
  ultramarine: { bg: '#f3efe6', inks: ['#2236e0', '#121318', '#a9b9ff', '#2236e0', '#ec4a26'] },
  night: { bg: '#0d0e14', inks: ['#e9e4d8', '#3d55ff', '#e9e4d8', '#8a9bff', '#ff6a3d'] },
};

export function history(seed: string, inks: string[], bg: string, n = 220, rare = 0.05) {
  const r = rng(seed), s = new Surface(2.2);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const x = 80 + t * (W - 160) + (r() - .5) * 120, y = H * (.15 + .7 * r());
    const big = r() < 0.12;
    const rad = big ? 34 + r() * 30 : 10 + r() * 18;
    const c = r() < rare ? inks[4] : inks[Math.floor(r() * 4)];
    if (big) { // a stone: drop within drop, paper between
      s.drop(x, y, rad, c); s.drop(x, y, rad * .6, bg); s.drop(x, y, rad * .45, inks[(i + 1) % 4]);
    } else s.drop(x, y, rad, c);
    if (i % 24 === 23) { // a round ends: the past is worked
      const front = x - 60;
      const kind = Math.floor(r() * 3);
      if (kind === 0) for (let yy = 40; yy < H; yy += 70) s.tineExp(0, yy, 0, -(30 + r() * 40), 14); // pull back
      else if (kind === 1) s.wave(0, 10 + r() * 14, 260 + r() * 200, r() * 6);
      else s.swirl(front * r(), H * (.2 + .6 * r()), (r() < .5 ? -1 : 1) * (2 + r() * 2), 60 + r() * 60);
    }
  }
  s.prune(0.03);
  return s;
}

if (import.meta.main) {
  let html = `<html><body style="margin:0;background:#ccc">`;
  for (const [name, p] of Object.entries(PALS)) {
    const t0 = Date.now(); const s = history('longroom', p.inks, p.bg);
    const pts = s.inks.reduce((a, i) => a + i.pts.length, 0);
    console.log(name, Date.now() - t0, 'ms', pts, 'points');
    html += `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block"><rect width="${W}" height="${H}" fill="${p.bg}"/>${s.svg()}</svg>`;
  }
  fs.writeFileSync(out, html + '</body></html>');
}
