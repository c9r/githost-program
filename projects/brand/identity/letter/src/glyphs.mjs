// Drawn glyphs for the three letter directions. Units: x-height 100, baseline y=0, y down.
import { fill, stroke, union, minus, inter, svgd, xf, T, ell, rect, squircle, bounds } from './ck.mjs';

const halfUp = (cx, cy, rx, ry) => `M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy} Z`;
const halfDn = (cx, cy, rx, ry) => `M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy} Z`;


// n, m, r, l derived from each system's h, for the second-name test ("longroom")
function addNMRL(G, V, asc = -142) {
  const h = G.h, arch = minus(h.p, fill(rect(-5, -300, V + 5, 400)));
  G.n = { p: union(fill(rect(0, -100, V, 100)), arch), adv: h.adv, l: h.l, r: h.r };
  const aw = h.adv - V;
  G.m = { p: union(fill(rect(0, -100, V, 100)), arch, xf(arch, T(aw, 0))), adv: 2 * aw + V, l: h.l, r: h.r };
  const rw = aw * 0.58;
  G.r = { p: union(fill(rect(0, -100, V, 100)), inter(arch, fill(rect(V, -200, rw, 140)))), adv: V + rw, l: h.l, r: -2 };
  G.l = { p: fill(`M0 ${asc + 12} L${V} ${asc} V0 H0Z`), adv: V, l: h.l, r: h.l };
}

// ---------------- B · Buoyant: heavy, round; every counter floats up and right ----------------
export function buoyant(o = {}) {
  const V = o.V ?? 31, fx = o.fx ?? 9, fy = o.fy ?? 10; // float offsets
  const G = {};
  // a bowl of half-width rx centred at cx; counter floats up-right
  const counter = (cx, rx) => fill(ell(cx + fx, -50 - fy, rx - V + 1 - fx * 0.2, 27));
  const disk = (cx, rx) => fill(ell(cx, -50, rx, 53));
  G.o = { p: minus(disk(54, 54), counter(54 - fx * 0.3, 54)), adv: 108, l: 5, r: 5 };
  const bowlStem = (top, tail) => {
    const cx = 49, sx = 72, c = fill(ell(cx + fx * 0.6, -50 - fy, 21, 27));
    let p = minus(disk(cx, 49), fill(rect(sx - 8, -110, 60, 10)), tail ? fill(rect(0, -1, 0, 0)) : fill(rect(sx - 8, 0, 60, 10)));
    p = union(p, tail ? stroke(`M${sx + V / 2} -100 V-6 C${sx + V / 2} 26 ${sx - 10} 31.5 ${sx - 32} 31.5 C${sx - 50} 31.5 ${sx - 61} 29 ${sx - 69} 22`, V - 1, 'butt') : fill(rect(sx, top, V, -top)));
    if (tail) p = union(p, fill(rect(sx, -100, V, 20)));
    return { p: minus(p, c), adv: sx + V };
  };
  G.g = { ...bowlStem(-100, true), l: 5, r: 5 };
  G.a = { ...bowlStem(-100, false), l: 5, r: 9 };
  G.d = { ...bowlStem(-142, false), l: 5, r: 9 };
  G.i = { p: union(fill(rect(0, -100, V, 100)), fill(ell(V / 2 + 2, -137, 17.5, 17.5))), adv: V, l: 9, r: 9 };
  G.t = { p: union(stroke(`M${10 + V / 2} -100 V-38 Q${10 + V / 2} -14 ${34 + V / 2} -14 H67`, V, 'butt'), fill(`M10 -98 V-120 L${10 + V} -134 V-98Z`), fill(rect(-2, -100, 69, 26))), adv: 67, l: 3, r: 2 };
  {
    const arch = minus(union(fill(halfUp(65, -48, 40, 55)), fill(rect(74, -48, V, 48))), fill(halfUp(52.5, -48, 21.5, 31 + fy * 0.5)), fill(rect(31, -48.5, 43, 60)));
    G.h = { p: union(fill(rect(0, -142, V, 142)), arch), adv: 105, l: 9, r: 8 };
  }
  G.s = { p: stroke('M80 -80 C72 -93 58 -89 44 -89 C28 -89 17 -83 17 -70 C17 -56 33 -53 46 -50 C62 -47 73 -42 73 -28 C73 -15 60 -11.5 44 -11.5 C28 -11.5 14 -16 7 -29', V - 4, 'butt'), adv: 87, l: 5, r: 5 };
  {
    const c = fill(ell(54 + fx * 0.7, -50 - fy, 23, 27));
    const ring = minus(disk(54, 54), c);
    const bar = inter(fill(rect(20, -58 - fy * 0.3, 90, 18)), disk(54, 54));
    G.e = { p: minus(union(ring, bar), fill('M62 -42.5 H130 V12 H100 Z')), adv: 108, l: 5, r: 2 };
  }
  addNMRL(G, V);
  return G;
}

// ---------------- C · Joined: heavy soft-square, crossbars and terminals join at x-height ----------------
export function joined(o = {}) {
  const V = o.V ?? 31, n = o.n ?? 2.7, H = 26; // H: horizontal weight
  const G = {};
  const sq = (cx, a, b, cy = -50, nn = n) => fill(squircle(cx, cy, a, b, nn));
  const cnt = (cx) => sq(cx, 21, 27, -50, 2.5);
  G.o = { p: minus(sq(52, 52, 52.5), cnt(52)), adv: 104, l: 5, r: 5 };
  const bowlStem = (top, tail) => {
    const sx = 72;
    let p = minus(sq(50, 50, 52.5), fill(rect(sx - 6, -110, 60, 10)), tail ? fill(rect(0, -1, 0, 0)) : fill(rect(sx - 6, 0, 60, 10)));
    p = union(p, tail ? stroke(`M${sx + V / 2} -100 V2 C${sx + V / 2} 25 ${sx + 2} 30.5 ${sx - 20} 30.5 H10`, V - 1, 'butt') : fill(rect(sx, top, V, -top)));
    return { p: minus(p, cnt(50)), adv: sx + V };
  };
  G.g = { ...bowlStem(-100, true), l: 5, r: 5 };
  G.a = { ...bowlStem(-100, false), l: 5, r: 9 };
  G.d = { ...bowlStem(-142, false), l: 5, r: 9 };
  G.i = { p: union(fill(rect(0, -100, V, 100)), fill(ell(V / 2, -134, 17.5, 17.5))), adv: V, l: 9, r: 9 };
  G.t = { p: union(stroke(`M${10 + V / 2} -100 V-36 Q${10 + V / 2} -13.5 ${32 + V / 2} -13.5 H66`, V, 'butt'), fill(`M10 -98 V-120 L${10 + V} -134 V-98Z`), fill(rect(-2, -100, 68, H))), adv: 66, l: 3, r: 2, bar: [-2, 66] };
  {
    const outer = inter(sq(58, 46, 52.5), fill(rect(0, -200, 200, 150)));
    const arch = minus(union(outer, fill(rect(73, -50, V, 50))), inter(sq(52, 21, 32, -50, 2.5), fill(rect(0, -200, 200, 150))), fill(rect(31, -51, 42, 60)));
    G.h = { p: union(fill(rect(0, -142, V, 142)), arch), adv: 104, l: 9, r: 8 };
  }
  G.s = { p: stroke('M86 -87 H46 C28 -87 17 -82 17 -69 C17 -55 31 -52 46 -50 C63 -48 73 -44 73 -30 C73 -17 62 -13.5 44 -13.5 H6', V - 4, 'butt'), adv: 86, l: 5, r: 5 };
  {
    const ring = minus(sq(52, 52, 52.5), cnt(52));
    const bar = inter(fill(rect(20, -58, 90, 17)), sq(52, 52, 52.5));
    G.e = { p: minus(union(ring, bar), fill('M62 -42.5 H130 V12 H100 Z')), adv: 104, l: 5, r: 2 };
  }
  addNMRL(G, V);
  // joins: drawn at word level where a t's crossbar meets a neighbour
  G.__join = (prev, ch, xPrevEnd, xNext) => {
    if ((prev === 'i' || prev === 's') && ch === 't') return fill(rect(xPrevEnd - 4, -100, xNext - xPrevEnd + 8, H));
    if (prev === 'r' && (ch === 'o' || ch === 'e' || ch === 'a')) return fill(rect(xPrevEnd - 6, -100, xNext - xPrevEnd + 30, H));
    if (prev === 't' && ch === 'h') return fill(rect(xPrevEnd - 4, -100, xNext - xPrevEnd + 10, H));
    return null;
  };
  return G;
}

// ---------------- A · Through-line: g and h on one stem; an airy wordmark with long extenders ----------------
export function throughline(o = {}) {
  const V = o.V ?? 28, sx = 100;
  const stem = fill(`M${sx} 10 L${sx + V} 0 V176 H${sx}Z`);
  const c = fill(ell(77, 108, 23, 27));
  const bowl = minus(fill(ell(70, 110, 44, 43)), c);
  const arch = minus(union(fill(halfUp(150, 118, 46, 51)), fill(rect(168, 118, V, 32))), fill(halfUp(147, 118, 21, 29)), fill(rect(sx + V, 117, 168 - sx - V, 40)));
  const tail = stroke(`M${sx + V / 2} 150 V178 C${sx + V / 2} 206 ${sx - 4} 213 ${sx - 26} 213 C${sx - 46} 213 ${sx - 58} 208 ${sx - 66} 197`, V - 2, 'butt');
  const p = minus(union(stem, bowl, arch, tail), c);
  return { p, vb: '14 -12 200 240' };
}
export function airy(o = {}) {
  const V = o.V ?? 19, H = 16.5, A = -168, Dd = 66, G = {};
  const ring = (cx, rx) => minus(fill(ell(cx, -50, rx, 51.5)), fill(ell(cx, -50, rx - V, 51.5 - H)));
  G.o = { p: ring(52, 52), adv: 104, l: 7, r: 7 };
  const bs = (top, tail) => { const sx = 84; let p = union(ring(46, 46), fill(rect(sx, top, V, -top))); if (tail) p = union(minus(p, fill(rect(sx, -2, V, 10))), stroke(`M${sx + V / 2} -4 V18 C${sx + V / 2} ${Dd - 6} ${sx - 14} ${Dd - H / 2} ${sx - 40} ${Dd - H / 2} C${sx - 62} ${Dd - H / 2} ${sx - 76} ${Dd - 12} ${sx - 82} ${Dd - 22}`, V - 1, 'butt')); return { p, adv: sx + V }; };
  G.g = { ...bs(-100, true), l: 7, r: 7 }; G.a = { ...bs(-100, false), l: 7, r: 10 }; G.d = { ...bs(-100, false), l: 7, r: 10 }; G.d.p = union(G.d.p, fill(`M84 -98 V${A + 8} L${84 + V} ${A} V-98Z`));
  G.i = { p: union(fill(rect(0, -100, V, 100)), fill(ell(V / 2, -130, 12.5, 12.5))), adv: V, l: 10, r: 10 };
  G.t = { p: union(fill(`M14 -100 V-138 L${14 + V} -146 V-100Z`), stroke(`M${14 + V / 2} -101 V-30 Q${14 + V / 2} -6.5 ${40 + V / 2} -6.5 H62`, V, 'butt'), fill(rect(0, -100, 60, H))), adv: 60, l: 3, r: 2 };
  { const r = (88 - V) / 2; const arch = minus(union(fill(halfUp(V + r - V / 2 + 0, -48, r + V / 2, 51.5)), fill(rect(88 - V, -48, V, 48))), fill(halfUp(V + r - V / 2, -48, r - V / 2, 51.5 - H)), fill(rect(V, -48.5, 88 - 2 * V, 60)));
    G.h = { p: union(fill(`M0 ${A + 8} L${V} ${A} V0 H0Z`), arch), adv: 88, l: 10, r: 9 }; }
  G.s = { p: stroke('M70 -84 C62 -96 50 -94 40 -94 C26 -94 15 -88 15 -74 C15 -58 30 -55 42 -52 C58 -48 68 -43 68 -27 C68 -12 54 -6 40 -6 C26 -6 12 -10 6 -24', V - 1, 'butt'), adv: 76, l: 6, r: 6 };
  { const rg = ring(52, 52); G.e = { p: minus(union(rg, inter(fill(rect(0, -56, 104, H)), fill(ell(52, -50, 52, 51.5)))), fill('M60 -43 H130 V12 H96 Z')), adv: 104, l: 7, r: 3 }; }
  addNMRL(G, V, A);
  return G;
}

export function setWord(G, text, track = 0, kern = {}) {
  const parts = []; let x = 0, prev = null, prevEnd = 0;
  for (const ch of text) {
    const g = G[ch]; if (prev) x += G[prev].r + g.l + track + (kern[prev + ch] || 0);
    if (prev && G.__join) { const j = G.__join(prev, ch, prevEnd, x + (g.bar ? g.bar[0] : 0)); if (j) parts.push(j); }
    parts.push(xf(g.p, T(x, 0))); prevEnd = x + (g.bar ? g.bar[1] : g.adv); x += g.adv; prev = ch;
  }
  const p = union(...parts); const b = bounds(p);
  return { d: svgd(p), b, width: x, p };
}
export { svgd, bounds };

// B monogram: the buoyant g, alone
export const buoyantG = () => buoyant().g.p;
// C monogram: the g with its join carried out to the left, flat on the x-height
export function joinedG() { const C = joined(); return union(C.g.p, fill(rect(-120, -100, 160, 26))); }
