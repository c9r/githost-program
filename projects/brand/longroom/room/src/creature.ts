// A creature for everything: a repository is a colony, curled into its own square; an organization is a
// bloom of colonies drifting together. Seeded by name, so each is the same every time and unlike the rest.
import { colony, glowFilter, rng, hash, NIGHT, type Pt } from './colony.ts';

const PERSON = '#ffc46b', AGENT = '#8fe3ff';
const f = (n: number) => n.toFixed(2);
let uid = 0;

/** A posture: hook, wave, loop or arc, with seeded proportions, mirrored and turned to its own heading. Head first. */
export const POSTURES = ['hook', 'wave', 'hook', 'loop', 'arc', 'wave'] as const;
export function curl(seed: number, posture?: (typeof POSTURES)[number]): Pt[] {
  const r = rng(seed);
  const kind = posture ?? POSTURES[Math.floor(r() * POSTURES.length)];
  let pts: Pt[] = [];
  if (kind === 'hook') {
    const span = Math.PI * (1.1 + r() * 0.8), R = 20 + r() * 8, shrink = 0.3 + r() * 0.4;
    pts = [[0, -36], [0, -18]];
    for (let i = 0; i <= 6; i++) { const q = i / 6, a = Math.PI + q * span, rr = R * (1 - shrink * q); pts.push([R + Math.cos(a) * rr, -Math.sin(a) * rr * 0.9]); }
  } else if (kind === 'wave') {
    const amp = 8 + r() * 10, waves = 1 + r() * 0.8;
    for (let i = 0; i <= 8; i++) { const q = i / 8; pts.push([q * 90, Math.sin(q * waves * Math.PI * 2 + 0.6) * amp * (0.5 + q * 0.6)]); }
  } else if (kind === 'loop') {
    const R = 24 + r() * 6;
    pts = [[-R * 1.3, -R * 1.1]];
    for (let i = 0; i <= 8; i++) { const q = i / 8, a = -Math.PI * 0.8 + q * Math.PI * 1.75; const rr = R * (1 - q * 0.5); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  } else {
    const bend = 0.6 + r() * 0.5;
    for (let i = 0; i <= 7; i++) { const q = i / 7, a = -bend * Math.PI / 2 + q * bend * Math.PI; pts.push([Math.sin(a) * 40, -Math.cos(a) * 40 * (0.6 + r() * 0.08)]); }
  }
  // its own heading: the head may point up, sideways or down-and-across, never straight down
  const mirror = r() > 0.5 ? -1 : 1, rot = (r() - 0.5) * (kind === 'hook' ? 1.2 : 2.4);
  const c = Math.cos(rot), sn = Math.sin(rot);
  let out = pts.map(([x, y]) => [(x * c - y * sn) * mirror, x * sn + y * c] as Pt);
  // a colony swims head up or across, never hanging from its tail: flip it if the head falls below its middle
  const my = out.reduce((a, p) => a + p[1], 0) / out.length;
  if (out[0][1] > my) out = out.map(([x, y]) => [x, 2 * my - y] as Pt);
  return out;
}

/** Fit points into [lo, hi] of a 100 box, keeping proportion. */
function fit(pts: Pt[], lo: number, hi: number): Pt[] {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = (hi - lo) / Math.max(x1 - x0, y1 - y0);
  const ox = (100 - (x1 - x0) * s) / 2, oy = (100 - (y1 - y0) * s) / 2;
  return pts.map(([x, y]) => [ox + (x - x0) * s, oy + (y - y0) * s] as Pt);
}

export type Member = 'person' | 'agent';
/** A repository's colony, curled on its tile. The roster sets its lights; its name sets everything else. */
export function repoMark(name: string, roster: Member[], size: number, o: { tile?: boolean; t?: number; paper?: boolean; toon?: boolean; lit?: boolean; clear?: boolean; ground?: string } = {}) {
  const h = hash('repo/' + name), r = rng(h);
  // it grows: a small team is the head and a short body; the full curl belongs to a big one
  const full = fit(curl(h), 24, 76);
  const grown = Math.min(1, 0.4 + 0.6 * (roster.length - 2) / 14);
  const part = full.slice(0, Math.max(3, Math.round(full.length * grown)));
  const half = 17 + 9 * grown; // a young colony is smaller, and centered in its own water
  const ctrl = fit(part, 50 - half, 50 + half);
  const n = Math.max(3, Math.min(14, roster.length));
  const members = Array.from({ length: n }, (_, i) => (roster[Math.floor((i / n) * roster.length)] === 'person' ? PERSON : AGENT));
  const id = 'rm' + uid++;
  const g = size >= 100 ? 2 : size >= 40 ? 1.5 : 1.2;
  const small = size < 40;
  const c = colony({ seed: h % 997, ctrl, bells: small ? 3 : 3 + Math.floor(r() * 3), groups: small ? Math.min(n, 5) : n, scale: small ? 1.45 : 1.15 - n * 0.012, headEnd: 0.22 + r() * 0.08, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: small ? 1.4 : 1.1 + r() * 0.3, taper: true, lightGlow: small ? 2.2 : 1.6, stemW: small ? 1.15 : 0.7, glass: true, spread: 0.42, t: o.t ?? 0.35, members, paper: o.paper, toon: o.toon, lit: o.lit, clear: o.clear, glowBlend: o.lit || o.clear ? 'normal' : undefined, bold: o.toon, wash: false, lineW: o.toon || o.lit ? (100 / size) * (size >= 64 ? 1.7 : size >= 32 ? 1.25 : 0.9) : undefined } as any).replace(/lr-glow/g, id);
  const tile = o.tile === false || o.paper ? '' : o.lit || o.clear ? `<rect width="100" height="100" rx="22" fill="${o.ground ?? '#bfe5f0'}"/>` : `<rect width="100" height="100" rx="22" fill="${o.ground ?? (o.toon ? '#a9dcec' : '#071019')}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${name}"><defs>${glowFilter(g).replace('lr-glow', id)}</defs>${tile}${c}</svg>`;
}

/** An organization: a school of its repositories' colonies, swimming the same way at different depths. */
export function orgMark(name: string, repos: number, size: number, o: { toon?: boolean; lit?: boolean; clear?: boolean; ground?: string } = {}) {
  const h = hash('org/' + name), r = rng(h);
  const id = 'om' + uid++;
  const small = size < 40;
  const n = small ? 3 : Math.max(3, Math.min(5, repos));
  const heading = (r() - 0.5) * 0.6 + (r() > 0.5 ? Math.PI : 0); // left or right, a little up or down
  let out = '';
  for (let i = 0; i < n; i++) {
    const depth = i / (n - 1 || 1); // 0 near, 1 far
    const sc = 0.62 - depth * 0.28 + r() * 0.06;
    const len = 34 + r() * 16;
    // a short wave, head first along the heading
    const base: Pt[] = Array.from({ length: 6 }, (_, k) => { const q = k / 5, w = Math.sin(q * Math.PI * 1.6 + r() * 0.3 + i) * 5; return [-q * len, w] as Pt; });
    const cx = 50 + (i % 2 ? 12 : -10) + (r() - 0.5) * 14, cy = 24 + i * (52 / (n - 1 || 1)) + (r() - 0.5) * 4;
    const c = Math.cos(heading), sn = Math.sin(heading);
    const ctrl = base.map(([x, y]) => [cx + (x * c - y * sn) * sc * 1.4 + Math.cos(heading) * len * sc * 0.6, cy + (x * sn + y * c) * sc * 1.4] as Pt);
    const m = Array.from({ length: 6 }, () => (r() > 0.6 ? PERSON : AGENT));
    out += `<g opacity="${(1 - depth * (o.toon || o.lit || o.clear ? 0.35 : 0.45)).toFixed(2)}">` + colony({ seed: (h + i) % 997, ctrl, bells: small ? 2 : 3, groups: small ? 3 : 5, scale: (small ? 1.1 : 0.8) * (sc / 0.6), headEnd: 0.24, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: 1.0, taper: true, lightGlow: 1.8, stemW: small ? 1.1 : 0.75, glass: true, spread: 0.42, t: 0.35 + i * 0.3, members: m, toon: o.toon, lit: o.lit, clear: o.clear, glowBlend: o.lit || o.clear ? 'normal' : undefined, bold: o.toon, wash: false, lineW: o.toon || o.lit ? (100 / size) * (size >= 64 ? 1.4 : 1) : undefined } as any).replace(/lr-glow/g, id) + '</g>';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${name}"><defs>${glowFilter(size >= 100 ? 1.6 : 1.1).replace('lr-glow', id)}<clipPath id="${id}c"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="100" height="100" fill="${o.ground ?? (o.lit || o.clear ? '#bfe5f0' : o.toon ? '#a9dcec' : '#071019')}"/>${out}</g></svg>`;
}
void f;
