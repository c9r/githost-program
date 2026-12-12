// The oo, two ways, built from a face's own o.
//   longO: the wall taken down. (outer1 ∪ outer2) − (counter1 ∪ counter2), then the waist is closed
//          and the inner points opened, so it reads as one long o that remembers being two.
//   ooLig: the wall shared (ꝏ). (o1) ∪ (o2) at a spacing where the two side strokes coincide.
// Shapes are polygons from Clipper (integer coords ×SCALE); output is SVG path data in font units ×size/upm,
// y-down, baseline at 0.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export const TOOLS = path.join(process.env.TMPDIR ?? '/tmp', 'tools');
export const NM = path.join(TOOLS, 'node_modules');
const req = createRequire(path.join(TOOLS, 'x.js'));
const opentype = req('opentype.js');
const ClipperLib = req('clipper-lib');

export const loadFont = (rel: string) => opentype.parse(fs.readFileSync(path.join(NM, rel)));

type Pt = { X: number; Y: number };
type Poly = Pt[];
const S = 100; // clipper scale

// flatten an opentype path (y-down already, in px at the size given) to polygons
export function flatten(p: any, steps = 20): Poly[] {
  const out: Poly[] = [];
  let cur: Poly = [];
  let x = 0, y = 0;
  const push = (px: number, py: number) => cur.push({ X: Math.round(px * S), Y: Math.round(py * S) });
  for (const c of p.commands) {
    if (c.type === 'M') { if (cur.length) out.push(cur); cur = []; push(c.x, c.y); x = c.x; y = c.y; }
    else if (c.type === 'L') { push(c.x, c.y); x = c.x; y = c.y; }
    else if (c.type === 'Q') {
      for (let i = 1; i <= steps; i++) { const t = i / steps, u = 1 - t; push(u * u * x + 2 * u * t * c.x1 + t * t * c.x, u * u * y + 2 * u * t * c.y1 + t * t * c.y); }
      x = c.x; y = c.y;
    } else if (c.type === 'C') {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        push(u * u * u * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x, u * u * u * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y);
      }
      x = c.x; y = c.y;
    } else if (c.type === 'Z') { if (cur.length) out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out;
}
const area = (p: Poly) => ClipperLib.Clipper.Area(p);
const shift = (ps: Poly[], dx: number): Poly[] => ps.map((p) => p.map((q) => ({ X: q.X + Math.round(dx * S), Y: q.Y })));

function clip(type: number, a: Poly[], b: Poly[]): Poly[] {
  const c = new ClipperLib.Clipper();
  c.AddPaths(a, ClipperLib.PolyType.ptSubject, true);
  if (b.length) c.AddPaths(b, ClipperLib.PolyType.ptClip, true);
  const sol: Poly[] = [];
  c.Execute(type, sol, ClipperLib.PolyFillType.pftNonZero, ClipperLib.PolyFillType.pftNonZero);
  return sol;
}
const union = (a: Poly[], b: Poly[] = []) => clip(ClipperLib.ClipType.ctUnion, a, b);
const diff = (a: Poly[], b: Poly[]) => clip(ClipperLib.ClipType.ctDifference, a, b);
function offset(ps: Poly[], d: number): Poly[] {
  const co = new ClipperLib.ClipperOffset(2, 0.1 * S);
  co.AddPaths(ps, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon);
  const sol: Poly[] = [];
  co.Execute(sol, d * S);
  return sol;
}
export const closing = (ps: Poly[], r: number) => (r > 0 ? offset(offset(ps, r), -r) : ps);
export const opening = (ps: Poly[], r: number) => (r > 0 ? offset(offset(ps, -r), r) : ps);

export function toD(ps: Poly[], dx = 0): string {
  return ps.map((p) => 'M' + p.map((q) => `${(q.X / S + dx).toFixed(2)},${(q.Y / S).toFixed(2)}`).join('L') + 'Z').join('');
}

// the o of a face at a size: its outer contour(s) and counter(s), and its metrics
export function oParts(font: any, size: number, ch = 'o') {
  const g = font.charToGlyph(ch);
  const polys = flatten(g.getPath(0, 0, size));
  // normalize to the polygon fill: outer = largest |area|; counters = the rest
  const sorted = [...polys].sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
  const outer = [sorted[0]];
  const counters = sorted.slice(1);
  const bb = g.getBoundingBox();
  const k = size / font.unitsPerEm;
  // side stroke thickness at the o's middle, measured on the glyph
  let xmin = Infinity, cxmin = Infinity;
  for (const q of outer[0]) xmin = Math.min(xmin, q.X / S);
  for (const c of counters) for (const q of c) cxmin = Math.min(cxmin, q.X / S);
  return {
    outer, counters, adv: g.advanceWidth * k, lsb: bb.x1 * k, rsb: (g.advanceWidth - bb.x2) * k,
    w: (bb.x2 - bb.x1) * k, side: cxmin - xmin,
  };
}

export type OO = { d: string; adv: number; polys: Poly[] };

/** The wall taken down. spread: distance between the two o's (px); default = o width − side stroke × wallK. */
export function longO(font: any, size: number, o: { spread?: number; close?: number; open?: number } = {}): OO {
  const p = oParts(font, size);
  const spread = o.spread ?? p.w - p.side * 0.6;
  const outers = union(p.outer, shift(p.outer, spread));
  const counters = union(p.counters, shift(p.counters, spread));
  let ink = diff(outers, counters);
  ink = closing(ink, o.close ?? size * 0.06);
  ink = opening(ink, o.open ?? size * 0.012);
  return { d: toD(ink), adv: p.adv + spread, polys: ink };
}

/** The wall shared: ꝏ. overlap: how much of the side stroke the two o's share (1 = exactly one wall). */
export function ooLig(font: any, size: number, o: { overlap?: number; close?: number } = {}): OO {
  const p = oParts(font, size);
  const spread = p.w - p.side * (o.overlap ?? 1);
  const a = diff(p.outer, p.counters);
  const b = shift(a, spread);
  let ink = union(a, b);
  ink = closing(ink, o.close ?? size * 0.025);
  return { d: toD(ink), adv: p.adv + spread, polys: ink };
}

/** Set text as outlines; `#` is replaced by the given oo glyph. Returns d, width and glyph x positions. */
export function setWord(font: any, text: string, size: number, oo: OO | null, track = 0) {
  let x = 0, d = '';
  const at: number[] = [];
  let prev: any = null;
  for (const ch of text) {
    if (ch === '#' && oo) {
      at.push(x);
      d += toD(oo.polys, x);
      x += oo.adv + track;
      prev = font.charToGlyph('o');
      continue;
    }
    const g = font.charToGlyph(ch);
    if (prev) x += (font.getKerningValue(prev, g) * size) / font.unitsPerEm;
    at.push(x);
    d += g.getPath(x, 0, size).toPathData(2);
    x += (g.advanceWidth * size) / font.unitsPerEm + track;
    prev = g;
  }
  const k = size / font.unitsPerEm;
  return { d, w: x - track, at, xh: (font.tables.os2.sxHeight ?? 500) * k, cap: (font.tables.os2.sCapHeight ?? 700) * k, asc: font.ascender * k, desc: -font.descender * k };
}

/** The long o drawn, not assembled: an elongated superellipse fitted to the face's o (height, overshoot,
 * side and top strokes), with a soft waist on the outside and inside where the wall was.
 * widthK: total width as a multiple of the o's width (2 − side/w ≈ the length of "oo"). */
export function longO2(font: any, size: number, o: { widthK?: number; n?: number; nIn?: number; waistOut?: number; waistIn?: number; sigma?: number; topK?: number } = {}): OO & { meta: any } {
  const g = font.charToGlyph('o');
  const k = size / font.unitsPerEm;
  const bb = g.getBoundingBox();
  const p = oParts(font, size);
  // top stroke: outer top − counter top, measured on the polygons (y-down, so min Y)
  let oTop = Infinity, cTop = Infinity;
  for (const q of p.outer[0]) oTop = Math.min(oTop, q.Y / S);
  for (const c of p.counters) for (const q of c) cTop = Math.min(cTop, q.Y / S);
  const top = (cTop - oTop) * (o.topK ?? 1);
  const w = (bb.x2 - bb.x1) * k, h = (bb.y2 - bb.y1) * k;
  const W = w * (o.widthK ?? 2 - p.side / w);
  const cx = bb.x1 * k + W / 2, cy = -((bb.y1 + bb.y2) / 2) * k;
  const n = o.n ?? 2.25, nIn = o.nIn ?? n;
  const sig = o.sigma ?? 0.28;
  const shape = (a: number, b: number, nn: number, waist: number, rev: boolean): Poly => {
    const pts: Poly = [];
    const N = 720;
    for (let i = 0; i < N; i++) {
      const t = ((rev ? N - i : i) / N) * Math.PI * 2;
      const c = Math.cos(t), s = Math.sin(t);
      const x = a * Math.sign(c) * Math.abs(c) ** (2 / nn);
      let y = b * Math.sign(s) * Math.abs(s) ** (2 / nn);
      const u = x / (W / 2) / sig; y *= 1 - waist * Math.exp(-(u * u));
      pts.push({ X: Math.round((cx + x) * S), Y: Math.round((cy + y) * S) });
    }
    return pts;
  };
  const outer = shape(W / 2, h / 2, n, o.waistOut ?? 0.035, false);
  const inner = shape(W / 2 - p.side, h / 2 - top, nIn, o.waistIn ?? 0.09, true);
  const ink = diff([outer], [inner.slice().reverse()]);
  return { d: toD(ink), adv: W + p.lsb + p.rsb, polys: ink, meta: { w, h, W, side: p.side, top } };
}

/** The oo family on one frame: longO2's long o, plus a wall at its middle.
 * wall: thickness as a fraction of the side stroke (0 = no wall); gap: the opening in the wall, as a
 * fraction of the counter height, centered (0 = closed, two rooms; 1 = gone, one room). */
export function ooFamily(font: any, size: number, o: Parameters<typeof longO2>[2] & { wall?: number; gap?: number; gapAt?: number } = {}): OO & { meta: any } {
  const base = longO2(font, size, o);
  const wall = o.wall ?? 0;
  if (wall <= 0) return base;
  const m = base.meta;
  const g = font.charToGlyph('o');
  const k = size / font.unitsPerEm;
  const bb = g.getBoundingBox();
  const cx = bb.x1 * k + m.W / 2, cy = -((bb.y1 + bb.y2) / 2) * k;
  const t = m.side * wall;
  const hh = m.h / 2; // reach past the counter; the union clips nothing outside since the outer covers it
  const rect = (y0: number, y1: number): Poly => [
    { X: Math.round((cx - t / 2) * S), Y: Math.round(y0 * S) }, { X: Math.round((cx + t / 2) * S), Y: Math.round(y0 * S) },
    { X: Math.round((cx + t / 2) * S), Y: Math.round(y1 * S) }, { X: Math.round((cx - t / 2) * S), Y: Math.round(y1 * S) },
  ];
  const inner = m.h / 2 - m.top;
  const gap = (o.gap ?? 0) * inner * 2;
  const gc = cy + (o.gapAt ?? 0) * inner;
  const parts: Poly[] = gap > 0 ? [rect(cy - hh + m.top * 0.5, gc - gap / 2), rect(gc + gap / 2, cy + hh - m.top * 0.5)] : [rect(cy - hh + m.top * 0.5, cy + hh - m.top * 0.5)];
  let ink = union(base.polys, gap > 0 ? parts.map((p) => opening([p], Math.min(t, gap) * 0.0)[0] ?? p) : parts);
  ink = closing(ink, size * 0.02);
  return { d: toD(ink), adv: base.adv, polys: ink, meta: m };
}

/** The counters of a built glyph (its holes), as path data: the rooms, for filling with light. */
export function countersD(oo: OO, dx = 0): string {
  const outerArea = Math.max(...oo.polys.map((p) => Math.abs(area(p))));
  const sign = Math.sign(area(oo.polys.find((p) => Math.abs(area(p)) === outerArea)!));
  return toD(oo.polys.filter((p) => Math.sign(area(p)) !== sign), dx);
}
/** The outer contour only, as path data (a silhouette, for knockouts). */
export function outerD(oo: OO, dx = 0): string {
  const outerArea = Math.max(...oo.polys.map((p) => Math.abs(area(p))));
  const sign = Math.sign(area(oo.polys.find((p) => Math.abs(area(p)) === outerArea)!));
  return toD(oo.polys.filter((p) => Math.sign(area(p)) === sign), dx);
}
