// The otter: a sea otter floating on its back, holding its stone. Drawn from soft forms, like the stones.
// Composition: a crescent (head and hind feet up, back curved into the water), the stone on its chest. viewBox 0 0 100 100.
import { stone } from '../../../identity/symbol/final/src/stone.ts';
type SP = { x: number; y: number; rot?: number; t: number; b: number; l: number; r: number; q?: number[]; skew?: number };
export const S = (p: SP) => stone({ q: [0.6, 0.62, 0.66, 0.6], ...p }).d;

export type OtterCols = { body: string; face: string; eye: string; stone: string; cut?: string };
export type OtterP = { headR?: number; stoneTilt?: number };
export function otter(c: OtterCols, o: OtterP = {}) {
  const hr = o.headR ?? 13.5;
  const body = 'M19,46 C17,67 33,81 52,81 C70,81 83,70 87,55 L84,50 C79,58 69,63 55,63 C43,63 35,57 31,47 Z';
  const feet = S({ x: 85, y: 43, rot: 24, t: 9, b: 4.5, l: 4, r: 5 }) + S({ x: 92.5, y: 49, rot: 50, t: 8, b: 4, l: 3.6, r: 4.6 });
  const head = S({ x: 25, y: 38, rot: -8, t: hr, b: hr * 0.98, l: hr * 1.02, r: hr });
  const muzzle = S({ x: 36.8, y: 34.5, rot: 14, t: 6.6, b: 6.4, l: 7.5, r: 7.6 });
  const ear = S({ x: 16.5, y: 28.5, rot: -30, t: 3, b: 2.6, l: 2.8, r: 3 });
  const st = S({ x: 56.5, y: 56.5, rot: o.stoneTilt ?? -12, t: 7.6, b: 7.2, l: 10.4, r: 9.8, q: [0.62, 0.66, 0.7, 0.6] });
  // arms rise from the chest; the hands close over the top of the stone
  const arms = '';
  const paws = S({ x: 46.6, y: 54.2, rot: 62, t: 2.9, b: 2.7, l: 4, r: 3.8 }) + S({ x: 66.2, y: 52.6, rot: -58, t: 2.9, b: 2.7, l: 4, r: 3.8 });
  return `<path d="${body}" fill="${c.body}"/><path d="${feet}" fill="${c.body}"/>` +
    `<path d="${ear}" fill="${c.body}"/><path d="${head} ${muzzle}" fill="${c.face}"/>` +
    `<circle cx="29.5" cy="33" r="1.9" fill="${c.eye}"/><path d="${S({ x: 43.4, y: 32, rot: 14, t: 2.2, b: 2, l: 2.5, r: 2.5 })}" fill="${c.eye}"/>` +
    `<path d="${st}" fill="${c.stone}"${c.cut ? ` stroke="${c.cut}" stroke-width="2.4"` : ''}/>${arms}<path d="${paws}" fill="${c.body}"${c.cut ? ` stroke="${c.cut}" stroke-width="1.6"` : ''}/>`;
}
