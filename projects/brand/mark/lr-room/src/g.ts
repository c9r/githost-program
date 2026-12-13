// Direction G (the colony curled into a G): the owner on H3, "if the curl went the other way, it would look like a G."
// Not a mirror: drawn as a capital G. The float is the G's top terminal, the body runs counterclockwise round the bowl,
// rises up the right side and turns in as the G's bar, where the tail ends. Solid, like H3; one color is one shape.
import { taper, GROUND, type Ground } from './marks.ts';
const f = (n: number) => n.toFixed(2);
const hole = (x: number, y: number, r: number) => `M${f(x - r)},${f(y)} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;

export type GOpts = { small?: boolean; v?: string };
// spines: from the head (top right) counterclockwise round the bowl, up the right side, in along the bar
export const SPINES: Record<string, { pts: [number, number][]; head: [number, number, number]; headSmall: number; w: [number, number]; ws: [number, number]; light: number }> = {
  a: { pts: [[68, 24], [52, 17], [34, 22], [22, 38], [20, 56], [28, 72], [44, 81], [62, 79], [75, 68], [79, 55], [68, 52], [55, 53]], head: [71, 27, 14], headSmall: 15.5, w: [15, 6], ws: [17, 9], light: 0.4 },
  b: { pts: [[66, 22], [48, 16], [30, 24], [21, 42], [22, 60], [33, 76], [51, 82], [68, 76], [78, 62], [78, 52], [64, 51]], head: [72, 26, 14], headSmall: 15.5, w: [16, 7], ws: [18, 10], light: 0.42 },
  c: { pts: [[64, 20], [46, 16], [29, 25], [20, 44], [23, 63], [35, 78], [53, 83], [70, 76], [79, 61], [80, 50], [68, 50], [58, 52]], head: [72, 25, 13], headSmall: 17, w: [14, 6.5], ws: [17, 9.5], light: 0.38 },
};

export function gcurl(g: Ground | 'ink', o: GOpts = {}) {
  const S = SPINES[o.v ?? 'a'];
  const { d, raw } = taper(S.pts, ...(o.small ? S.ws : S.w));
  const [cx, cy, R0] = S.head; const R = o.small ? S.headSmall : R0;
  const at = (q: number) => raw[Math.floor(q * (raw.length - 1))];
  const L = o.small ? [] : [{ p: at(S.light), r: 3.2 }];
  const core = o.small ? 6 : 5.5, kx = cx - 2, ky = cy - 2; // lit from the upper left, as the critters are
  if (g === 'ink') return `<path d="${d}${L.map((l) => hole(l.p[0], l.p[1], l.r)).join('')}" fill="currentColor" fill-rule="evenodd"/><path d="M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0Z${hole(kx, ky, core)}" fill="currentColor" fill-rule="evenodd"/>`;
  const c = GROUND[g];
  return `<path d="${d}" fill="${c.glass}"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.amber}"/><circle cx="${kx}" cy="${ky}" r="${core}" fill="#fffaf0"/>${L.map((l) => `<circle cx="${f(l.p[0])}" cy="${f(l.p[1])}" r="${l.r}" fill="#ffffff"/>`).join('')}`;
}
