// The room: one wide field of flat light that every avatar is a window onto.
// Flat shapes only, never a gradient. Deterministic: the same field everywhere, forever.
import { squircle } from './lito.ts';

export const FW = 4000, FH = 900;
export const ROOM = {
  wall: '#15151a', panel: '#22212a', floor: '#1d1b20',
  sky: '#9cc8ff', dusk: '#7b7cf0', pale: '#fff1d6', sun: '#f5a524', glow: '#ff8a5c', ember: '#e35a2a',
};

function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function hash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

const archP = (x: number, w: number, top: number, bot: number) =>
  `M${x},${bot}V${top + w / 2}A${w / 2},${w / 2} 0 0 1 ${x + w},${top + w / 2}V${bot}Z`;

/** The field's SVG content in FW×FH units: tall windows, the dim shafts they throw, and the light they lay on the floor. */
export const ANCHORS: [number, number][] = [];
export function roomField(): string {
  const r = rng(11);
  ANCHORS.length = 0;
  const R = ROOM;
  const FLOOR = 640;
  let back = `<rect width="${FW}" height="${FH}" fill="${R.wall}"/><rect y="${FLOOR}" width="${FW}" height="${FH - FLOOR}" fill="${R.floor}"/>`;
  let shafts = '', wins = '', pools = '';
  const kinds = [R.sky, R.pale, R.sun, R.dusk, R.pale, R.sky, R.sun];
  const poolc = [R.glow, R.sun, R.pale, R.ember, R.glow, R.sun];
  let x = -40, i = 0;
  while (x < FW) {
    const w = 110 + Math.round(r() * 120), top = 40 + Math.round(r() * 140), bot = 420 + Math.round(r() * 110);
    const len = bot - top, k = 1.25, m = 0.36;
    // shaft: from the window down to the floor, a flat plane a little lighter than the wall
    const dx = (FLOOR - bot) * 1.35;
    shafts += `<path d="M${x},${bot} L${x + w},${bot} L${x + w + dx + 60},${FLOOR} L${x + dx},${FLOOR}Z" fill="${R.panel}"/>`;
    shafts += `<path d="M${x},${top + w / 2} L${x + w},${top + w / 2} L${x + w + 140},${bot} L${x + 60},${bot}Z" fill="${R.panel}" opacity="0"/>`;
    // window
    const kind = kinds[i % kinds.length];
    wins += `<path d="${archP(x, w, top, bot)}" fill="${kind}"/>`;
    if (kind === R.sky || kind === R.dusk) wins += `<path d="M${x},${bot - len * 0.3}H${x + w}V${bot}H${x}Z" fill="${r() > 0.5 ? R.sun : R.pale}"/>`;
    // pool: the window laid down on the floor (same affine as the mark), arched end far
    const px = x + dx, py = FLOOR + 22, s = 0.9 + r() * 0.3;
    const rr = w / 2, K = 0.5523, sh = len - rr;
    const T = (u: number, v: number) => `${(px + s * (u + k * v)).toFixed(1)},${(py + s * m * v).toFixed(1)}`;
    pools += `<path d="M${T(0, 0)} L${T(w, 0)} L${T(w, sh)} C${T(w, sh + K * rr)} ${T(rr + K * rr, len)} ${T(rr, len)} C${T(rr - K * rr, len)} ${T(0, sh + K * rr)} ${T(0, sh)}Z" fill="${poolc[i % poolc.length]}"/>`;
    ANCHORS.push([x, top + w * 0.35], [x + w, bot - 30], [x + w * 0.5, bot], [px + s * (w + k * len * 0.5), py + s * m * len * 0.4], [px + s * (k * len), py + s * m * len * 0.9]);
    x += w + 150 + Math.round(r() * 260); i++;
  }
  return back + shafts + wins + pools;
}

export type Who = { name: string; kind: 'person' | 'agent' };
/** An avatar: a window onto the field. People are round; agents are the lit-o window. */
export function avatar(who: Who, size: number, id = '') {
  const h = hash(who.name), r = rng(h);
  if (!ANCHORS.length) roomField();
  const crop = 170 + Math.round(r() * 90);
  const [ax, ay] = ANCHORS[Math.floor(r() * ANCHORS.length)];
  const cx = Math.min(FW - crop / 2, Math.max(crop / 2, ax + (r() - 0.5) * crop * 0.5)), cy = Math.min(FH - crop / 2, Math.max(crop / 2, ay + (r() - 0.5) * crop * 0.5));
  const cid = 'a' + h.toString(36) + id + size;
  const shape = who.kind === 'person'
    ? `<circle cx="50" cy="50" r="50"/>`
    : `<path d="${squircle(50, 50, 50, 50, 3.2)}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><defs><clipPath id="${cid}">${shape}</clipPath></defs>
  <g clip-path="url(#${cid})"><svg x="0" y="0" width="100" height="100" viewBox="${(cx - crop / 2).toFixed(1)} ${(cy - crop / 2).toFixed(1)} ${crop} ${crop}" preserveAspectRatio="xMidYMid slice">${FIELD_REF}</svg></g><g clip-path="url(#${cid})" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="5">${shape}</g></svg>`;
}
// Avatars reference one shared <symbol> so the field is defined once per page.
export const FIELD_REF = `<use href="#lr-room"/>`;
export const fieldDefs = () => `<svg width="0" height="0" style="position:absolute"><defs><symbol id="lr-room" viewBox="0 0 ${FW} ${FH}" width="${FW}" height="${FH}" overflow="visible">${roomField()}</symbol></defs></svg>`;
