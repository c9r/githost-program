// A pen for drawing letters: skeleton paths swept by an elliptical nib held at a fixed angle,
// so the contrast comes from the hand's geometry, not from a font. Output is one unioned outline.
import { createRequire } from 'node:module';
import path from 'node:path';
import { TOOLS, toD } from './oo.ts';
const req = createRequire(path.join(TOOLS, 'x.js'));
const ClipperLib = req('clipper-lib');
const S = 100;
type Pt = { X: number; Y: number };

/** sample an absolute path (M, L, C, Q only) into subpaths of points */
export function sample(d: string, step = 0.8): [number, number][][] {
  const tok = d.match(/[MLCQ]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const out: [number, number][][] = [];
  let cur: [number, number][] = [];
  let i = 0, x = 0, y = 0, cmd = '';
  const n = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[MLCQ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { if (cur.length) out.push(cur); x = n(); y = n(); cur = [[x, y]]; cmd = 'L'; continue; }
    if (cmd === 'L') {
      const nx = n(), ny = n(); const len = Math.hypot(nx - x, ny - y); const k = Math.max(1, Math.ceil(len / step));
      for (let j = 1; j <= k; j++) cur.push([x + ((nx - x) * j) / k, y + ((ny - y) * j) / k]);
      x = nx; y = ny;
    } else if (cmd === 'C' || cmd === 'Q') {
      const p = cmd === 'C' ? [n(), n(), n(), n(), n(), n()] : [n(), n(), n(), n()];
      const ex = p[p.length - 2], ey = p[p.length - 1];
      const approx = Math.hypot(ex - x, ey - y) + Math.hypot(p[0] - x, p[1] - y) + Math.hypot(ex - p[p.length - 4], ey - p[p.length - 3]);
      const k = Math.max(2, Math.ceil(approx / step));
      for (let j = 1; j <= k; j++) {
        const t = j / k, u = 1 - t;
        if (cmd === 'C') cur.push([u * u * u * x + 3 * u * u * t * p[0] + 3 * u * t * t * p[2] + t * t * t * ex, u * u * u * y + 3 * u * u * t * p[1] + 3 * u * t * t * p[3] + t * t * t * ey]);
        else cur.push([u * u * x + 2 * u * t * p[0] + t * t * ex, u * u * y + 2 * u * t * p[1] + t * t * ey]);
      }
      x = ex; y = ey;
    }
  }
  if (cur.length) out.push(cur);
  return out;
}

export type Nib = { w: number; h: number; angle: number; taper?: number };
function nibPoly(cx: number, cy: number, nib: Nib, scale = 1): Pt[] {
  const a = (nib.angle * Math.PI) / 180, N = 18, pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const ex = (nib.w / 2) * scale * Math.cos(t), ey = (nib.h / 2) * scale * Math.sin(t);
    pts.push({ X: Math.round((cx + ex * Math.cos(a) - ey * Math.sin(a)) * S), Y: Math.round((cy + ex * Math.sin(a) + ey * Math.cos(a)) * S) });
  }
  return pts;
}
// convex hull of two nib positions (so consecutive samples join without scallops)
export function hull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a.X - b.X || a.Y - b.Y);
  const cross = (o: Pt, a: Pt, b: Pt) => (a.X - o.X) * (b.Y - o.Y) - (a.Y - o.Y) * (b.X - o.X);
  const lo: Pt[] = [], up: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/** Sweep the nib along every subpath of d; taper (0..1) thins the last part of a stroke marked with a trailing '~' segment list. */
export function penStroke(d: string, nib: Nib, o: { taperEnds?: boolean; exitTaper?: number } = {}) {
  const polys: Pt[][] = [];
  const subs = sample(d);
  subs.forEach((sub, si) => {
    const last = si === subs.length - 1 && o.exitTaper;
    for (let j = 1; j < sub.length; j++) {
      const t0 = j / sub.length;
      const sc = (tt: number) => (last ? (tt < 1 - o.exitTaper! ? 1 : 1 - 0.7 * ((tt - (1 - o.exitTaper!)) / o.exitTaper!) ** 1.5) : o.taperEnds ? 0.55 + 0.45 * Math.min(1, tt * 8, (1 - tt) * 8) : 1);
      polys.push(hull([...nibPoly(sub[j - 1][0], sub[j - 1][1], nib, sc(t0 - 1 / sub.length)), ...nibPoly(sub[j][0], sub[j][1], nib, sc(t0))]));
    }
  });
  const c = new ClipperLib.Clipper();
  c.AddPaths(polys, ClipperLib.PolyType.ptSubject, true);
  const sol: Pt[][] = [];
  c.Execute(ClipperLib.ClipType.ctUnion, sol, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
  return { d: toD(sol), polys: sol };
}
