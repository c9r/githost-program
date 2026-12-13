// The signature, written: one connected stroke through hand-placed points (a centripetal Catmull-Rom spline),
// slanted, with a pointed pen whose width follows pressure: heavy on downstrokes, a hairline going up,
// thinning where the hand moves fast. The last stroke trails out as long as the space allows.
import { createRequire } from 'node:module';
import path from 'node:path';
import { TOOLS, toD } from './oo.ts';
import { hull } from './pen.ts';
const req = createRequire(path.join(TOOLS, 'x.js'));
const ClipperLib = req('clipper-lib');
type P = [number, number];

// upright skeleton, y down, x-height 100, baseline 0. One breath, left to right.
export function skeleton(tailTo = 900, tailRise = 34): P[] {
  return [
    [-34, -14], [0, -60], [30, -140], [50, -200], [44, -218], [30, -206], [24, -150], [20, -70], [20, -16], [30, 0], [48, -14], [64, -46],
    // o
    [86, -92], [100, -98], [84, -102], [68, -84], [64, -40], [74, -6], [92, 0], [106, -22], [108, -64], [100, -96], [112, -88], [132, -84],
    // n
    [140, -84], [142, -40], [140, 0], [143, -54], [158, -92], [174, -96], [184, -70], [184, -24], [190, 0], [206, -18], [224, -56],
    // g
    [248, -92], [258, -98], [242, -102], [226, -84], [222, -40], [232, -6], [250, 0], [264, -22], [268, -70], [266, -98], [268, -50], [266, 20], [256, 76], [236, 102], [216, 96], [214, 72], [236, 44], [272, 16], [300, -14],
    // r
    [310, -60], [314, -98], [326, -86], [338, -94], [340, -54], [342, -4], [356, -10], [374, -50],
    // o
    [396, -92], [410, -98], [394, -102], [378, -84], [374, -40], [384, -6], [402, 0], [416, -22], [418, -64], [410, -96], [422, -88], [440, -86],
    // o
    [462, -94], [476, -98], [460, -102], [444, -84], [440, -40], [450, -6], [468, 0], [482, -22], [484, -64], [476, -96], [488, -88], [506, -84],
    // m
    [514, -82], [516, -40], [514, 0], [517, -56], [530, -92], [544, -96], [552, -70], [552, -24], [553, 0], [556, -56], [569, -92], [583, -96], [592, -70], [592, -24], [596, 2], [614, 10],
    // the trailing stroke
    [700, 10], [(700 + tailTo) / 2, 4], [tailTo, -tailRise],
  ];
}

function catmull(pts: P[], perSeg = 24): P[] {
  const out: P[] = [];
  const a = 0.5;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const tj = (pa: P, pb: P) => Math.pow(Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1e-3, a);
    const t0 = 0, t1 = t0 + tj(p0, p1), t2 = t1 + tj(p1, p2), t3 = t2 + tj(p2, p3);
    for (let k = 0; k < perSeg; k++) {
      const t = t1 + ((t2 - t1) * k) / perSeg;
      const L = (pa: P, pb: P, ta: number, tb: number): P => [((tb - t) / (tb - ta)) * pa[0] + ((t - ta) / (tb - ta)) * pb[0], ((tb - t) / (tb - ta)) * pa[1] + ((t - ta) / (tb - ta)) * pb[1]];
      const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
      out.push(L(B1, B2, t1, t2));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export type Hand = { slant: number; heavy: number; hair: number; exitLen?: number };
export const HAND: Hand = { slant: 0.26, heavy: 13, hair: 2.4 };

/** the written signature as one outline; returns path data and bounds */
/** speed: stretch forward and let the letters settle lower as the hand moves on (a signature's decay) */
export function quicken(pts: P[], o: { stretch?: number; decay?: number; lTall?: number } = {}): P[] {
  const st = o.stretch ?? 1.12, dc = o.decay ?? 0.22, lt = o.lTall ?? 1.1;
  return pts.map(([x, y], i) => {
    const f = 1 - dc * Math.min(1, Math.max(0, (x - 60) / 560));
    const yy = y < 0 ? (i < 12 && y < -100 ? y * lt : y * f) : y;
    return [x * st, yy] as P;
  });
}
export function write(o: { tailTo?: number; tailRise?: number; hand?: Hand; pts?: P[]; quick?: Parameters<typeof quicken>[1] } = {}) {
  const h = o.hand ?? HAND;
  const base = o.pts ?? skeleton(o.tailTo, o.tailRise);
  const pts = catmull(o.quick ? quicken(base, o.quick) : base).map(([x, y]) => [x - y * h.slant, y] as P);
  // pressure from direction: heavy going down, hairline going up; smoothed along the stroke
  const n = pts.length;
  const raw = pts.map((p, i) => {
    const q = pts[Math.min(n - 1, i + 1)], r = pts[Math.max(0, i - 1)];
    const dx = q[0] - r[0], dy = q[1] - r[1], len = Math.hypot(dx, dy) || 1;
    const down = Math.max(0, dy / len);
    return h.hair + (h.heavy - h.hair) * Math.pow(down, 1.4);
  });
  const W = raw.map((_, i) => { let s = 0, c = 0; for (let j = -6; j <= 6; j++) { const k = i + j; if (k >= 0 && k < n) { s += raw[k]; c++; } } return s / c; });
  // the trailing stroke lifts: taper the last 22%
  const exitFrom = Math.floor(n * 0.86);
  for (let i = exitFrom; i < n; i++) W[i] = Math.max(0.6, W[i] * (1 - 0.75 * ((i - exitFrom) / (n - exitFrom)) ** 1.3) + 2.2 * (1 - (i - exitFrom) / (n - exitFrom)));
  const S = 100;
  const circle = (x: number, y: number, r: number) => Array.from({ length: 16 }, (_, k) => ({ X: Math.round((x + r * Math.cos((k / 16) * Math.PI * 2)) * S), Y: Math.round((y + r * Math.sin((k / 16) * Math.PI * 2)) * S) }));
  const polys = [];
  for (let i = 1; i < n; i++) polys.push(hull([...circle(pts[i - 1][0], pts[i - 1][1], W[i - 1] / 2), ...circle(pts[i][0], pts[i][1], W[i] / 2)]));
  const c = new ClipperLib.Clipper();
  c.AddPaths(polys, ClipperLib.PolyType.ptSubject, true);
  const sol: any[] = [];
  c.Execute(ClipperLib.ClipType.ctUnion, sol, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  return { d: toD(sol), box: [x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32] as [number, number, number, number], skel: pts };
}
export function sigSvg(fill: string, h: number, o: Parameters<typeof write>[0] & { style?: string } = {}) {
  const w = write(o);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${w.box.map((v) => v.toFixed(1)).join(' ')}" style="height:${h}px;width:auto;display:block;overflow:visible;${o.style ?? ''}" role="img" aria-label="Longroom"><path d="${w.d}" fill="${fill}"/></svg>`;
}

// the chosen hand: a marker, written quickly
export const MARKER: Hand = { slant: 0.34, heavy: 11, hair: 5 };
export const QUICK = { stretch: 1.18, decay: 0.3, lTall: 1.15 };
export const SMALL_HAND: Hand = { slant: 0.34, heavy: 17, hair: 9 }; // below ~60px: the hairlines would vanish
export const sig = (fill: string, h: number, o: { tailTo?: number; style?: string; small?: boolean } = {}) => sigSvg(fill, h, { hand: o.small ? SMALL_HAND : MARKER, quick: QUICK, ...o });
/** the mark: the g, as it is written in the signature, with its entry and a short exit flick */
export function gPts(): P[] {
  return [[214, -30], [228, -62], [248, -92], [258, -98], [242, -102], [226, -84], [222, -40], [232, -6], [250, 0], [264, -22], [268, -70], [266, -98], [268, -50], [266, 20], [256, 76], [236, 102], [216, 96], [214, 72], [236, 44], [272, 16], [304, -6], [326, -30]];
}
export function gSvg(fill: string, h: number, o: { hand?: Hand; style?: string } = {}) {
  const w = write({ pts: gPts(), hand: o.hand ?? { ...MARKER, heavy: 15, hair: 6 } });
  const [x, y, bw, bh] = w.box; const side = Math.max(bw, bh);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(x - (side - bw) / 2).toFixed(1)} ${(y - (side - bh) / 2).toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}" style="height:${h}px;width:auto;display:block;${o.style ?? ''}" role="img" aria-label="Longroom"><path d="${w.d}" fill="${fill}"/></svg>`;
}
export function gTile(px: number, bg: string, fill: string) {
  const w = write({ pts: gPts(), hand: { ...MARKER, heavy: px < 48 ? 22 : 16, hair: px < 48 ? 11 : 7 } });
  const [x, y, bw, bh] = w.box; const side = Math.max(bw, bh) * 1.22;
  const vx = x - (side - bw) / 2, vy = y - (side - bh) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}" width="${px}" height="${px}" style="display:block"><rect x="${vx.toFixed(1)}" y="${vy.toFixed(1)}" width="${side.toFixed(1)}" height="${side.toFixed(1)}" rx="${(side * 0.22).toFixed(1)}" fill="${bg}"/><path d="${w.d}" fill="${fill}"/></svg>`;
}
