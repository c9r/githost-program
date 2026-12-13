// Cut paper. A shape is a closed loop of control points; it's smoothed (Catmull-Rom), then
// "cut": resampled into short scissor strokes that wander a little and sometimes turn a corner.
import { rng } from './gen.ts';

/** A point; a third value of 1 marks a sharp corner (a scissor turn). */
export type Pt = [number, number] | [number, number, number];
const f = (v: number) => +v.toFixed(1);

/** Closed Catmull-Rom spline through pts, sampled densely. */
export function smooth(input: Pt[], per = 24): Pt[] {
  const pts: Pt[] = input.flatMap(p => p[2] ? [p, p] : [p]);
  const n = pts.length, out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)) as Pt);
    }
  }
  return out;
}

/** The scissor: the outline becomes a chain of short, nearly straight cuts with a slight wander. */
export function cut(pts: Pt[], seed: number, o: { step?: number; wander?: number } = {}): string {
  const r = rng(seed), step = o.step ?? 14, wander = o.wander ?? 1.6;
  // resample by arc length
  const res: Pt[] = []; let acc = 0, next = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (next <= acc + d) { const t = (next - acc) / (d || 1); res.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); next += step * (0.6 + r() * 0.9); }
    acc += d;
  }
  // wander: low-frequency offset along the normal
  let w = 0;
  const out = res.map((p, i) => {
    const q = res[(i + 1) % res.length], nx = -(q[1] - p[1]), ny = q[0] - p[0], l = Math.hypot(nx, ny) || 1;
    w = w * 0.7 + (r() - 0.5) * wander;
    return [p[0] + nx / l * w, p[1] + ny / l * w] as Pt;
  });
  return 'M' + out.map(p => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';
}

export const shape = (pts: Pt[], seed: number, o?: { step?: number; wander?: number; per?: number }) => cut(smooth(pts, o?.per ?? 24), seed, o);

/** Paper: grain on the ground, and a faint lift (shadow) under each cut piece. */
export const paperDefs = (id = 'p') => `<defs>
  <filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
  <filter id="${id}s" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#000" flood-opacity=".22"/></filter>
</defs>`;

/** Flatten an opentype path's commands into closed contours of points. */
export function contours(cmds: any[], seg = 10): Pt[][] {
  const out: Pt[][] = []; let cur: Pt[] = [], x = 0, y = 0;
  for (const c of cmds) {
    if (c.type === 'M') { if (cur.length) out.push(cur); cur = [[c.x, c.y]]; x = c.x; y = c.y; }
    else if (c.type === 'L') { cur.push([c.x, c.y]); x = c.x; y = c.y; }
    else if (c.type === 'Q') { for (let i = 1; i <= seg; i++) { const t = i / seg, u = 1 - t; cur.push([u * u * x + 2 * u * t * c.x1 + t * t * c.x, u * u * y + 2 * u * t * c.y1 + t * t * c.y]); } x = c.x; y = c.y; }
    else if (c.type === 'C') { for (let i = 1; i <= seg; i++) { const t = i / seg, u = 1 - t; cur.push([u * u * u * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x, u * u * u * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y]); } x = c.x; y = c.y; }
    else if (c.type === 'Z') { if (cur.length) out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
}
