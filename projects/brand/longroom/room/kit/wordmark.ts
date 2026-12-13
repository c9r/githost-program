// The wordmark, for any name: Host Grotesk 600, drawn rather than set, the word githost has shipped since its first
// landing (id-symbol's drawing, identity/symbol/final/src/word.ts). The UI is set in Red Hat Text; only the name is
// Host Grotesk. The drawing:
//   - tracked a hair tight (-0.012em) and kerned;
//   - cut stroke ends softened into shallow convex curves (k = 0.055), except the flats on the baseline and x-height;
//   - the i's tittle a small leaning stone, the same ink as the word.
// Outlined to paths so nothing depends on the font. A build step, not runtime code. It needs opentype.js and
// @fontsource/host-grotesk (OFL-1.1) in a node_modules folder.
//
//   NM=<node_modules> node kit/wordmark.ts "name" out.svg [color]
//
// Or import { wordmark } and get { svg, d, width, height, baseline, ink, over } to compose your own lockup.
import fs from 'node:fs';
import path from 'node:path';

const NM = process.env.NM ?? '';
const FONT = '@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff';
const TRACK = -0.012, K = 0.055;
let font: any;
async function load() {
  if (font) return font;
  if (!NM) throw new Error('set NM to a node_modules folder with opentype.js and @fontsource/host-grotesk');
  const ot = await import(path.join(NM, 'opentype.js/dist/opentype.mjs'));
  const buf = fs.readFileSync(path.join(NM, FONT));
  font = ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  return font;
}

type Pt = [number, number];
type Cmd = { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number };

// Flatten a glyph's contours to polygons, for an inside test.
function contours(cmds: Cmd[]): Pt[][] {
  const cs: Pt[][] = []; let cur: Pt[] = []; let p: Pt = [0, 0];
  for (const c of cmds) {
    if (c.type === 'M') { if (cur.length) cs.push(cur); p = [c.x!, c.y!]; cur = [p]; }
    else if (c.type === 'L') { p = [c.x!, c.y!]; cur.push(p); }
    else if (c.type === 'Q') { for (let t = 0.25; t <= 1; t += 0.25) { const u = 1 - t; cur.push([u * u * p[0] + 2 * u * t * c.x1! + t * t * c.x!, u * u * p[1] + 2 * u * t * c.y1! + t * t * c.y!]); } p = [c.x!, c.y!]; }
    else if (c.type === 'C') { for (let t = 0.25; t <= 1; t += 0.25) { const u = 1 - t; cur.push([u * u * u * p[0] + 3 * u * u * t * c.x1! + 3 * u * t * t * c.x2! + t * t * t * c.x!, u * u * u * p[1] + 3 * u * u * t * c.y1! + 3 * u * t * t * c.y2! + t * t * t * c.y!]); } p = [c.x!, c.y!]; }
  }
  if (cur.length) cs.push(cur);
  return cs;
}
function inside(cs: Pt[][], x: number, y: number) {
  let c = false;
  for (const P of cs) for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

// Soften terminals: straight segments about one stroke long (the cut ends of strokes) become shallow convex curves,
// bulging outward by k of their length; flats lying on `lines` (baseline, x-height) stay straight.
function soften(cmds: Cmd[], min: number, max: number, lines: number[]) {
  const cs = contours(cmds); let p: Pt = [0, 0], start: Pt = [0, 0]; const out: Cmd[] = [];
  for (const c of cmds) {
    if (c.type === 'M') { start = [c.x!, c.y!]; p = start; out.push(c); continue; }
    const tx = c.type === 'Z' ? start[0] : c.x!, ty = c.type === 'Z' ? start[1] : c.y!;
    if (c.type === 'L' || c.type === 'Z') {
      const dx = tx - p[0], dy = ty - p[1], L = Math.hypot(dx, dy);
      const onLine = Math.abs(dy) < 0.01 * L && lines.some((y) => Math.abs(ty - y) < 0.6);
      if (L >= min && L <= max && !onLine) {
        const mx = (p[0] + tx) / 2, my = (p[1] + ty) / 2, nx = -dy / L, ny = dx / L;
        const s = inside(cs, mx + nx * 0.8, my + ny * 0.8) ? -1 : 1;
        out.push({ type: 'Q', x1: mx + s * nx * L * K * 2, y1: my + s * ny * L * K * 2, x: tx, y: ty });
        if (c.type === 'Z') out.push({ type: 'Z' });
        p = [tx, ty]; continue;
      }
    }
    out.push(c); p = c.type === 'Z' ? start : [c.x!, c.y!];
  }
  const f = (v: number) => +v.toFixed(2);
  // The drawn top: a softened h or t rises past the font's flat by its bulge.
  const top = Math.min(...contours(out).flat().map((q) => q[1]));
  return { top, d: out.map((c) => c.type === 'M' || c.type === 'L' ? `${c.type}${f(c.x!)} ${f(c.y!)}`
    : c.type === 'Q' ? `Q${f(c.x1!)} ${f(c.y1!)} ${f(c.x!)} ${f(c.y!)}`
    : c.type === 'C' ? `C${f(c.x1!)} ${f(c.y1!)} ${f(c.x2!)} ${f(c.y2!)} ${f(c.x!)} ${f(c.y!)}` : 'Z').join('') };
}

// The tittle: a stone, four extrema nodes with one cubic per quadrant, leaning its crown, rotated and placed.
type Stone = { x: number; y: number; rot: number; t: number; b: number; l: number; r: number; q: number[]; skew: number };
function stone({ x, y, rot, t, b, l, r, q, skew }: Stone) {
  const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const T = (px: number, py: number): Pt => [x + px * c - py * s, y + px * s + py * c].map((v) => +v.toFixed(2)) as Pt;
  const tp: Pt = [skew, -t], rp: Pt = [r, 0], bp: Pt = [-skew * 0.3, b], lp: Pt = [-l, 0];
  const curves: [Pt, Pt, Pt, Pt][] = [
    [tp, [tp[0] + q[0] * (r - tp[0]), tp[1]], [rp[0], rp[1] - q[0] * t], rp],
    [rp, [rp[0], rp[1] + q[1] * b], [bp[0] + q[1] * (r - bp[0]), bp[1]], bp],
    [bp, [bp[0] - q[2] * (l + bp[0]), bp[1]], [lp[0], lp[1] + q[2] * b], lp],
    [lp, [lp[0], lp[1] - q[3] * t], [tp[0] - q[3] * (l + tp[0]), tp[1]], tp],
  ];
  let d = `M${T(...tp)}`;
  for (const [, c1, c2, p] of curves) d += `C${T(...c1)} ${T(...c2)} ${T(...p)}`;
  return { d: d + 'Z', curves, T };
}
function stoneBox(st: ReturnType<typeof stone>) {
  const xs: number[] = [], ys: number[] = [];
  for (const [p0, c1, c2, p1] of st.curves) for (let i = 0; i < 60; i++) {
    const t = i / 60, u = 1 - t;
    const [X, Y] = st.T(u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]);
    xs.push(X); ys.push(Y);
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/**
 * Draw `name` at `size` px per em, as the name is always drawn. Returns the path with its box: x from 0, the baseline
 * at `baseline`, the cap height and x-height, `ink` (baseline to the top of the tallest letter) for sizing a mark,
 * and `over`, the o's overshoot past the baseline, for setting a round mark optically on the line.
 */
export async function wordmark(name: string, size = 100, color = 'currentColor') {
  const f = await load();
  const s = size / f.unitsPerEm, asc = f.ascender * s, xh = f.tables.os2.sxHeight * s, cap = f.tables.os2.sCapHeight * s;
  // The i is drawn dotless and takes a stone for its tittle.
  const text = name.includes('i') ? name.replace('i', 'ı') : name;
  const glyphs = f.stringToGlyphs(text);
  let x = 0, d = '', x1 = 0, top = Infinity;
  glyphs.forEach((g: any, i: number) => {
    const p = g.getPath(x, asc, size), bb = p.getBoundingBox();
    const sd = soften(p.commands, size * 0.055, size * 0.17, [asc, asc - xh]);
    d += sd.d;
    x1 = Math.max(x1, bb.x2); top = Math.min(top, sd.top);
    if (text[i] === 'ı') {
      const cx = (bb.x1 + bb.x2) / 2, sw = bb.x2 - bb.x1;
      const P: Stone = { x: cx, y: asc - xh - sw, rot: -30, t: sw * 0.56, b: sw * 0.59, l: sw * 0.42, r: sw * 0.5, q: [0.54, 0.63, 0.72, 0.7], skew: -sw * 0.06 };
      const b0 = stoneBox(stone(P));
      P.x += cx + sw * 0.04 - (b0[0] + b0[2]) / 2;
      d += stone(P).d;
    }
    x += g.advanceWidth * s + TRACK * size;
    if (i < glyphs.length - 1) x += f.getKerningValue(g, glyphs[i + 1]) * s;
  });
  const width = Math.ceil(Math.max(x1, x - TRACK * size));
  const height = Math.ceil(asc - f.descender * s);
  const label = name.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${label}"><path d="${d}" fill="${color}"/></svg>`;
  // Optical overshoot: how far the o's curve passes the baseline (1.2 at size 100), so a round mark beside the word
  // can dip and rise by the same amount and sit on the line as the o does.
  const ob = f.charToGlyph('o').getPath(0, asc, size).getBoundingBox();
  return { svg, d, width, height, baseline: asc, cap, xh, ink: asc - top, over: Math.max(0, ob.y2 - asc) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [name, out, color] = process.argv.slice(2);
  if (!name || !out) { console.error('usage: NM=<node_modules> node kit/wordmark.ts "name" out.svg [color]'); process.exit(1); }
  const w = await wordmark(name, 100, color ?? '#1d1a17');
  fs.writeFileSync(out, w.svg);
  console.log('wrote', out, `${w.width}×${w.height}`);
}
