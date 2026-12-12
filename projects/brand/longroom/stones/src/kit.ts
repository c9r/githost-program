// The Longroom kit for the crafted routes: marks, lockups, pixel favicons and a stone row, each route's own.
import { stone } from '../../../identity/symbol/final/src/stone.ts';
import { gap, bbox } from '../../../identity/symbol/final/src/fit.ts';
import { mk, VF } from '../../../identity/symbol/final/src/mark.ts';
import { lightMark, hull, poly, type Light } from './light.ts';
import { samples } from '../../../identity/symbol/final/src/fit.ts';
import { drawWord, type Word } from './word.ts';

// ───────── palettes ─────────
// Light between lives in lr-world's light palette (longroom/world/README.md): its near-neutral grounds and its Apricot light,
// which is today's clay turned from earth into light. The clay leaves the stone and becomes the light between the stones.
// light = Apricot's mark tone by day (graphics, 3:1+), its glow by night. tile = night: the icon is the mark at night,
// bone stones with the glow between them (an Apricot tile was tried: the gap just opens onto orange and the idea is lost).
export const LB = {
  day: { page: '#fafaf7', header: '#f2f1ed', canvas: '#ffffff', ink: '#141311', muted: '#5a5853', border: '#e4e3de', stone: '#141311', light: '#e35a2a', glow: '#ff8a5c', text: '#a93612', wash: '#ffeae0', pale: '#ff8a5c', tone: '#d6d4cf' },
  night: { page: '#0f0e0d', header: '#0a0a09', canvas: '#1a1917', ink: '#f2f1ed', muted: '#a9a7a1', border: '#2a2926', stone: '#f2f1ed', light: '#ff8a5c', glow: '#ff8a5c', text: '#ff8a5c', wash: '#2c1710', pale: '#ff8a5c', tone: '#2a2926', dim: '#2a2926' },
  tile: '#141311',
};
// The stones today (identity/symbol/final), unchanged.
export const ST = {
  day: { page: '#f4f1ea', header: '#eeebe5', canvas: '#fefdfb', ink: '#1d1a17', muted: '#4a443d', border: '#dfd9d0', a: '#1d1a17', b: '#c2492f' },
  night: { page: '#151311', header: '#110f0d', canvas: '#201d1a', ink: '#ece8e1', muted: '#c9c2b8', border: '#3b342e', a: '#ece8e1', b: '#d0573c' },
  tile: '#c2492f', sand: '#f1ece2',
};

// ───────── the Light between mark ─────────
// Large: gap 6, spill 8. Small (≤ 32px): gap 10, spill 14, so the light is ≥ 1.5px wide at 20px.
export const LB_BIG = lightMark({ g: 6, h: 74, w: 80 });
export const LB_SMALL = lightMark({ g: 10, h: 74, w: 80 });
let uid = 0;
export const sliver = (L: Light, stone_: string, light: string, r: number, stoneB = stone_) => {
  const id = 'lb' + uid++;
  return `<defs><clipPath id="${id}h"><path d="${L.hull}"/></clipPath><mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="200" height="200"><path d="${L.b}" fill="#fff" stroke="#fff" stroke-width="${2 * r}" stroke-linejoin="round"/></mask></defs>` +
    `<path d="${L.a}" fill="${light}" stroke="${light}" stroke-width="${2 * r}" stroke-linejoin="round" mask="url(#${id})" clip-path="url(#${id}h)"/>` +
    `<path d="${L.a}" fill="${stone_}"/><path d="${L.b}" fill="${stoneB}"/>`;
};
export const lbMark = (night = false, small = false, cols?: { stone: string; light: string }) => {
  const p = night ? LB.night : LB.day;
  const c = cols ?? { stone: p.stone, light: p.light };
  return small ? sliver(LB_SMALL, c.stone, c.light, 14) : sliver(LB_BIG, c.stone, c.light, 8);
};

// ───────── the stones mark (today) ─────────
const LEAN = mk(VF).map((s: { d: string }) => s.d);
const LEAN_SMALL = mk(VF, 6.5).map((s: { d: string }) => s.d);
export const stMark = (night = false, small = false) => {
  const p = night ? ST.night : ST.day;
  const L = small ? LEAN_SMALL : LEAN;
  return `<path d="${L[0]}" fill="${p.a}"/><path d="${L[1]}" fill="${p.b}"/>`;
};

// ───────── lockups ─────────
// The word is Host Grotesk 600, drawn with the stones' softened terminals. The mark stands on the baseline
// (with the o's overshoot), its crown at the ascender; the mark-to-word gap is ¾ of the standing stone's width.
const WORD = drawWord('Longroom', { size: 100 });
export const WORD_OO = (cols: string[]) => drawWord('Longroom', { size: 100, oo: 'stones', ooCols: cols });
const markBox = (paths: string[]) => {
  const bbs = paths.map((d) => bboxOfPath(d));
  return [Math.min(...bbs.map((b) => b[0])), Math.min(...bbs.map((b) => b[1])), Math.max(...bbs.map((b) => b[2])), Math.max(...bbs.map((b) => b[3]))];
};
// cheap path bbox: every number pair in the path (control points included; fine for placement)
function bboxOfPath(d: string) {
  const n = d.match(/-?\d*\.?\d+/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
export type Lockup = { svg: (h: number, extra?: string) => string; ratio: number };
// markBody: svg body in 0–100 units; stonePaths: the stone outlines (for measuring); word: fill
export function lockup(markBody: string, stonePaths: string[], wordFill: string, opts: { word?: Word; asc?: number; extra?: string } = {}): Lockup {
  const W = opts.word ?? WORD;
  const asc = opts.asc ?? 74; // the L's height at size 100 (≈ ascender of l)
  const [x0, y0, x1, y1] = markBox(stonePaths);
  const s = (asc + 1.2) / (y1 - y0); // stone height = ascender + overshoot
  const inkW = (bboxOfPath(stonePaths[0])[2] - bboxOfPath(stonePaths[0])[0]) * s;
  const mw = (x1 - x0) * s;
  const gapW = inkW * 0.75;
  const tx = -x0 * s, ty = 1.2 - y1 * s;
  const vw = mw + gapW + W.w + 2, top = -asc - 6, vh = asc + 6 + 26;
  const body = `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})">${markBody}</g>` +
    `<g transform="translate(${(mw + gapW).toFixed(2)} 0)"><path d="${W.d}" fill="${wordFill}"/>${W.extra}${opts.extra ?? ''}</g>`;
  return {
    ratio: vw / vh,
    svg: (h: number, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 ${top} ${vw.toFixed(1)} ${vh}" height="${h}" width="${((h * vw) / vh).toFixed(1)}" ${extra}>${body}</svg>`,
  };
}
export const wordOnly = (fill: string, W: Word = WORD) => ({
  svg: (h: number) => { const top = -80, vh = 106; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 ${top} ${W.w + 2} ${vh}" height="${h}" width="${((h * (W.w + 2)) / vh).toFixed(1)}"><path d="${W.d}" fill="${fill}"/>${W.extra}</svg>`; },
});
export const lbLockup = (night = false, small = false) => {
  const L = small ? LB_SMALL : LB_BIG;
  const p = night ? LB.night : LB.day;
  return lockup(lbMark(night, small), [L.a, L.b], p.ink);
};
export const stLockup = (night = false, small = false) => {
  const p = night ? ST.night : ST.day;
  return lockup(stMark(night, small), small ? LEAN_SMALL : LEAN, p.ink);
};

// ───────── pixel favicons, placed by hand ─────────
// T tile, K stone, k stone/tile half, W light, w light/tile half, c tile at half alpha (corner), . clear
export const FAV_LB = [
  '.cTTTTTTTTTTTTc.',
  'cTTTTTTTTTTTTTTc',
  'TTTTTTTTTTTTTTTT',
  'TTTTkkTTTTTTTTTT',
  'TTTkKKkwTTTTTTTT',
  'TTkKKKKWTkkTTTTT',
  'TTKKKKKWkKKKkTTT',
  'TTKKKKKWKKKKKkTT',
  'TTKKKKKWkKKKKKTT',
  'TTKKKKKwTKKKKKTT',
  'TTkKKKkTTkKKKKTT',
  'TTTkKkTTTTkKKkTT',
  'TTTTTTTTTTTkkTTT',
  'TTTTTTTTTTTTTTTT',
  'cTTTTTTTTTTTTTTc',
  '.cTTTTTTTTTTTTc.',
];
// the stones today (identity/symbol/final/src/pixel.ts), retold in this alphabet: S sand stone, s sand/tile half
export const FAV_ST = [
  '.cTTTTTTTTTTTTc.',
  'cTTTTTTTTTTTTTTc',
  'TTTTTTTTTTTTTTTT',
  'TTTTkkTTTTTTTTTT',
  'TTTkKKkTTTTTTTTT',
  'TTkKKKKTTssTTTTT',
  'TTKKKKKTsSSSsTTT',
  'TTKKKKKTSSSSSsTT',
  'TTKKKKKTsSSSSSTT',
  'TTKKKKKTTSSSSSTT',
  'TTkKKKkTTsSSSSTT',
  'TTTkKkTTTTsSSsTT',
  'TTTTTTTTTTTssTTT',
  'TTTTTTTTTTTTTTTT',
  'cTTTTTTTTTTTTTTc',
  '.cTTTTTTTTTTTTc.',
];
const mix = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export function pix(grid: string[], c: { T: string; K: string; W?: string; S?: string }, size = 16) {
  const P: Record<string, [string, number]> = { T: [c.T, 1], K: [c.K, 1], k: [mix(c.K, c.T, 0.5), 1], W: [c.W ?? '#fff', 1], w: [mix(c.W ?? '#fff', c.T, 0.5), 1], S: [c.S ?? '#fff', 1], s: [mix(c.S ?? '#fff', c.T, 0.5), 1], c: [c.T, 0.5] };
  let r = '';
  grid.forEach((row, y) => [...row].forEach((ch, x) => { const p = P[ch]; if (p) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${p[0]}"${p[1] < 1 ? ` fill-opacity="${p[1]}"` : ''}/>`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges">${r}</svg>`;
}
export const favLB = (size = 16) => pix(FAV_LB, { T: LB.tile, K: LB.night.stone, W: LB.night.light }, size);
export const favST = (size = 16) => pix(FAV_ST, { T: ST.tile, K: '#1d1a17', S: ST.sand }, size);
// vector icons (32px and up): rounded tile with the small mark
export const iconLB = (size: number, r = 22) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><rect width="100" height="100" rx="${r}" fill="${LB.tile}"/><rect x=".5" y=".5" width="99" height="99" rx="${r - 0.5}" fill="none" stroke="#fff" stroke-opacity=".13"/><g transform="translate(50 50) scale(.8) translate(-50 -50)">${lbMark(true, true, { stone: LB.night.stone, light: LB.night.light })}</g></svg>`;
export const iconST = (size: number, r = 22) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><rect width="100" height="100" rx="${r}" fill="${ST.tile}"/><g transform="translate(50 50) scale(.8) translate(-50 -50)"><path d="${LEAN_SMALL[0]}" fill="#1d1a17"/><path d="${LEAN_SMALL[1]}" fill="${ST.sand}"/></g></svg>`;

// ───────── a row of stones with light between them (the Light between world) ─────────
// Every stone whole, standing on one ground line, at one gap. Between each pair, where they come close, light.
export type RowStone = { t: number; b: number; l: number; r: number; rot: number; q?: number[]; skew?: number };
const KINDS: RowStone[] = [
  { t: 30, b: 26, l: 15, r: 13, rot: 4, q: [0.64, 0.66, 0.7, 0.54], skew: 3 },
  { t: 22, b: 24, l: 13, r: 16, rot: -28, q: [0.54, 0.63, 0.72, 0.7], skew: -3 },
  { t: 14, b: 13, l: 16, r: 15, rot: 0 },
  { t: 26, b: 22, l: 11, r: 11, rot: -6 },
  { t: 17, b: 16, l: 13, r: 14, rot: 18 },
  { t: 10, b: 10, l: 18, r: 17, rot: 2 },
  { t: 34, b: 28, l: 13, r: 12, rot: 3, skew: 2 },
  { t: 19, b: 19, l: 16, r: 15, rot: -35 },
];
export function stoneRow({ n = 16, base = 100, g = 5, seed = 7, scale = 1, start = 0 } = {}) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: { d: string; st: any }[] = [];
  let x = start;
  for (let i = 0; i < n; i++) {
    const k = KINDS[Math.floor(rnd() * KINDS.length)];
    const f = scale * (0.75 + rnd() * 0.55);
    const p = { x: 0, y: 0, rot: k.rot, t: k.t * f, b: k.b * f, l: k.l * f, r: k.r * f, q: k.q ?? [0.6, 0.62, 0.68, 0.58], skew: (k.skew ?? 0) * f };
    // ground it
    let st = stone(p);
    const bb = bbox(st);
    p.y = base - bb[3];
    p.x = x - bb[0];
    st = stone(p);
    if (out.length) {
      // start clear of the last stone, then step left until the gap is g
      const prev = out[out.length - 1].st;
      p.x += g + 2;
      st = stone(p);
      while (gap(prev, stone({ ...p, x: p.x - 0.4 })).m > g) { p.x -= 0.4; }
      st = stone(p);
    }
    out.push({ d: st.d, st });
    x = bbox(st)[2];
  }
  const hulls = out.slice(0, -1).map((o, i) => poly(hull([...samples(o.st, 60), ...samples(out[i + 1].st, 60)])));
  return { stones: out.map((o) => o.d), hulls, width: x - start };
}
// draws the row: stones in `fill`, light between each neighbouring pair (overlap of the pair grown by r)
export function rowBody(ds: string[], fill: string | ((i: number) => string), light: string, r = 5.5, hulls: string[] = []) {
  let defs = '', lights = '';
  for (let i = 0; i < ds.length - 1; i++) {
    const id = 'rw' + uid++;
    if (hulls[i]) defs += `<clipPath id="${id}h"><path d="${hulls[i]}"/></clipPath>`;
    defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="4000" height="1000"><path d="${ds[i + 1]}" fill="#fff" stroke="#fff" stroke-width="${2 * r}" stroke-linejoin="round"/></mask>`;
    lights += `<path d="${ds[i]}" fill="${light}" stroke="${light}" stroke-width="${2 * r}" stroke-linejoin="round" mask="url(#${id})"${hulls[i] ? ` clip-path="url(#${id}h)"` : ''}/>`;
  }
  const F = typeof fill === 'string' ? () => fill : fill;
  return `<defs>${defs}</defs>${lights}${ds.map((d, i) => `<path d="${d}" fill="${F(i)}"/>`).join('')}`;
}
