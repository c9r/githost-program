// Glyph outlines from open fonts, for drawn wordmarks. Paths are resolved at run time from
// NM (a node_modules dir holding opentype.js and the @fontsource packages); nothing here names a machine path.
import fs from 'node:fs';
const NM = process.env.NM ?? '';
const otm: any = await import(NM + "/opentype.js/dist/opentype.mjs"); const ot = otm.default ?? otm;

export type Font = any;
const cache = new Map<string, Font>();
export function font(pkg: string, weight: number, style = 'normal'): Font {
  const key = `${pkg}-${weight}-${style}`;
  if (!cache.has(key)) {
    const file = `${NM}/@fontsource/${pkg}/files/${pkg}-latin-${weight}-${style}.woff`;
    const buf = fs.readFileSync(file);
    cache.set(key, ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  }
  return cache.get(key);
}
export const fontUrl = (pkg: string, weight: number, style = 'normal') =>
  `${NM}/@fontsource/${pkg}/files/${pkg}-latin-${weight}-${style}.woff2`;

export type Box = { x1: number; y1: number; x2: number; y2: number };
export type Placed = { ch: string; x: number; adv: number; d: string; box: Box; contours: { d: string; box: Box }[] };

const r = (n: number) => Math.round(n * 100) / 100;

function splitContours(cmds: any[]) {
  const out: { d: string; box: Box }[] = [];
  let cur: any[] = [];
  const flush = () => {
    if (!cur.length) return;
    const p = new ot.Path(); p.commands = cur;
    const b = p.getBoundingBox();
    out.push({ d: p.toPathData(2), box: { x1: b.x1, y1: b.y1, x2: b.x2, y2: b.y2 } });
    cur = [];
  };
  for (const c of cmds) { if (c.type === 'M') flush(); cur.push(c); }
  flush();
  return out;
}

/** Lay out a string at a size with the font's kerning and an optional tracking (in em). Baseline at y. */
export function layout(f: Font, text: string, size: number, x = 0, y = 0, track = 0): Placed[] {
  const glyphs = f.stringToGlyphs(text);
  const scale = size / f.unitsPerEm;
  const out: Placed[] = [];
  let cx = x;
  glyphs.forEach((g: any, i: number) => {
    const p = g.getPath(cx, y, size);
    const b = p.getBoundingBox();
    const adv = g.advanceWidth * scale;
    out.push({ ch: text[i], x: cx, adv, d: p.toPathData(2), box: { x1: b.x1, y1: b.y1, x2: b.x2, y2: b.y2 }, contours: splitContours(p.commands) });
    let k = 0;
    if (i < glyphs.length - 1) k = f.getKerningValue(g, glyphs[i + 1]) * scale;
    cx += adv + k + track * size;
  });
  return out;
}
export const width = (ps: Placed[]) => ps.length ? ps[ps.length - 1].x + ps[ps.length - 1].adv - ps[0].x : 0;
export const metrics = (f: Font, size: number) => {
  const s = size / f.unitsPerEm; const os2 = f.tables.os2;
  return { xh: os2.sxHeight * s, cap: os2.sCapHeight * s, asc: f.ascender * s, desc: -f.descender * s };
};

