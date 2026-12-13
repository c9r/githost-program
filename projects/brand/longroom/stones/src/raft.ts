// The otter's world: its colors, the lockup, water, and the raft.
import { otter, type OtterCols } from './otter.ts';
import { drawWord } from './word.ts';

// One set of colors on every ground, as a character keeps its coat. The stone is the one bright thing.
export const OT: OtterCols = { body: '#5a4335', face: '#eadfce', eye: '#1b1512', stone: '#ef6a3c' };
// one color: the stone is set apart from the coat by a thin cut, the hands rest on it
export const OT_MONO = (c: string, bg: string): OtterCols => ({ body: c, face: c, eye: bg, stone: c, cut: bg });
export const G = {
  day: { page: '#f7f5f0', header: '#efece6', canvas: '#ffffff', ink: '#17130f', muted: '#5b544c', border: '#e2ddd5', sea: '#bfd3d1', seaLine: '#8fb0ad' },
  night: { page: '#0c1416', header: '#081012', canvas: '#132024', ink: '#eef0ec', muted: '#a3afad', border: '#21343a', sea: '#16343a', seaLine: '#2c565e' },
};
// every otter keeps its own stone; tones from the stones identity's avatars, and the brand's stone once in a while
const STONES = ['#ef6a3c', '#8d9aa6', '#b9a28e', '#7f86b3', '#a7b9a0', '#c9b9a6', '#6f8fa8'];

// the otter alone, cropped to its form (viewBox bounds of the drawing)
export const OB = { x: 10.5, y: 23, w: 89.5, h: 59.5 };
export const otterSvg = (h: number, c: OtterCols = OT, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${OB.x} ${OB.y} ${OB.w} ${OB.h}" height="${h}" width="${(h * OB.w) / OB.h}" ${extra}>${otter(c)}</svg>`;
export const otterTile = (px: number, bg = '#0c1416', r = 22, c: OtterCols = OT) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}"><rect width="100" height="100" rx="${r}" fill="${bg}"/><g transform="translate(50 52) scale(1.02) translate(-54 -53)">${otter(c)}</g></svg>`;

// lockup: the otter floats beside the word, its back on the baseline, its head at the cap height
const WORD = drawWord('Longroom', { size: 100 });
export function lockup(h: number, night: boolean, c: OtterCols = OT) {
  const ink = night ? G.night.ink : G.day.ink;
  const s = 84 / OB.h; // otter spans 84 units: from below baseline (back in the water) to above the cap
  const ow = OB.w * s, gap = 16;
  const vw = ow + gap + WORD.w + 2, top = -88, vh = 120;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 ${top} ${vw.toFixed(1)} ${vh}" height="${h}" width="${((h * vw) / vh).toFixed(1)}"><g transform="translate(${(-OB.x * s).toFixed(2)} ${(-78 - OB.y * s + 8).toFixed(2)}) scale(${s.toFixed(4)})">${otter(c)}</g><g transform="translate(${(ow + gap).toFixed(1)} 0)"><path d="${WORD.d}" fill="${ink}"/></g></svg>`;
}

// a scene: otters floating on a waterline; water drawn over their submerged halves, ripples around each
let uid = 0;
type Float = { x: number; y: number; s: number; flip?: boolean; stone?: string; c?: OtterCols };
export function scene(w: number, h: number, waterY: number, floats: Float[], night: boolean) {
  const P = night ? G.night : G.day;
  const id = 'sc' + uid++;
  let otters = '', ripples = '';
  for (const f of floats) {
    const c = { ...(f.c ?? OT), stone: f.stone ?? OT.stone };
    // otter units: its waterline is about y 66 (where the back meets the water)
    const tx = f.x - 54 * f.s * (f.flip ? -1 : 1), ty = f.y - 66 * f.s;
    otters += `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${(f.flip ? -1 : 1) * f.s} ${f.s})">${otter(c)}</g>`;
    for (let i = 1; i <= 3; i++) ripples += `<ellipse cx="${f.x}" cy="${f.y + 1 * f.s}" rx="${(40 + i * 13) * f.s}" ry="${(4 + i * 2.2) * f.s}" fill="none" stroke="${P.seaLine}" stroke-width="${Math.max(1, 0.9 * f.s)}" opacity="${0.9 - i * 0.22}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><clipPath id="${id}"><rect x="0" y="${waterY}" width="${w}" height="${h - waterY}"/></clipPath></defs>
    <rect x="0" y="${waterY}" width="${w}" height="${h - waterY}" fill="${P.sea}"/>${otters}
    <g clip-path="url(#${id})"><rect x="0" y="${waterY}" width="${w}" height="${h - waterY}" fill="${P.sea}" opacity="${night ? 0.8 : 0.9}"/>${ripples}</g>
    <rect x="0" y="${waterY}" width="${w}" height="1.5" fill="${P.seaLine}"/></svg>`;
}
// a raft: n otters in a loose line at one waterline, alternately facing, each with its own stone
export function raft(w: number, h: number, n: number, night: boolean, seed = 3) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const waterY = h * 0.62;
  const step = w / n;
  const floats: Float[] = [];
  for (let i = 0; i < n; i++) {
    const sc = (h / 120) * (0.85 + rnd() * 0.3);
    const st = i === Math.floor(n / 2) ? OT.stone : STONES[1 + Math.floor(rnd() * (STONES.length - 1))];
    floats.push({ x: step * (i + 0.5) + (rnd() - 0.5) * step * 0.15, y: waterY, s: sc, flip: rnd() < 0.4, stone: st });
  }
  return scene(w, h, waterY, floats, night);
}
