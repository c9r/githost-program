// The two crafted directions of the letter route, as drawings: A (the long o, one room) and G (the ꝏ, two rooms, one wall).
// Both are built from Instrument Sans's own o, so contrast, overshoot and weight are the face's.
import { countersD, loadFont, longO, ooLig, oParts, outerD, setWord, type OO } from './oo.ts';

const F = (w: number) => loadFont(`@fontsource/instrument-sans/files/instrument-sans-latin-${w}-normal.woff`);
export const IS = { 500: F(500), 600: F(600), 700: F(700) };
export const SIZE = 100;

export type DirKey = 'A' | 'G';

// --- the oo, per direction and weight ---
function buildOO(dir: DirKey, font: any): OO {
  const p = oParts(font, SIZE);
  const cw = p.w - 2 * p.side;
  if (dir === 'A') return longO(font, SIZE, { spread: cw * 0.74, close: 4, open: 1.6 });
  return ooLig(font, SIZE, { overlap: 1, close: 2.2 });
}
export const OOs = {
  A: { 500: buildOO('A', IS[500]), 600: buildOO('A', IS[600]), 700: buildOO('A', IS[700]) },
  G: { 500: buildOO('G', IS[500]), 600: buildOO('G', IS[600]), 700: buildOO('G', IS[700]) },
};

// --- palette: light, not wood. Warmth from light and color. ---
export const PAL = {
  // lr-world's palette (world/README.md), with its Apricot light: today's clay turned to light.
  day: { ground: '#fafaf7', surface: '#f2f1ed', ink: '#141311', muted: '#5a5853', rule: '#e4e3de', light: '#ff8a5c', ember: '#e35a2a', emberText: '#a93612', tint: '#ffeae0' },
  night: { ground: '#0f0e0d', surface: '#1a1917', ink: '#f2f1ed', muted: '#a9a7a1', rule: '#2a2926', light: '#ff8a5c', ember: '#ff8a5c', emberText: '#ff8a5c', tint: '#2c1710' },
  product: { chromeDay: '#e7e3dc', chromeNight: '#0b0a09', canvasDay: '#fefdfb', canvasNight: '#201d1a', borderDay: '#dfd9d0', borderNight: '#3b342e' },
};

// --- the wordmark ---
const TRACK = -1.0; // px at SIZE 100: a touch tighter than the face, for a wordmark
export function wordGeom(dir: DirKey, weight: 500 | 600 = 600) {
  const font = IS[weight];
  const oo = OOs[dir][weight];
  const w = setWord(font, 'Longr#m', SIZE, oo, TRACK);
  const k = SIZE / font.unitsPerEm;
  const capTop = -font.tables.os2.sCapHeight * k;
  const gb = font.charToGlyph('g').getBoundingBox();
  const descBot = -gb.y1 * k;
  const ooX = w.at[5];
  return { ...w, capTop, descBot, ooX, oo };
}
/** Wordmark as an inline SVG of height h (cap top to descender). lit: fill the oo's counters with light. */
export function wordSvg(dir: DirKey, fill: string, h: number, o: { lit?: string; weight?: 500 | 600; extra?: string } = {}) {
  const g = wordGeom(dir, o.weight ?? 600);
  const vb = [0, g.capTop - 1, g.w + 1, g.descBot - g.capTop + 2];
  const lit = o.lit ? `<path d="${countersD(g.oo, g.ooX)}" fill="${o.lit}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map((v) => +v.toFixed(2)).join(' ')}" style="height:${h}px;width:auto;display:block;overflow:visible${o.extra ?? ''}" role="img" aria-label="Longroom">${lit}<path d="${g.d}" fill="${fill}"/></svg>`;
}
/** The mark: the oo alone. ring color, optional light in the counters. */
export function markSvg(dir: DirKey, ring: string, h: number, o: { lit?: string; weight?: 500 | 600 | 700; style?: string } = {}) {
  const oo = OOs[dir][o.weight ?? 600];
  const b = bbox(oo);
  const pad = (b.y1 - b.y0) * 0.02;
  const vb = [b.x0 - pad, b.y0 - pad, b.x1 - b.x0 + 2 * pad, b.y1 - b.y0 + 2 * pad];
  const lit = o.lit ? `<path d="${countersD(oo)}" fill="${o.lit}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map((v) => +v.toFixed(2)).join(' ')}" style="height:${h}px;width:auto;display:block;${o.style ?? ''}" role="img" aria-label="Longroom">${lit}<path d="${oo.d}" fill="${ring}"/></svg>`;
}
export function bbox(oo: OO) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of oo.polys) for (const q of p) { x0 = Math.min(x0, q.X / 100); x1 = Math.max(x1, q.X / 100); y0 = Math.min(y0, q.Y / 100); y1 = Math.max(y1, q.Y / 100); }
  return { x0, y0, x1, y1 };
}
/** App icon / favicon tile: the mark centered on a rounded square. For 16px use favSvg16 (drawn heavier). */
export function tileSvg(dir: DirKey, px: number, o: { bg: string; ring: string; lit?: string; weight?: 500 | 600 | 700; fill?: number; radius?: number }) {
  const oo = OOs[dir][o.weight ?? 700];
  const b = bbox(oo);
  const W = 100, R = (o.radius ?? 0.22) * W;
  const mw = W * (o.fill ?? 0.8);
  const s = mw / (b.x1 - b.x0);
  const mh = (b.y1 - b.y0) * s;
  const tx = (W - mw) / 2 - b.x0 * s, ty = (W - mh) / 2 - b.y0 * s;
  const lit = o.lit ? `<path d="${countersD(oo)}" fill="${o.lit}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}" style="display:block"><rect width="100" height="100" rx="${R}" fill="${o.bg}"/><g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})">${lit}<path d="${oo.d}" fill="${o.ring}"/></g></svg>`;
}
export { outerD, countersD };
