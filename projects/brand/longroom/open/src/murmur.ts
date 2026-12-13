// The murmuration: many small birds forming one shape that no one of them
// draws. A ribbon twisting in space, sampled by birds and seen in perspective:
// where the ribbon turns edge-on the flock is densest, and the far side of it
// is smaller and fainter.
import { rng } from './marks.ts';

export interface MurmurOpts {
  seed: number;
  n: number;            // birds
  w: number; h: number; // viewBox
  spine: (t: number) => [number, number, number];  // in units of h, centered
  twist: number;        // half-turns along the length
  twist0?: number;      // starting angle
  band: number;         // ribbon half-width (of h)
  thick?: number;       // volume across the ribbon (of h)
  taper?: number;
  size: number;         // bird size at depth 0
  ink: string;
  strays?: number;
  depthFade?: number;   // 0..1 how much far birds fade
}

export interface Bird { x: number; y: number; s: number; o: number; a: number }

export function birds(o: MurmurOpts): Bird[] {
  const R = rng(o.seed);
  const out: Bird[] = [];
  const cam = 4; // camera distance, in h
  for (let i = 0; i < o.n; i++) {
    const t = R();
    const v = Math.tanh((R() * 2 - 1) * 1.6) / Math.tanh(1.6); // denser toward the ribbon's middle
    const [sx, sy, sz] = o.spine(t);
    const [ax, ay, az] = o.spine(Math.min(1, t + 0.001));
    let tx = ax - sx, ty = ay - sy, tz = az - sz;
    const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    // a frame around the tangent: n1 roughly "up", n2 = t × n1
    let n1x = -ty * tx, n1y = 1 - ty * ty, n1z = -ty * tz;
    const nl = Math.hypot(n1x, n1y, n1z) || 1; n1x /= nl; n1y /= nl; n1z /= nl;
    const n2x = ty * n1z - tz * n1y, n2y = tz * n1x - tx * n1z, n2z = tx * n1y - ty * n1x;
    const th = (o.twist0 ?? 0.5) + t * Math.PI * o.twist;
    const env = Math.sin(Math.PI * t) ** (o.taper ?? 0.7);
    const bw = o.band * env, tk = (o.thick ?? 0.03) * env;
    const c = Math.cos(th), s = Math.sin(th);
    const u = (R() * 2 - 1) * tk;
    const bx = (n1x * c + n2x * s) * v * bw + (n2x * c - n1x * s) * u;
    const by = (n1y * c + n2y * s) * v * bw + (n2y * c - n1y * s) * u;
    const bz = (n1z * c + n2z * s) * v * bw + (n2z * c - n1z * s) * u;
    const X = sx + bx, Y = sy + by, Z = sz + bz;
    const p = cam / (cam + Z);
    const depth = Math.max(0, Math.min(1, (Z + 0.5)));
    out.push({
      x: o.w / 2 + X * o.h * p,
      y: o.h / 2 + Y * o.h * p,
      s: o.size * p * (0.7 + 0.6 * R()),
      o: 1 - (o.depthFade ?? 0.5) * depth,
      a: Math.atan2(ty, tx) + (R() - 0.5) * 0.6,
    });
  }
  const strays = o.strays ?? 0;
  for (let i = 0; i < strays; i++) {
    const b = out[Math.floor(R() * o.n)];
    const d = 0.04 + R() * 0.12;
    const ang = R() * Math.PI * 2;
    out.push({ x: b.x + Math.cos(ang) * d * o.h, y: b.y + Math.sin(ang) * d * o.h * 0.7, s: o.size * 0.9, o: 0.8, a: R() * 6 });
  }
  return out;
}

const f = (n: number) => +n.toFixed(2);

// fit the flock into the box with a margin (share of the smaller side)
export function fit(bs: Bird[], w: number, h: number, pad = 0.08): Bird[] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const b of bs) { x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x); y0 = Math.min(y0, b.y); y1 = Math.max(y1, b.y); }
  const m = Math.min(w, h) * pad;
  const k = Math.min((w - 2 * m) / (x1 - x0), (h - 2 * m) / (y1 - y0));
  const ox = (w - (x1 - x0) * k) / 2 - x0 * k, oy = (h - (y1 - y0) * k) / 2 - y0 * k;
  return bs.map((b) => ({ ...b, x: b.x * k + ox, y: b.y * k + oy, s: b.s }));
}

export function murmur(o: MurmurOpts & { bg?: string; pad?: number; accent?: string; accentShare?: number }): string {
  let body = '';
  const R = rng(o.seed + 999);
  for (const b of fit(birds(o), o.w, o.h, o.pad ?? 0.08)) {
    const acc = o.accent && R() < (o.accentShare ?? 0.06);
    if (acc) { body += `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${f(b.s / 2)}" fill="${o.accent}"/>`; continue; } body += `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${f(b.s / 2)}"${b.o < 0.98 ? ` fill-opacity="${f(b.o)}"` : ''}/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}">${o.bg ? `<rect width="${o.w}" height="${o.h}" fill="${o.bg}"/>` : ''}<g fill="${o.ink}">${body}</g></svg>`;
}

// spines to choose from, t in 0..1, coordinates in units of h
export const SPINES = {
  wave: (t: number): [number, number, number] => [(t - 0.5) * 1.6, -0.18 * Math.sin(t * Math.PI * 1.6 - 0.4), 0.3 * Math.cos(t * Math.PI)],
  comma: (t: number): [number, number, number] => {
    const a = t * Math.PI * 1.25;
    const r = 0.55 - 0.32 * t;
    return [Math.cos(a + 2.4) * r * 1.4 + 0.1, Math.sin(a + 2.4) * r * 0.75, 0.4 * Math.sin(t * Math.PI)];
  },
  rise: (t: number): [number, number, number] => [(t - 0.5) * 1.5, 0.25 - 0.5 * t ** 1.6 + 0.08 * Math.sin(t * 7), 0.35 * Math.sin(t * Math.PI * 1.3)],
  twist: (t: number): [number, number, number] => [(t - 0.5) * 1.7, 0.22 - 0.44 * t + 0.1 * Math.sin(t * Math.PI * 2), 0.25 * Math.sin(t * Math.PI)],
  swell: (t: number): [number, number, number] => [(t - 0.5) * 1.8, 0.12 * Math.sin(t * Math.PI * 2 + 0.5) - 0.15 * t, 0.4 * Math.sin(t * Math.PI * 0.9)],
  loop: (t: number): [number, number, number] => {
    const a = t * Math.PI * 2;
    return [Math.sin(a) * 0.62, Math.sin(2 * a) * 0.16, Math.cos(a) * 0.4];
  },
};
