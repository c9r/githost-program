// The figure as geometry, lr-quill. For sunlight (parallel rays) reflected inside a
// circle of radius R, a ray meeting the wall at incidence a focuses (tangentially)
// at R cos(a) / 2 along its reflection: that locus is the first caustic, a nephroid
// with its cusp at R / 2. The reflected beam then diverges from there and meets the
// wall again after 2 R cos(a); the mirror equation 1/s + 1/s' = 2 / (R cos a) with
// s = 1.5 R cos(a) gives s' = 0.75 R cos(a): the second caustic, the closed loop with
// the second cusp. These are the curves the tracer finds, as exact vectors.
export type Pt = [number, number];

export function caustics(R = 1, n = 400, cut = 0.999) {
  const first: Pt[] = [], second: Pt[] = [], strength1: number[] = [], strength2: number[] = [];
  for (let i = 0; i <= n; i++) {
    const s = -cut * R + (2 * cut * R * i) / n;
    const a = Math.asin(s / R), ca = Math.cos(a);
    const p1: Pt = [Math.sqrt(R * R - s * s), s];
    const n1: Pt = [p1[0] / R, p1[1] / R];
    let d: Pt = [1, 0]; let dot = d[0] * n1[0] + d[1] * n1[1];
    d = [d[0] - 2 * dot * n1[0], d[1] - 2 * dot * n1[1]];
    first.push([p1[0] + d[0] * (R * ca) / 2, p1[1] + d[1] * (R * ca) / 2]);
    const p2: Pt = [p1[0] + d[0] * 2 * R * ca, p1[1] + d[1] * 2 * R * ca];
    const n2: Pt = [p2[0] / R, p2[1] / R];
    dot = d[0] * n2[0] + d[1] * n2[1];
    const d2: Pt = [d[0] - 2 * dot * n2[0], d[1] - 2 * dot * n2[1]];
    second.push([p2[0] + d2[0] * 0.75 * R * ca, p2[1] + d2[1] * 0.75 * R * ca]);
    strength1.push(ca); strength2.push(ca);
  }
  return { first, second, strength1, strength2 };
}

export const rot = (p: Pt, a: number): Pt => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];

// The mark's path: the first caustic whole (rim, in to the right cusp, out to the
// rim), and the second caustic only where it lies inside the first, the loop with
// the left cusp. The arcs that hug the far wall are left out; they belong to the
// cup, and the mark has no cup.
export function markPath(angle = 0.35, n = 600) {
  const { first, second } = caustics(1, n);
  // keep the second caustic left of the first at the same height
  const xAt = (y: number) => { let best = first[0], bd = 9; for (const p of first) { const d = Math.abs(p[1] - y); if (d < bd) { bd = d; best = p; } } return best[0]; };
  const inner: Pt[][] = []; let cur: Pt[] = [];
  for (const p of second) { if (p[0] < xAt(p[1]) - 1e-3) cur.push(p); else if (cur.length) { inner.push(cur); cur = []; } }
  if (cur.length) inner.push(cur);
  const loop = inner.sort((a, b) => b.length - a.length)[0] ?? [];
  const r = (pts: Pt[]) => pts.map((p) => rot(p, angle));
  return { first: r(first), loop: r(loop) };
}

export function svgPath(pts: Pt[], scale: number, ox: number, oy: number) {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${(ox + p[0] * scale).toFixed(2)} ${(oy + p[1] * scale).toFixed(2)}`).join(' ');
}

// The small mark: two strokes, mitred at the cusps so each folds to a point.
export function smallSvg(size: number, color: string, ground?: string, weight?: number) {
  const { first, loop } = markPath();
  const s = size * 0.5, o = size / 2;
  const w = weight ?? Math.max(0.055, Math.min(0.17, 1.9 / size)) * s; // heavier as it gets smaller
  // the first caustic's horns reach the rim; trim their ends so the figure stays compact
  const f = first.slice(Math.round(first.length * 0.06), Math.round(first.length * 0.94));
  const k = 0.86; // fit inside the square with the stroke
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${ground ? `<rect width="${size}" height="${size}" fill="${ground}"/>` : ''}<g fill="none" stroke="${color}" stroke-width="${w.toFixed(2)}" stroke-linejoin="miter" stroke-miterlimit="12" stroke-linecap="round"><path d="${svgPath(f, s * k, o, o)}"/><path d="${svgPath(loop, s * k, o, o)}"/></g></svg>`;
}
