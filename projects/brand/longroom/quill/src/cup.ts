// The light in a cup, lr-quill.
// Sun falls into a round vessel from one side. The far wall throws its light
// back across the dark surface inside. Each reflected ray goes its own way, and
// where they cross most densely the light draws a bright curve with a point in
// it: a caustic. No ray carries the curve. It exists only where they agree.
//
// usage: node cup.ts <out.ppm> <size> [palette] [key=value ...]
//   keys: sun lift reach spread bounce bounces sheen gain rim ss
import { ppm, hex, rng } from './caustic.ts';

export type Cup = {
  sun: number;      // direction the light travels, radians (0 = left to right)
  lift: number;     // offset of the lit crescent, fraction of R (a low sun shades more)
  reach: number;    // where along its path a reflected ray settles (0..1)
  spread: number;   // and how widely
  bounce: number;   // wall reflectance
  bounces: number;  // 1: one cusp; 2: the curve folds back with a second
  sheen: number;    // direct light on the surface, 0..1
  gain: number;     // how much light the wall catches, against direct sun
  rim: number;      // rim width, fraction of R
  wobble: number;   // how far the hand-thrown wall leans, radians
  seed: number;
};

export const defaults: Cup = { sun: 0.35, lift: 0.55, reach: 0.4, spread: 0.38, bounce: 0.9, bounces: 2, sheen: 0.1, gain: 0.55, rim: 0.085, wobble: 0, seed: 1 };

// Light on the surface inside, in units of direct sun.
export function light(W: number, H: number, cx: number, cy: number, R: number, p: Cup, rays = Math.round(R * 900)) {
  const buf = new Float32Array(W * H);
  const dx = Math.cos(p.sun), dy = Math.sin(p.sun);
  const sx = cx + dx * p.lift * R, sy = cy + dy * p.lift * R;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const b = R - Math.hypot(x + 0.5 - sx, y + 0.5 - sy);
    buf[y * W + x] = p.sheen * Math.max(0, Math.min(1, (b + R * 0.03) / (R * 0.06)));
  }
  const nx = -dy, ny = dx, step = 0.5, G = p.gain * R;
  const r = rng(p.seed), hand = [2, 3, 5, 7, 11].map((m) => ({ m, a: (p.wobble * (r() - 0.5) * 2) / m, ph: r() * Math.PI * 2 }));
  for (let k = 0; k < rays; k++) {
    const s = -R + (2 * R * (k + 0.5)) / rays;
    const along = Math.sqrt(R * R - s * s);
    let px = cx + nx * s + dx * along, py = cy + ny * s + dy * along, vx = dx, vy = dy;
    let carried = (2 * R) / rays * G;
    for (let b = 0; b < p.bounces; b++) {
      // a thrown cup is not quite round: its wall leans a little, differently all the way round
      const th = Math.atan2(py - cy, px - cx);
      let lean = 0; for (const h of hand) lean += h.a * Math.sin(h.m * th + h.ph);
      const mx = Math.cos(th + lean), my = Math.sin(th + lean), d = vx * mx + vy * my;
      vx -= 2 * d * mx; vy -= 2 * d * my;
      const ox = px - cx, oy = py - cy, bb = ox * vx + oy * vy, cc = ox * ox + oy * oy - R * R;
      const t = -bb + Math.sqrt(Math.max(0, bb * bb - cc));
      carried *= p.bounce * (b ? 0.55 : 1);
      const n = Math.max(1, Math.floor(t / step));
      let norm = 0; const prof = new Float32Array(n);
      for (let j = 0; j < n; j++) { const z = (j / n - p.reach) / p.spread; prof[j] = Math.exp(-z * z); norm += prof[j]; }
      for (let j = 0; j < n; j++) {
        const qx = px + vx * j * step - 0.5, qy = py + vy * j * step - 0.5;
        const ix = Math.floor(qx), iy = Math.floor(qy);
        if (ix < 0 || iy < 0 || ix >= W - 1 || iy >= H - 1) continue;
        const fx = qx - ix, fy = qy - iy, e = (carried * prof[j]) / norm, i = iy * W + ix;
        buf[i] += e * (1 - fx) * (1 - fy); buf[i + 1] += e * fx * (1 - fy); buf[i + W] += e * (1 - fx) * fy; buf[i + W + 1] += e * fx * fy;
      }
      px += vx * t; py += vy * t;
    }
  }
  return buf;
}

export type Palette = { page: string; rim: string; rimShade: string; well: string; light: string; glow: number };
export const palettes: Record<string, Palette> = {
  day: { page: '#efeae1', rim: '#fbf9f5', rimShade: '#d9d3c8', well: '#13161d', light: '#ffe3ad', glow: 0.9 },
  night: { page: '#0b0d11', rim: '#262a31', rimShade: '#16191e', well: '#05070a', light: '#ffe3ad', glow: 0.9 },
  ink: { page: '#efeae1', rim: '#efeae1', rimShade: '#efeae1', well: '#1b2a4a', light: '#ffe9bd', glow: 0.9 },
  inkNight: { page: '#0e1526', rim: '#0e1526', rimShade: '#0e1526', well: '#1b2a4a', light: '#ffe9bd', glow: 0.9 },
};

const lin = (v: number) => Math.pow(v / 255, 2.2), enc = (v: number) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2));
const L = (h: string) => hex(h).map(lin);
const sat = (v: number) => Math.max(0, Math.min(1, v));

// The whole mark: page, porcelain rim, the dark well and its light.
export function mark(S: number, p: Cup, pal: Palette, R = S * 0.36, contrast = 2.2) {
  const cx = S / 2, cy = S / 2, Ro = R * (1 + p.rim);
  const buf = light(S, S, cx, cy, R, p);
  const page = L(pal.page), rim = L(pal.rim), rimS = L(pal.rimShade), well = L(pal.well), lt = L(pal.light);
  const out = new Uint8Array(S * S * 3);
  const dx = Math.cos(p.sun), dy = Math.sin(p.sun);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const ux = x + 0.5 - cx, uy = y + 0.5 - cy, r = Math.hypot(ux, uy);
    const inWell = sat(R - r + 0.5), inCup = sat(Ro - r + 0.5);
    // the rim catches the sun on its far side and shades on its near side
    const facing = r > 0 ? (ux * dx + uy * dy) / r : 0;
    const rs = sat(0.5 - 0.5 * facing);
    const I = buf[y * S + x];
    const t = 1 - Math.exp(-Math.pow(I * pal.glow, contrast));
    for (let c = 0; c < 3; c++) {
      const w = well[c] + (lt[c] - well[c]) * t;
      const rc = rim[c] + (rimS[c] - rim[c]) * rs * 0.6;
      const v = page[c] * (1 - inCup) + inCup * (rc * (1 - inWell) + w * inWell);
      out[(y * S + x) * 3 + c] = enc(v);
    }
  }
  return out;
}

if (import.meta.main) {
  const [out, size = '800', palette = 'day', ...kv] = process.argv.slice(2);
  const p: Cup = { ...defaults };
  for (const a of kv) { const [k, v] = a.split('='); (p as Record<string, number>)[k] = +v; }
  ppm(out, +size, +size, mark(+size, p, palettes[palette], +size * 0.36, +(process.env.CONTRAST ?? 2.2)));
}
