// The weave: the word made of threads. Each thread is a long horizontal line (a run, across time);
// where it passes through a letter it thickens. The word is what the threads make together.
import { flatten, loadFont } from './oo.ts';

export const FONT = loadFont('@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff');

type Seg = [number, number];
/** intervals where the horizontal line y lies inside the word's outline (nonzero winding), in px */
export function wordSlices(text: string, size: number, track = 0) {
  const polys: { X: number; Y: number }[][] = [];
  let x = 0;
  let prev: any = null;
  for (const ch of text) {
    const g = FONT.charToGlyph(ch);
    if (prev) x += (FONT.getKerningValue(prev, g) * size) / FONT.unitsPerEm;
    for (const p of flatten(g.getPath(x, 0, size), 16)) polys.push(p.map((q) => ({ X: q.X / 100, Y: q.Y / 100 })));
    x += (g.advanceWidth * size) / FONT.unitsPerEm + track;
    prev = g;
  }
  const width = x - track;
  const slice = (y: number): Seg[] => {
    const xs: [number, number][] = [];
    for (const p of polys) for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      if ((a.Y <= y && b.Y > y) || (b.Y <= y && a.Y > y)) {
        const t = (y - a.Y) / (b.Y - a.Y);
        xs.push([a.X + t * (b.X - a.X), b.Y > a.Y ? 1 : -1]);
      }
    }
    xs.sort((p, q) => p[0] - q[0]);
    const out: Seg[] = [];
    let w = 0, start = 0;
    for (const [xx, d] of xs) { const was = w; w += d; if (was === 0 && w !== 0) start = xx; else if (was !== 0 && w === 0) out.push([start, xx]); }
    return out;
  };
  const k = size / FONT.unitsPerEm;
  return { slice, width, cap: FONT.tables.os2.sCapHeight * k, desc: 0.24 * size };
}

// deterministic smooth noise
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }
export function smooth(seed: number) {
  const r = rng(seed); const ph = [r(), r(), r(), r()].map((v) => v * Math.PI * 2);
  return (t: number) => 0.5 + 0.25 * Math.sin(t * 2.1 + ph[0]) + 0.15 * Math.sin(t * 5.3 + ph[1]) + 0.1 * Math.sin(t * 11.7 + ph[2]);
}

export type WeaveOpts = {
  text?: string; size?: number; lines?: number; W: number; H: number; x0: number; baseY: number;
  thread: string; letter: string; accent?: string; accentEvery?: number; hair?: number; fill?: number; seed?: number;
  spanMin?: number; // fraction of width each thread covers at least
};
/** A weave as SVG elements: threads across [0,W], thick inside the letters. */
export function weave(o: WeaveOpts) {
  const text = o.text ?? 'Longroom', size = o.size ?? 300, lines = o.lines ?? 40;
  const s = wordSlices(text, size);
  const top = o.baseY - s.cap - size * 0.02, bot = o.baseY + s.desc;
  const pitch = (bot - top) / lines;
  const th = pitch * (o.fill ?? 0.62);
  const hair = o.hair ?? 1;
  const r = rng(o.seed ?? 7);
  let out = '';
  for (let i = 0; i < lines; i++) {
    const y = top + pitch * (i + 0.5);
    const segs = s.slice(y - o.baseY).map(([a, b]) => [a + o.x0, b + o.x0]);
    // the thread: starts and ends at its own moment; always covers the letters it passes through
    const first = segs.length ? segs[0][0] : o.x0 + r() * s.width;
    const last = segs.length ? segs[segs.length - 1][1] : first + 20;
    const span = o.spanMin ?? 0.35;
    const a = Math.min(first - 12, r() * (o.W * (1 - span)));
    const b = Math.max(last + 12, a + o.W * span + r() * (o.W - a - o.W * span));
    const isAccent = o.accent && (o.accentEvery ? i % o.accentEvery === 3 : false);
    const col = isAccent ? o.accent! : o.thread;
    out += `<rect x="${a.toFixed(1)}" y="${(y - hair / 2).toFixed(2)}" width="${(b - a).toFixed(1)}" height="${hair}" fill="${col}"/>`;
    for (const [sa, sb] of segs) out += `<rect x="${sa.toFixed(1)}" y="${(y - th / 2).toFixed(2)}" width="${(sb - sa).toFixed(1)}" height="${th.toFixed(2)}" rx="${(th / 2).toFixed(2)}" fill="${isAccent ? o.accent : o.letter}"/>`;
  }
  return out;
}
