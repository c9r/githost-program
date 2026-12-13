// "Light between": the Lean's two stones, and the light in the space between them.
// The light is the convex hull of the pair minus the stones, optionally trimmed to a band so only the gap glows.
import { stone } from '../../../identity/symbol/final/src/stone.ts';
import { compose, center, samples } from '../../../identity/symbol/final/src/fit.ts';
import { VF } from '../../../identity/symbol/final/src/mark.ts';

type P = typeof VF.a;
export const hull = (pts: number[][]): number[][] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: number[][] = [], up: number[][] = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
export const poly = (pts: number[][]) => 'M' + pts.map((q) => q.map((v) => v.toFixed(2)).join(',')).join('L') + 'Z';

export type Light = { a: string; b: string; hull: string; gap: number; box: number[] };
// g: the gap between the stones, in mark units (the stones identity uses 2.6; small sizes 5.5)
export function lightMark({ g = 2.6, a = VF.a, b = VF.b, h = 78, w = 84 }: { g?: number; a?: P; b?: P; h?: number; w?: number } = {}): Light {
  let c = compose(a, b, { g, base: 88 });
  let [A, B] = center(c.pa, c.pb, { h, w });
  const s = A.t / a.t;
  c = compose(a, b, { g: g / s, base: 88 });
  [A, B] = center(c.pa, c.pb, { h, w });
  const sa = stone(A), sb = stone(B);
  const H = hull([...samples(sa, 90), ...samples(sb, 90)]);
  const xs = H.map((q) => q[0]), ys = H.map((q) => q[1]);
  return { a: sa.d, b: sb.d, hull: poly(H), gap: g, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

// The mark as svg body. mode 'hull': light fills hull−stones. 'band': the same, clipped to a soft vertical band at the gap.
export function lightBody(L: Light, stones: string, light: string, id = 'm', mode: 'hull' | 'band' = 'hull', band = [30, 66]): string {
  const clip = mode === 'band' ? `<clipPath id="${id}c"><rect x="0" y="${band[0]}" width="100" height="${band[1] - band[0]}"/></clipPath>` : '';
  return `<defs>${clip}</defs><path d="${L.hull}" fill="${light}"${mode === 'band' ? ` clip-path="url(#${id}c)"` : ''}/><path d="${L.a}" fill="${stones}"/><path d="${L.b}" fill="${stones}"/>`;
}

// The lit sliver: where the two stones, each grown by r, overlap; the stones drawn over it leave only the gap lit,
// with short tips of light where it spills past the ends of the gap. r sets how far it spills.
export function sliverBody(L: Light, stones: string, light: string, id = 's', r = 6, stoneB = stones): string {
  return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><path d="${L.b}" fill="#fff" stroke="#fff" stroke-width="${2 * r}" stroke-linejoin="round"/></mask></defs>` +
    `<path d="${L.a}" fill="${light}" stroke="${light}" stroke-width="${2 * r}" stroke-linejoin="round" mask="url(#${id})"/>` +
    `<path d="${L.a}" fill="${stones}"/><path d="${L.b}" fill="${stoneB}"/>`;
}

// A sliver with a pale core: the light is hot at the edges where it meets the stones and pale in the middle,
// two flat fills, no gradient. core: how much of the gap the pale core takes (0–1).
export function glowBody(L: Light, stones: string, edge: string, core: string, id = 'g', r = 7, rim = 1.4, stoneB = stones): string {
  const grown = (p: string, w: number, col: string) => `<path d="${p}" fill="${col}" stroke="${col}" stroke-width="${2 * w}" stroke-linejoin="round"/>`;
  return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><path d="${L.b}" fill="#fff" stroke="#fff" stroke-width="${2 * r}" stroke-linejoin="round"/></mask>` +
    `<mask id="${id}2" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><g mask="url(#${id})">${grown(L.a, r, '#fff')}</g></mask></defs>` +
    `<g mask="url(#${id})">${grown(L.a, r, edge)}</g>` +
    `<g mask="url(#${id}2)"><rect x="-20" y="-20" width="140" height="140" fill="${core}"/>${grown(L.a, rim, edge)}${grown(L.b, rim, edge)}</g>` +
    `<path d="${L.a}" fill="${stones}"/><path d="${L.b}" fill="${stoneB}"/>`;
}
