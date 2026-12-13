// Solargraph, lr-quill.
// A pinhole camera is a camera obscura: a dark room with one small window. Load it
// with photographic paper, leave it facing south for months, and every day the sun
// burns its own arc across the paper. Cloud leaves gaps. Nothing is erased. The
// result is a long record, made by light, one line per day.
//
// usage: node solargraph.ts <out.ppm> <width> <height> [key=value ...]
import { ppm, rng } from './caustic.ts';

export type Solar = {
  lat: number;        // latitude, degrees
  days: number;       // how many days exposed, starting at the winter solstice
  start: number;      // day of the year to start (0 = winter solstice)
  fov: number;        // horizontal field, degrees of azimuth across the width
  vfov: number;       // degrees of altitude across the height above the horizon line
  horizon: number;    // horizon line, fraction of height from the top
  cloud: number;      // 0..1, how cloudy the season is
  seed: number;
  burn: number;       // how hard a clear sun burns
  width: number;      // trail half-width, px
  fog: number;        // overall skylight exposure
};

export const defaults: Solar = { lat: 52, days: 183, start: 0, fov: 200, vfov: 75, horizon: 0.82, cloud: 0.45, seed: 3, burn: 1, width: 1.6, fog: 1 };

const rad = Math.PI / 180;

// Smooth 1D noise for weather along each day.
function noise1(r: () => number, n: number) { const v = Array.from({ length: n + 3 }, r); return (t: number) => { const x = t * n, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i] * (1 - s) + v[i + 1] * s; }; }

export function expose(W: number, H: number, s: Solar) {
  const exp = new Float32Array(W * H);  // sun burn
  const sky = new Float32Array(W * H);  // skylight fog: brighter toward where the sun travels
  const r = rng(s.seed);
  const phi = s.lat * rad;
  const hy = s.horizon * H;
  const px = (az: number) => W / 2 + (az / s.fov) * W;              // azimuth 0 = due south, centered
  const py = (alt: number) => hy - (alt / s.vfov) * hy;
  // the season's weather: some days clear, some overcast, most broken
  const season = noise1(r, 24);
  for (let d = 0; d < s.days; d++) {
    const day = s.start + d;
    const decl = -23.44 * Math.cos((2 * Math.PI * day) / 365) * rad; // winter solstice at day 0
    const dayCloud = Math.min(1, Math.max(0, season(d / s.days) * 1.2 - 0.1 + (r() - 0.5) * 0.7));
    const overcast = dayCloud > 1 - s.cloud * 0.55;
    const weather = noise1(r, 40);
    // hour angle where the sun sets
    const cosH0 = -Math.tan(phi) * Math.tan(decl), H0 = Math.acos(Math.max(-1, Math.min(1, cosH0)));
    const steps = 1400;
    let prev: [number, number] | null = null;
    for (let k = 0; k <= steps; k++) {
      const h = -H0 + (2 * H0 * k) / steps;
      const sinAlt = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(h);
      const alt = Math.asin(sinAlt) / rad;
      if (alt < 0) continue;
      const az = Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi)) / rad;
      const x = px(az), y = py(alt);
      // through cloud: thins and breaks the trail; low sun burns weaker
      const w = weather(k / steps);
      const clear = overcast ? 0 : Math.max(0, Math.min(1, (w - s.cloud * 0.8) * 3.2));
      const strength = s.burn * clear * Math.min(1, 0.25 + alt / 18);
      if (prev && strength > 0.001) {
        const seg = Math.hypot(x - prev[0], y - prev[1]);
        const n = Math.max(1, Math.ceil(seg * 2));
        for (let j = 0; j < n; j++) {
          const qx = prev[0] + ((x - prev[0]) * j) / n, qy = prev[1] + ((y - prev[1]) * j) / n;
          const R = Math.ceil(s.width * 2.5);
          for (let oy = -R; oy <= R; oy++) for (let ox = -R; ox <= R; ox++) {
            const ix = Math.round(qx) + ox, iy = Math.round(qy) + oy;
            if (ix < 0 || iy < 0 || ix >= W || iy >= H) continue;
            const dd = Math.hypot(ix - qx, iy - qy) / s.width;
            exp[iy * W + ix] += (strength * Math.exp(-dd * dd)) / n * (seg / 1);
          }
        }
      }
      prev = [x, y];
    }
  }
  // skylight: a broad glow following the band the sun travels, falling off above and below
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / hy;
    sky[y * W + x] = y < hy ? s.fog * (0.35 + 0.65 * Math.exp(-Math.pow((v - 0.62) / 0.35, 2))) * (0.75 + 0.25 * Math.cos(((x - W / 2) / W) * Math.PI)) : 0;
  }
  return { exp, sky, hy };
}

// Paper negative, scanned: the solargraph's own colors. Unexposed paper is a pale
// slate; skylight fogs it toward ochre and rose; the sun's trail burns through to
// cream, with a copper halo.
export type Tone = { paper: [number, number, number]; fog: [number, number, number]; halo: [number, number, number]; burn: [number, number, number]; ground: [number, number, number] };
export const tones: Record<string, Tone> = {
  copper: { paper: [38, 44, 58], fog: [150, 96, 78], halo: [214, 128, 72], burn: [255, 238, 205], ground: [18, 18, 22] },
  rose: { paper: [44, 40, 62], fog: [168, 110, 122], halo: [232, 150, 112], burn: [255, 242, 224], ground: [20, 18, 26] },
  day: { paper: [226, 220, 208], fog: [214, 186, 160], halo: [196, 104, 58], burn: [60, 34, 26], ground: [232, 226, 214] },
};

export function develop(W: number, H: number, e: ReturnType<typeof expose>, t: Tone, landscape?: (x: number) => number) {
  const out = new Uint8Array(W * H * 3);
  const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const ground = landscape ? y > landscape(x) : y > e.hy;
    let c: number[];
    if (ground) c = t.ground;
    else {
      const f = Math.min(1, e.sky[i] * 0.9);
      c = mix(t.paper, t.fog, f);
      const b = e.exp[i];
      c = mix(c, t.halo, 1 - Math.exp(-b * 0.6));
      c = mix(c, t.burn, 1 - Math.exp(-Math.pow(b * 0.35, 2)));
    }
    out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2];
  }
  return out;
}

if (import.meta.main) {
  const [out, w = '1200', h = '600', ...kv] = process.argv.slice(2);
  const s: Solar = { ...defaults }; let tone = 'copper';
  for (const a of kv) { const [k, v] = a.split('='); if (k === 'tone') tone = v; else (s as Record<string, number>)[k] = +v; }
  const e = expose(+w, +h, s);
  ppm(out, +w, +h, develop(+w, +h, e, tones[tone]));
}
