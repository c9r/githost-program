// The Longroom wordmark, drawn from Host Grotesk 600 outlines with the stones' softened terminals.
// Fonts and opentype.js live in $TMPDIR/tools (see README); nothing machine-specific is written down.
import fs from 'node:fs';
import path from 'node:path';
import { soften } from '../../../identity/symbol/final/src/soften.ts';
import { stone } from '../../../identity/symbol/final/src/stone.ts';

const T = path.join(process.env.TMPDIR ?? '.', 'tools', 'node_modules');
// @ts-ignore: untyped module loaded from the tools folder at run time
const opentype = await import(path.join(T, 'opentype.js', 'dist', 'opentype.mjs'));
const fontCache: Record<string, any> = {};
export const font = (pkg = 'host-grotesk', w = 600) => {
  const k = pkg + w;
  if (!fontCache[k]) {
    const b = fs.readFileSync(path.join(T, '@fontsource', pkg, 'files', `${pkg}-latin-${w}-normal.woff`));
    fontCache[k] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  }
  return fontCache[k];
};
export const metrics = (f: any, size = 100) => {
  const s = size / f.unitsPerEm;
  return { xh: f.tables.os2.sxHeight * s, cap: f.tables.os2.sCapHeight * s, asc: f.ascender * s, desc: f.descender * s };
};

export type Word = { d: string; w: number; xh: number; cap: number; extra: string; glyphs: { ch: string; x: number; adv: number; bb: any }[] };
// track: em fraction. oo: how to draw the "oo" of room ('font' | 'stones'), with colors for the stone o's
export function drawWord(text = 'Longroom', { size = 100, track = -0.012, soft = true, k = 0.055, oo = 'font' as 'font' | 'stones', ooCols = ['#1d1a17', '#c2492f'] } = {}): Word {
  const f = font();
  const m = metrics(f, size);
  const s = size / f.unitsPerEm;
  let x = 0, d = '', extra = '';
  const gl = [...text].map((c) => f.charToGlyph(c));
  const glyphs: Word['glyphs'] = [];
  const ooAt = oo === 'stones' ? text.lastIndexOf('oo') : -1;
  gl.forEach((g: any, i: number) => {
    const p = g.getPath(x, 0, size);
    const bb = p.getBoundingBox();
    glyphs.push({ ch: text[i], x, adv: g.advanceWidth * s, bb });
    if (ooAt >= 0 && (i === ooAt || i === ooAt + 1)) extra += stoneO(bb, m, i === ooAt ? 0 : 1, ooCols[i - ooAt], size);
    else d += soft ? soften(p, { k, min: size * 0.055, max: size * 0.17, skipFlat: [0, -m.xh] }) : p.toPathData(2);
    x += g.advanceWidth * s + track * size;
    if (gl[i + 1]) x += f.getKerningValue(g, gl[i + 1]) * s;
  });
  return { d, w: x - track * size, xh: m.xh, cap: m.cap, extra, glyphs };
}

// An o drawn as a stone with a counter: letter first, stone second.
// which 0: the standing stone (upright, a little narrow, weight low); 1: the leaning stone (rounder, tilted).
function stoneO(bb: any, m: any, which: number, col: string, size: number): string {
  const cx = (bb.x1 + bb.x2) / 2, cy = (bb.y1 + bb.y2) / 2;
  const hw = (bb.x2 - bb.x1) / 2, hh = (bb.y2 - bb.y1) / 2;
  const stem = size * 0.118, thin = size * 0.1; // Host Grotesk 600 o: verticals ≈ .118em, horizontals ≈ .1em
  const P = which === 0
    ? { x: cx, y: cy, rot: 4, t: hh * 1.03, b: hh * 0.98, l: hw * 0.98, r: hw * 0.9, q: [0.64, 0.66, 0.7, 0.56], skew: hw * 0.08 }
    : { x: cx, y: cy, rot: -24, t: hh * 0.96, b: hh * 1.0, l: hw * 0.9, r: hw * 1.02, q: [0.56, 0.63, 0.72, 0.68], skew: -hw * 0.06 };
  const outer = stone(P).d;
  const inner = stone({ ...P, t: P.t - thin, b: P.b - thin, l: P.l - stem, r: P.r - stem, skew: P.skew * 0.5 }).d;
  return `<path d="${outer} ${inner}" fill="${col}" fill-rule="evenodd"/>`;
}
