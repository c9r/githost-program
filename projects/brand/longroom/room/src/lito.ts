// The lit o: a window with someone in it. A ring (the frame) and its counter filled with light.
import { layout, metrics } from './lib.ts';

/** Superellipse path centered at (cx,cy), radii a,b, exponent n (2 = ellipse). */
export function squircle(cx: number, cy: number, a: number, b: number, n: number, steps = 160) {
  let d = '';
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    const x = cx + a * Math.sign(c) * Math.abs(c) ** (2 / n), y = cy + b * Math.sign(s) * Math.abs(s) ** (2 / n);
    d += (i ? 'L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2);
  }
  return d + 'Z';
}
export type LitO = { n: number; ar: number; wt: number }; // exponent, height/width, frame weight as fraction of width
/** Mark in a 100 box: frame (even-odd ring) and light (the counter). */
export function litMark(o: LitO, c: { frame: string; light: string }, size: number | string = 100) {
  const W = 72, H = W * o.ar, t = W * o.wt;
  const cx = 50, cy = 50, a = W / 2, b = H / 2;
  const outer = squircle(cx, cy, a, b, o.n), inner = squircle(cx, cy, a - t, b - t * 1.0, o.n);
  const sz = typeof size === 'number' ? `width="${size}" height="${size}"` : size;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" ${sz}><path d="${outer}${inner}" fill-rule="evenodd" fill="${c.frame}"/><path d="${inner}" fill="${c.light}"/></svg>`;
}

/** Split an opentype path string into subpaths. */
export const subpaths = (d: string) => d.split(/(?=M)/).filter(Boolean);

/** Wordmark with the o at index `lit` lit: its counter filled. Mode 'font' keeps the font's o; 'window' redraws it as the mark's squircle. */
export function litWord(f: any, text: string, size: number, tracking: number, lit: number, o: LitO, c: { ink: string; light: string; frame?: string }, mode: 'font' | 'window' = 'window') {
  const { glyphs, width } = layout(f, text, size, tracking);
  const m = metrics(f, size);
  let body = '';
  glyphs.forEach((g, i) => {
    if (i !== lit) { body += `<path d="${g.d}" fill="${c.ink}"/>`; return; }
    if (mode === 'font') {
      const [outer, inner] = subpaths(g.d);
      body += `<path d="${outer}${inner}" fill-rule="evenodd" fill="${c.frame ?? c.ink}"/><path d="${inner}" fill="${c.light}"/>`;
    } else {
      // match the font o's box and its stem weight
      const bb = g.bb, W = bb.x2 - bb.x1, H = bb.y2 - bb.y1;
      const [, inner] = subpaths(g.d);
      const t = W * o.wt;
      const cx = (bb.x1 + bb.x2) / 2, cy = (bb.y1 + bb.y2) / 2;
      const outerP = squircle(cx, cy, W / 2, H / 2, o.n), innerP = squircle(cx, cy, W / 2 - t, H / 2 - t * 0.92, o.n);
      void inner;
      body += `<path d="${outerP}${innerP}" fill-rule="evenodd" fill="${c.frame ?? c.ink}"/><path d="${innerP}" fill="${c.light}"/>`;
    }
  });
  return { body, width, m };
}
