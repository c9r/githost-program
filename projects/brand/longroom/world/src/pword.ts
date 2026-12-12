// The wordmark, cut from paper: a font's outlines run through the scissor.
import { font, layout } from './type.ts';
import { cut, contours } from './paper.ts';

export function paperWord(text: string, size: number, fill: string, o: { pkg?: string; weight?: number; seed?: number; track?: number } = {}) {
  const f = font(o.pkg ?? 'bricolage-grotesque', o.weight ?? 700);
  const glyphs = f.stringToGlyphs(text), sc = size / f.unitsPerEm;
  let x = 0, d = '', seed = o.seed ?? 5;
  glyphs.forEach((g: any, i: number) => {
    const p = g.getPath(x, 0, size);
    for (const c of contours(p.commands, 8)) d += cut(c, seed++, { step: size * 0.045, wander: size * 0.004 });
    x += g.advanceWidth * sc + (o.track ?? -0.01) * size + (i < glyphs.length - 1 ? f.getKerningValue(g, glyphs[i + 1]) * sc : 0);
  });
  const asc = f.ascender * sc, desc = -f.descender * sc;
  return { d, w: x, asc, desc, svg: (h?: number) => { const H = asc + desc, s = h ? h / H : 1; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-size * 0.03} ${-asc} ${x + size * 0.06} ${H}" width="${((x + size * 0.06) * s).toFixed(1)}" height="${(H * s).toFixed(1)}"><path d="${d}" fill="${fill}" fill-rule="nonzero"/></svg>`; } };
}
