// Caustics by photon tracing, lr-quill.
// Sunlight falls straight down through a moving water surface. Each bit of surface
// is a small lens: it bends the light it carries by the slope under it. Where many
// lenses agree, light piles up into the bright net on the floor. Nothing here is
// drawn; every line is where rays happen to converge.
//
// usage: node caustic.ts <out.ppm> <width> <height> [seed] [preset]
import fs from 'node:fs';

export type Wave = { kx: number; ky: number; a: number; ph: number };
export type Ripple = { x: number; y: number; r: number; a: number }; // a ring of disturbance
export type Field = { waves: Wave[]; ripples: Ripple[] };

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// A wind sea: many waves around one heading, amplitude proportional to wavelength.
export function sea(seed: number, opts: { n?: number; lmin?: number; lmax?: number; heading?: number; spread?: number } = {}): Field {
  const r = rng(seed); const { n = 14, lmin = 60, lmax = 260, heading = 0.4, spread = 1.4 } = opts;
  const waves: Wave[] = [];
  for (let i = 0; i < n; i++) {
    const l = lmin * Math.pow(lmax / lmin, r());
    const th = heading + (r() - 0.5) * spread * 2;
    const k = (2 * Math.PI) / l;
    waves.push({ kx: k * Math.cos(th), ky: k * Math.sin(th), a: l * 0.012 * (0.6 + 0.8 * r()), ph: r() * Math.PI * 2 });
  }
  return { waves, ripples: [] };
}

// Slope of the surface at (x, y).
export function grad(f: Field, x: number, y: number): [number, number] {
  let gx = 0, gy = 0;
  for (const w of f.waves) { const c = w.a * Math.cos(w.kx * x + w.ky * y + w.ph); gx += c * w.kx; gy += c * w.ky; }
  for (const p of f.ripples) {
    const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) + 1e-6;
    // a damped ring: h = a * cos(k(d-r)) * exp(-((d-r)/w)^2)
    const k = 0.09, w = p.r * 0.5, u = d - p.r, e = Math.exp(-(u * u) / (w * w));
    const dh = p.a * e * (-k * Math.sin(k * u) - (2 * u / (w * w)) * Math.cos(k * u));
    gx += dh * dx / d; gy += dh * dy / d;
  }
  return [gx, gy];
}

// Trace: returns linear light per channel, 1.0 = undisturbed sunlight.
export type Grad = (x: number, y: number) => [number, number];
export function trace(f: Field | Grad, W: number, H: number, depth: number, opts: { ss?: number; disp?: number; ox?: number; oy?: number; scale?: number } = {}) {
  const { ss = 3, disp = 0.035, ox = 0, oy = 0, scale = 1 } = opts;
  const buf = new Float32Array(W * H * 3);
  const disps = [1 - disp, 1, 1 + disp];
  const wgt = 1 / (ss * ss);
  const pad = (opts as { pad?: number }).pad ?? Math.ceil(depth * 0.25); // rays from just outside land inside
  for (let py = -pad * ss; py < (H + pad) * ss; py++) {
    for (let px = -pad * ss; px < (W + pad) * ss; px++) {
      const x = (px + 0.5) / ss, y = (py + 0.5) / ss;
      const [gx, gy] = typeof f === 'function' ? f(ox + x * scale, oy + y * scale) : grad(f, ox + x * scale, oy + y * scale);
      for (let c = 0; c < 3; c++) {
        const D = depth * disps[c];
        const qx = x - D * gx - 0.5, qy = y - D * gy - 0.5;
        const ix = Math.floor(qx), iy = Math.floor(qy);
        if (ix < 0 || iy < 0 || ix >= W - 1 || iy >= H - 1) continue;
        const fx = qx - ix, fy = qy - iy;
        const i = (iy * W + ix) * 3 + c;
        buf[i] += wgt * (1 - fx) * (1 - fy); buf[i + 3] += wgt * fx * (1 - fy);
        buf[i + W * 3] += wgt * (1 - fx) * fy; buf[i + W * 3 + 3] += wgt * fx * fy;
      }
    }
  }
  return buf;
}

// Light on a floor. Three colors: shade where light has been taken away (I = 0),
// the floor in undisturbed sun (I = 1), and the light itself where rays pile up.
export function develop(buf: Float32Array, W: number, H: number, shade: [number, number, number], floor: [number, number, number], light: [number, number, number], glow = 0.35, gamma = 1.6) {
  const out = new Uint8Array(W * H * 3);
  const lin = (v: number) => Math.pow(v / 255, 2.2), enc = (v: number) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2));
  const S = shade.map(lin), F = floor.map(lin), L = light.map(lin);
  for (let i = 0; i < W * H; i++) {
    for (let c = 0; c < 3; c++) {
      const I = buf[i * 3 + c];
      let v: number;
      if (I < 1) v = S[c] + (F[c] - S[c]) * Math.pow(I, gamma);
      else { const t = 1 - Math.exp(-(I - 1) * glow); v = F[c] + (L[c] - F[c]) * t; }
      out[i * 3 + c] = enc(v);
    }
  }
  return out;
}

export function ppm(path: string, W: number, H: number, rgb: Uint8Array) {
  fs.writeFileSync(path, Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`), Buffer.from(rgb)]));
}

export const hex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];

if (import.meta.main) {
  const [out, w = '1200', h = '700', seed = '7', depth = '120', shade = '#5f6b78', floor = '#b9b3a6', light = '#fffdf6', glow = '0.35', lmin = '60', lmax = '260', n = '14'] = process.argv.slice(2);
  const W = +w, H = +h;
  const f = sea(+seed, { n: +n, lmin: +lmin, lmax: +lmax });
  const t0 = Date.now();
  const buf = trace(f, W, H, +depth);
  ppm(out, W, H, develop(buf, W, H, hex(shade), hex(floor), hex(light), +glow));
  console.error(`traced ${W}x${H} in ${Date.now() - t0} ms`);
}
