// githost marks that grow out of the word. Pure, deterministic functions from options to an SVG string.
// No I/O, no randomness: the same input gives the same bytes.
//
//   lantern(o)  a two-story g: the type's bowl above, and below it the critters' fine line, curling in to hold a light
//
// Every mark is drawn in a 100 × 100 box. Options choose the ground's mood (day, night), a one-color
// silhouette (mono), and a small drawing for 16–20px (small), whose fine line is heavier and whose
// light is larger, as the critters' own small drawings are.

export type Mood = 'day' | 'night';
export type Opts = { mood?: Mood; mono?: string; small?: boolean; size?: number; label?: string; id?: string };
type P = [number, number];

/** The UI's own ink and the light's colors (githost apps/web tokens.css, kit tokens.json, colony.ts CREATURE). */
export const INK = { day: '#1d1a17', night: '#ece8e1' } as const;
export const LIGHT = {
  day: { core: '#fffaf0', body: '#ff9a14', rim: 'rgba(230,140,30,.55)', glow: '#ff9f1a' },
  night: { core: '#fff4dc', body: '#ffc46b', rim: 'rgba(255,214,160,.0)', glow: '#ffc46b' },
} as const;

const f = (n: number) => (Math.round(n * 100) / 100).toString();
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

// ——— a stroke whose width changes along its length, drawn as one filled outline ———

type Seg = [P, P, P, P]; // cubic Bézier
const bez = ([a, b, c, d]: Seg, t: number): P => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
};

/** Samples a chain of cubics about every `step` units: points with their normalized length position s in [0, 1]. */
function sample(segs: Seg[], step = 0.9) {
  const pts: P[] = [];
  segs.forEach((sg, i) => {
    const n = Math.max(1, Math.ceil(Math.hypot(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]) + Math.hypot(sg[2][0] - sg[1][0], sg[2][1] - sg[1][1]) + Math.hypot(sg[3][0] - sg[2][0], sg[3][1] - sg[2][1])) / step);
    for (let k = i ? 1 : 0; k <= n; k++) pts.push(bez(sg, k / n));
  });
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = len[len.length - 1];
  return pts.map((p, i) => ({ p, s: len[i] / L }));
}

/** The outline of a stroke along `segs` whose width at length position s is w(s). Round ends where the width is above zero. */
function taper(segs: Seg[], w: (s: number) => number, caps = true) {
  const pts = sample(segs);
  const L: P[] = [], R: P[] = [];
  pts.forEach(({ p, s }, i) => {
    const a = pts[Math.max(0, i - 1)].p, b = pts[Math.min(pts.length - 1, i + 1)].p;
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const nx = -dy / n, ny = dx / n, h = w(s) / 2;
    L.push([p[0] + nx * h, p[1] + ny * h]);
    R.push([p[0] - nx * h, p[1] - ny * h]);
  });
  const path = (q: P[]) => q.map((p) => `${f(p[0])},${f(p[1])}`).join('L');
  let d = `M${path(L)}L${path(R.reverse())}Z`;
  if (caps) for (const { p, s } of [pts[0], pts[pts.length - 1]]) { const r = w(s) / 2; if (r > 0.3) d += circle(p, r); }
  return d;
}
const circle = ([x, y]: P, r: number) => `M${f(x - r)},${f(y)}a${f(r)},${f(r)} 0 1,0 ${f(2 * r)},0a${f(r)},${f(r)} 0 1,0 ${f(-2 * r)},0Z`;
const smooth = (a: number, b: number, t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

// ——— the light: the critters' point of light, a pale core in a colored body, blooming by night ———

function light(c: P, r: number, o: Opts, id: string) {
  if (o.mono) return `<path d="${circle(c, r)}" fill="${o.mono}"/>`;
  const L = LIGHT[o.mood ?? 'day'], night = o.mood === 'night';
  const bloom = `<g filter="url(#${id}b)"><circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * (o.small ? 1.6 : night ? 2.6 : 2.0))}" fill="${L.glow}" opacity="${night ? (o.small ? 0.45 : 0.55) : 0.4}"/></g>`;
  const body = `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="${L.body}"/>`;
  const core = `<circle cx="${f(c[0] - r * 0.12)}" cy="${f(c[1] - r * 0.14)}" r="${f(r * (o.small ? 0.42 : 0.5))}" fill="${L.core}"/>`;
  return bloom + body + core;
}
const defs = (id: string, blur: number) => `<defs><filter id="${id}b" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${f(blur)}"/></filter></defs>`;

function svg(o: Opts, inner: string, viewBox = '0 0 100 100') {
  const size = o.size ?? 100;
  const a11y = o.label ? `role="img" aria-label="${esc(o.label)}"` : 'aria-hidden="true" focusable="false"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size}" height="${size}" ${a11y}>${inner}</svg>`;
}

/** Cubics through anchors with given directions (in degrees, y down), each control a third of the chord out: smooth by construction. */
function through(anchors: [number, number, number][], pull = 1): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [x1, y1, a1] = anchors[i], [x2, y2, a2] = anchors[i + 1];
    const d = (Math.hypot(x2 - x1, y2 - y1) / 3) * pull, r1 = (a1 * Math.PI) / 180, r2 = (a2 * Math.PI) / 180;
    out.push([[x1, y1], [x1 + Math.cos(r1) * d, y1 + Math.sin(r1) * d], [x2 - Math.cos(r2) * d, y2 - Math.sin(r2) * d], [x2, y2]]);
  }
  return out;
}
const ellipse = (cx: number, cy: number, rx: number, ry: number, cw = true) =>
  `M${f(cx - rx)},${f(cy)}a${f(rx)},${f(ry)} 0 1,${cw ? 1 : 0} ${f(2 * rx)},0a${f(rx)},${f(ry)} 0 1,${cw ? 1 : 0} ${f(-2 * rx)},0Z`;

// A two-story g, so it never repeats the word's own single-story g. The upper story is a bowl with the type's
// weight and Red Hat's flat ear. The lower story is the critters' line: it leaves the bowl at weight, thins at once,
// swings out and round, and curls in to hold a light, the way a critter's light hangs from its line.
/** The lantern's lower story, large drawing: a neck off the bowl's foot that meets an ellipse tangentially, and the
 *  ellipse, once round, tightening into a curl whose center drifts left so the light never sits dead center. */
function neckAndCurl(foot: P, footDir: number): { link: Seg[]; curl: Seg[] } {
  const c: P = [50.5, 71], c2: P = [33, 70], rx = 31, ry = 16.5, tilt = (-5 * Math.PI) / 180;
  const t0 = -1.2, t1 = 2.446, t2 = 5.587; // the curl's turn and end are fixed; t0 is where the link arrives
  const at = (t: number): P => {
    const u = smooth(t1, t2, t), k = 1 - 0.7 * u, ctr: P = [c[0] + (c2[0] - c[0]) * u, c[1] + (c2[1] - c[1]) * u];
    const x = rx * k * Math.cos(t), y = ry * k * Math.sin(t) * (1 + 0.5 * u);
    return [ctr[0] + x * Math.cos(tilt) - y * Math.sin(tilt), ctr[1] + x * Math.sin(tilt) + y * Math.cos(tilt)];
  };
  const pts: P[] = [];
  for (let i = 0; i <= 140; i++) pts.push(at(t0 + ((t2 - t0) * i) / 140));
  const start = pts[0], next = pts[1], dir = Math.atan2(next[1] - start[1], next[0] - start[0]) * (180 / Math.PI);
  // the link: drawn as the pen would, leaving from inside the bowl's own stroke and carrying on its turn,
  // then easing level to meet the loop's top on its tangent
  const link = through([[foot[0], foot[1], footDir], [start[0], start[1], dir]], 1.35);
  const curl: Seg[] = pts.slice(1).map((p, i) => [pts[i], pts[i], p, p]);
  return { link, curl };
}

export function lantern(o: Opts = {}) {
  const id = o.id ?? `gl${o.mood ?? 'd'}${o.small ? 's' : ''}${o.mono ? 'm' : ''}`;
  const ink = o.mono ?? INK[o.mood ?? 'day'];
  const sm = !!o.small;
  // the upper story: Red Hat Text 600's bowl, an outer and an inner ellipse; the sides carry more weight than top and bottom
  const cx = sm ? 47 : 46, cy = sm ? 26 : 27, R = sm ? [25, 23] : [20, 19];
  const side = sm ? 12.5 : 8.6, cap = sm ? 10 : 6.4;
  const ring = ellipse(cx, cy, R[0], R[1]) + ellipse(cx + 0.4, cy, R[0] - side, R[1] - cap, false);
  const hair = sm ? 6 : 2.2;
  // the ear: Red Hat's flat spur, a short level stroke off the bowl's shoulder, thinning as it goes
  const ear: Seg[] = through([[cx + R[0] * 0.4, cy - R[1] * 0.8, -16], [cx + R[0] * 0.85, cy - R[1] * 0.93, -12], [cx + R[0] * 1.26, cy - R[1] * 0.97, -3]]);
  const earW = (s: number) => cap * (1.0 - 0.18 * smooth(0.3, 1, s));
  // the lower story, one fine line: off the bowl's foot, out to the right, round under, up the left, and curling in
  // small: no inner curl (it closes up under 24px); the line comes up the left and ends in the light
  const lr = sm ? 11 : 6.6;
  let lower: string, lc: P;
  if (sm) {
    const line = through([[cx - R[0] * 0.4, cy + R[1] * 0.8, 105], [cx + 1, 55, 4], [74, 60, 28], [86, 74, 90], [72, 89, 165], [46, 93.5, 180], [22, 87, 210], [15, 75, 275]]);
    lower = taper(line, (s) => hair + (cap * 0.95 - hair) * (1 - smooth(0, 0.1, s)) ** 1.5);
    lc = [25, 70];
  } else {
    // the foot sits on the ring's center line, low on the left, so the link grows out of the bowl's stroke with no seam
    const a = (114 * Math.PI) / 180;
    const foot: P = [cx + (R[0] - side / 2) * Math.cos(a), cy + (R[1] - cap / 2) * Math.sin(a)];
    const { link, curl } = neckAndCurl(foot, 40);
    lower = taper(link, (s) => hair + (side * 0.8 - hair) * (1 - smooth(0, 0.9, s)) ** 1.25) + taper(curl, () => hair);
    const end = curl.at(-1)![3];
    lc = [end[0], end[1] + lr * 0.95];
  }
  const body = `<path d="${ring}" fill="${ink}" fill-rule="evenodd"/><path d="${taper(ear, earW)}" fill="${ink}"/><path d="${lower}" fill="${ink}"/>`;
  return svg(o, defs(id, sm ? 2.4 : 2.8) + body + light(lc, lr, o, id));
}
