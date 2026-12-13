// The pierced stone: one soft mass with an opening through it. Hepworth, not a diagram.
// A form is an outer stone and an inner stone (the opening), drawn even-odd.
import { stone } from '../../../identity/symbol/final/src/stone.ts';

export type SP = { x: number; y: number; rot?: number; t: number; b: number; l: number; r: number; q?: number[]; skew?: number };
export type Pierced = { outer: SP; hole: SP; name: string };
export const d = (p: SP) => stone({ q: [0.6, 0.62, 0.68, 0.58], ...p }).d;
export const body = (P: Pierced, fill: string, through = 'none') =>
  `${through !== 'none' ? `<path d="${d(P.hole)}" fill="${through}"/>` : ''}<path d="${d(P.outer)} ${d(P.hole)}" fill="${fill}" fill-rule="evenodd"/>`;

export const FORMS: Pierced[] = [
  { name: 'A · the lean, pierced high', outer: { x: 50, y: 52, rot: -14, t: 40, b: 36, l: 30, r: 27, q: [0.62, 0.66, 0.72, 0.58], skew: 4 }, hole: { x: 56, y: 40, rot: -30, t: 12, b: 11, l: 7, r: 8, q: [0.6, 0.62, 0.66, 0.6] } },
  { name: 'B · low and wide, the opening off-center', outer: { x: 50, y: 56, rot: -6, t: 30, b: 32, l: 40, r: 36, q: [0.64, 0.68, 0.72, 0.6], skew: 6 }, hole: { x: 60, y: 50, rot: -24, t: 13, b: 12, l: 9, r: 10 } },
  { name: 'C · standing, a tall window', outer: { x: 50, y: 50, rot: 6, t: 44, b: 40, l: 25, r: 23, q: [0.64, 0.66, 0.72, 0.56], skew: 3 }, hole: { x: 53, y: 40, rot: 8, t: 17, b: 14, l: 6, r: 6.5, q: [0.62, 0.6, 0.64, 0.6] } },
  { name: 'D · the opening reaching the edge (almost)', outer: { x: 50, y: 53, rot: -18, t: 40, b: 36, l: 31, r: 30, q: [0.62, 0.66, 0.72, 0.58], skew: 4 }, hole: { x: 62, y: 44, rot: -36, t: 15, b: 13, l: 10, r: 11 } },
  { name: 'E · a large opening, the stone a ring', outer: { x: 50, y: 52, rot: -12, t: 40, b: 37, l: 33, r: 30, q: [0.62, 0.66, 0.72, 0.58], skew: 3 }, hole: { x: 54, y: 46, rot: -28, t: 20, b: 18, l: 15, r: 16 } },
  { name: 'F · pebble with a seed-shaped opening', outer: { x: 50, y: 54, rot: -22, t: 36, b: 34, l: 34, r: 30, q: [0.6, 0.64, 0.7, 0.62], skew: 2 }, hole: { x: 52, y: 47, rot: 40, t: 13, b: 13, l: 6, r: 6, q: [0.5, 0.5, 0.5, 0.5] } },
];

// Depth: inside the near opening, the tunnel's wall, and the far opening (shifted by dx, dy, scaled by k) lit.
export function tunnel(P: Pierced, c: { stone: string; wall: string; light: string }, dx = -5, dy = 4, k = 0.82, id = 't') {
  const H = P.hole;
  const far = { ...H, x: H.x + dx, y: H.y + dy, t: H.t * k, b: H.b * k, l: H.l * k, r: H.r * k };
  return `<defs><clipPath id="${id}"><path d="${d(H)}"/></clipPath></defs>` +
    `<path d="${d(H)}" fill="${c.wall}"/><path d="${d(far)}" fill="${c.light}" clip-path="url(#${id})"/>` +
    `<path d="${d(P.outer)} ${d(H)}" fill="${c.stone}" fill-rule="evenodd"/>`;
}
