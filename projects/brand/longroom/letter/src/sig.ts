// The signature: longroom lettered with a pen, its g's tail running long under the word.
import { g, L } from './letters.ts';
import { penStroke, type Nib } from './pen.ts';

export const NIB: Nib = { w: 21, h: 9, angle: -24 };
export const NIB_SMALL: Nib = { w: 30, h: 16, angle: -20 }; // for the mark below 48px: heavier, rounder

// ink, paper and a signing blue
export const C = {
  day: { ground: '#f7f5f0', ink: '#15141a', blue: '#2f45ff', muted: '#5b5a60', rule: '#e3e0d8', surface: '#efece5' },
  night: { ground: '#0e0e13', ink: '#f1f0ec', blue: '#8290ff', muted: '#a4a3aa', rule: '#26252c', surface: '#17171e' },
};

const GAPS = [26, 26, 26, 22, 33, 20, 26];
const shift = (d: string, dx: number) => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_m, a, b) => `${(+a + dx).toFixed(2)},${b}`);

/** reachTo: where the g's tail ends, in word units (default: under the end of the second o). */
export function word(o: { reachTo?: number; nib?: Nib } = {}) {
  const chars = [...'longroom'];
  const xs: number[] = [];
  let x = 0;
  chars.forEach((ch, i) => { xs.push(x); x += (ch === 'g' ? 74 : L[ch].adv) + (GAPS[i] ?? 26); });
  const width = xs[7] + L.m.adv;
  const reachTo = o.reachTo ?? xs[6] + 92;
  const nib = o.nib ?? NIB;
  const rest = chars.map((ch, i) => (ch === 'g' ? '' : shift(L[ch].d, xs[i]))).join(' ');
  const gd = shift(g(reachTo - xs[3], { kind: 'loop', lift: 12 }).d, xs[3]);
  const a = penStroke(rest, nib), b = penStroke(gd, nib, { exitTaper: 0.3 });
  return { d: a.d + b.d, width, reachTo, top: -190, bottom: 72 };
}
export function wordSvg(fill: string, h: number, o: { reachTo?: number; style?: string; pad?: number } = {}) {
  const w = word(o);
  const right = Math.max(w.width, w.reachTo) + 14;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 ${w.top} ${right + 16} ${w.bottom - w.top}" style="height:${h}px;width:auto;display:block;overflow:visible;${o.style ?? ''}" role="img" aria-label="Longroom"><path d="${w.d}" fill="${fill}"/></svg>`;
}
/** the mark: the g alone, its tail a short flick. */
export function mark(o: { nib?: Nib; reach?: number } = {}) {
  return penStroke(g(o.reach ?? 150, { kind: 'loop', lift: 8 }).d, o.nib ?? NIB, { exitTaper: 0.35 });
}
export function markSvg(fill: string, h: number, o: { nib?: Nib; style?: string } = {}) {
  const m = mark(o);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-22 -116 196 196" style="height:${h}px;width:auto;display:block;${o.style ?? ''}" role="img" aria-label="Longroom"><path d="${m.d}" fill="${fill}"/></svg>`;
}
export function tileSvg(px: number, bg: string, fill: string, nib: Nib = NIB_SMALL) {
  const m = mark({ nib, reach: 140 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-34 -132 224 224" width="${px}" height="${px}" style="display:block"><rect x="-34" y="-132" width="224" height="224" rx="50" fill="${bg}"/><path d="${m.d}" fill="${fill}"/></svg>`;
}
