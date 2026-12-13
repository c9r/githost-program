// Generators for the lr-open marks. Pure functions returning SVG markup.
// Run by gen.ts, which writes the svg/ folder and the exploration sheets.

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => +n.toFixed(2);

// ── Star trails ───────────────────────────────────────────────────────────
// A long exposure: every trail turns around one fixed point, the pole.
// All trails end on the same radius ("now"), and begin wherever each one
// joined, so the form has one clean edge and one frayed one.
export interface TrailsOpts {
  seed: number;
  rings: number;       // number of trails
  r0: number;          // innermost radius (of 100)
  r1: number;          // outermost radius
  now: number;         // angle (deg, 0 = up, clockwise) where every trail ends
  minSweep: number;    // shortest trail, degrees
  maxSweep: number;    // longest trail
  width: number;       // stroke width at r1 (inner rings thinner)
  ink: string;
  pole: string;
  poleR: number;
  fade?: boolean;      // trails fade in from their start
  id?: string;
  sky?: boolean;       // sweeps and brightness random, few bright and many faint
  warm?: string;       // optional second star color, mixed in at random
  jitter?: number;     // degrees by which trail ends may fall short of "now"
  head?: boolean;      // a round, full-strength head where each trail ends
}

function polar(r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
}

function arc(r: number, from: number, to: number) {
  const [x0, y0] = polar(r, from);
  const [x1, y1] = polar(r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M${f(x0)} ${f(y0)}A${f(r)} ${f(r)} 0 ${large} 1 ${f(x1)} ${f(y1)}`;
}

export function trails(o: TrailsOpts): string {
  const R = rng(o.seed);
  const id = o.id ?? `t${o.seed}`;
  let defs = '';
  let body = '';
  for (let i = 0; i < o.rings; i++) {
    const t = o.rings === 1 ? 1 : i / (o.rings - 1);
    const r = o.r0 + (o.r1 - o.r0) * t;
    // longer trails toward the outside, with jitter, so the frayed edge spirals
    let sweep: number, w: number, op = 1;
    let ink = o.ink;
    if (o.sky) {
      sweep = o.minSweep + (o.maxSweep - o.minSweep) * R() ** 0.8;
      const mag = R() ** 2.2; // few bright, many faint
      w = o.width * (0.45 + 1.4 * mag);
      op = 0.35 + 0.65 * mag;
      if (o.warm && R() < 0.22) ink = o.warm;
    } else {
      const base = o.minSweep + (o.maxSweep - o.minSweep) * (0.35 + 0.65 * t);
      sweep = Math.max(o.minSweep, Math.min(o.maxSweep, base * (0.55 + 0.7 * R())));
      w = o.width * (0.55 + 0.45 * t) * (0.8 + 0.4 * R());
    }
    const from = o.now - sweep;
    if (o.fade) {
      // the trail brightens along its length: drawn as short segments, each a
      // little more opaque, so the fade follows the arc exactly
      // stacked layers that all end at "now" and start progressively later,
      // so opacity builds toward the end with no seams
      const n = 10;
      const a = 1 - (1 - op) ** (1 / n) || op / n;
      const alpha = op >= 0.999 ? 0.36 : Math.max(a, 0.04);
      const end = o.now - (o.jitter ?? 0) * R();
      for (let k = 0; k < n; k++) {
        const a0 = from + sweep * (k / n) ** 0.8;
        body += `<path d="${arc(r, a0, end)}" stroke="${ink}" stroke-opacity="${f(alpha)}" stroke-width="${f(w)}" stroke-linecap="${k === 0 ? 'butt' : 'butt'}"/>`;
      }
      if (o.head) {
        const [hx, hy] = polar(r, end);
        body += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(w / 2)}" fill="${ink}" fill-opacity="${f(op)}"/>`;
      }
    } else {
      body += `<path d="${arc(r, from, o.now)}" stroke="${ink}" stroke-opacity="${op}" stroke-width="${f(w)}"/>`;
    }
  }
  const pole = o.poleR > 0 ? `<circle cx="50" cy="50" r="${o.poleR}" fill="${o.pole}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${defs}</defs><g fill="none" stroke-linecap="round">${body}</g>${pole}</svg>`;
}

// ── The stroke ────────────────────────────────────────────────────────────
// One brushstroke laid down by many bristles. Each bristle carries its own
// ink and runs dry at its own point, so the stroke is one gesture made of
// many hands.
export interface StrokeOpts {
  seed: number;
  bristles: number;
  w: number; h: number;              // viewBox
  path: (t: number) => [number, number];  // spine, t in 0..1
  width: (t: number) => number;      // stroke width along the spine
  dry: number;                       // 0 = wet, 1 = very dry
  hair: number;                      // bristle stroke width
  ink: string | ((i: number, n: number) => string);
  steps?: number;
}

export function stroke(o: StrokeOpts): string {
  const R = rng(o.seed);
  const steps = o.steps ?? 160;
  let body = '';
  for (let b = 0; b < o.bristles; b++) {
    const off = (b / (o.bristles - 1)) * 2 - 1; // -1..1 across the brush
    const jitter = (R() - 0.5) * 0.05;
    // bristles at the edges start later and run dry sooner
    const edge = Math.abs(off);
    const start = Math.max(0, R() * 0.05 + edge ** 3 * 0.12);
    const end = 1 - (R() ** 2) * o.dry * (0.25 + 0.6 * edge) - edge ** 4 * 0.1;
    const wob = R() * 6.28;
    const hw = o.hair * (0.55 + 0.9 * R()) * (1 - 0.35 * edge);
    const ink = typeof o.ink === 'function' ? o.ink(b, o.bristles) : o.ink;
    // gaps: where the bristle skips
    const gaps: [number, number][] = [];
    const ng = Math.floor(R() * (1 + o.dry * 4 * (0.3 + edge)));
    for (let g = 0; g < ng; g++) {
      const c = start + (end - start) * (0.25 + 0.75 * R());
      gaps.push([c, c + 0.01 + R() * 0.06 * o.dry]);
    }
    const inGap = (t: number) => gaps.some(([a, z]) => t > a && t < z);
    let d = '';
    let pen = false;
    for (let s = 0; s <= steps; s++) {
      const t = start + ((end - start) * s) / steps;
      if (inGap(t)) { pen = false; continue; }
      const [x, y] = o.path(t);
      const [x2, y2] = o.path(Math.min(1, t + 0.002));
      const [xa, ya] = o.path(Math.max(0, t - 0.002));
      let nx = -(y2 - ya), ny = x2 - xa;
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const spread = (off + jitter + 0.012 * Math.sin(t * 9 + wob)) * o.width(t) / 2;
      const px = x + nx * spread, py = y + ny * spread;
      d += `${pen ? 'L' : 'M'}${f(px)} ${f(py)}`;
      pen = true;
    }
    if (d) body += `<path d="${d}" stroke="${ink}" stroke-width="${f(hw)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.w} ${o.h}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

// ── The trails mark ───────────────────────────────────────────────────────
// A few trails, drawn crisp: each begins as broken points and becomes a solid
// line as it reaches "now". Faint to sure, by drawing alone, no gradient.
export interface TrailMarkOpts {
  rings: { r: number; sweep: number; w: number }[];
  now: number;        // degrees, 0 = up, clockwise
  ink: string;
  pole?: string;
  poleR?: number;
  dashes?: number;    // how many broken pieces before the solid run
  solid?: number;     // share of the sweep that is solid
  bg?: string;        // optional tile
  tileR?: number;
}

export function trailMark(o: TrailMarkOpts): string {
  let body = '';
  const nd = o.dashes ?? 4, solid = o.solid ?? 0.45;
  for (const { r, sweep, w } of o.rings) {
    const from = o.now - sweep;
    const sEnd = o.now, sStart = o.now - sweep * solid;
    body += `<path d="${arc(r, sStart, sEnd)}" stroke-width="${w}"/>`;
    // broken lead-in: pieces grow and gaps shrink toward the solid run
    const lead = sweep * (1 - solid);
    let a = from;
    const weights = Array.from({ length: nd }, (_, k) => k + 1);
    const total = weights.reduce((x, y) => x + y, 0);
    for (let k = 0; k < nd; k++) {
      const span = (lead * weights[k]) / total;
      const piece = span * (0.25 + 0.5 * (k / nd));
      const minDeg = (w * 0.2 * 180) / (Math.PI * r); // keep a dot at least round
      const start = a + span - Math.max(piece, minDeg);
      body += `<path d="${arc(r, start, a + span - span * 0.0)}" stroke-width="${w}" stroke-opacity="${f(0.4 + 0.6 * (k + 1) / (nd + 1))}"/>`;
      a += span;
    }
  }
  const tile = o.bg ? `<rect width="100" height="100" rx="${o.tileR ?? 22}" fill="${o.bg}"/>` : '';
  const pole = o.poleR ? `<circle cx="50" cy="50" r="${o.poleR}" fill="${o.pole ?? o.ink}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${tile}<g fill="none" stroke="${o.ink}" stroke-linecap="round">${body}</g>${pole}</svg>`;
}
