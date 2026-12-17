// Marks trimmed to their ink, for the header (brand-lead and design-director, after the owner pointed out the G was too
// small in the logo). A drawing in the 100 box keeps its own margin; here the viewBox is its ink plus a hair of
// optical overshoot, so a 20px-tall box gives 20px of mark and the header can set it at the wordmark's ascender height.
// Writes the set for the mirror (H3 flipped) to g-mirror/ and for the drawn G to g/.
// usage: NM=<node_modules> node src/trim.ts
import fs from 'node:fs';
import path from 'node:path';
import { curl3, GROUND, type Ground } from './marks.ts';
import { gcurl } from './g.ts';

type Draw = (g: Ground | 'ink', o?: { small?: boolean }) => string;
export const mirror: Draw = (g, o = {}) => `<g transform="translate(100,0) scale(-1,1)">${curl3(g, o)}</g>`;
export const drawn: Draw = (g, o = {}) => gcurl(g, { ...o, v: 'c' });
// `small: false`: one drawing at every size. The landed mark (the mirror) keeps H3's tapering, varying line and its
// depth everywhere, the 16px favicon included: the owner judged the heavier small drawing flat, heavy and uniform.
export const MARKS: Record<string, { dir: string; draw: Draw; flip: boolean; base: Draw; small: boolean }> = {
  mirror: { dir: 'g-mirror', draw: (g) => mirror(g), flip: true, base: (g) => curl3(g), small: false },
  g: { dir: 'g', draw: drawn, flip: false, base: drawn, small: true },
};
const OVERSHOOT = 0.6; // in the 100 box: enough that the round edges don't kiss the box, no more

/** The ink's box: absolute M/L points of the paths and the circles, from the colored drawing (same geometry as mono). */
export function inkBox(inner: string, flip = false) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (x: number, y: number) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const m of inner.matchAll(/ d="([^"]+)"/g)) for (const p of m[1].matchAll(/[ML](-?[\d.]+),(-?[\d.]+)/g)) add(+p[1], +p[2]);
  for (const m of inner.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"/g)) { add(+m[1] - +m[3], +m[2] - +m[3]); add(+m[1] + +m[3], +m[2] + +m[3]); }
  if (flip) [x0, x1] = [100 - x1, 100 - x0];
  return { x: x0 - OVERSHOOT, y: y0 - OVERSHOOT, w: x1 - x0 + 2 * OVERSHOOT, h: y1 - y0 + 2 * OVERSHOOT };
}
const f = (n: number) => +n.toFixed(2);
export const vb = (b: ReturnType<typeof inkBox>) => `${f(b.x)} ${f(b.y)} ${f(b.w)} ${f(b.h)}`;
/** A square box around the ink, centered, for the favicon and app icon. */
const square = (b: ReturnType<typeof inkBox>, pad = 0) => { const s = Math.max(b.w, b.h) + 2 * pad; return { x: b.x + b.w / 2 - s / 2, y: b.y + b.h / 2 - s / 2, w: s, h: s }; };

export function set(key: keyof typeof MARKS) {
  const M = MARKS[key];
  const big = inkBox(M.base('day'), M.flip), small = inkBox(M.base('day', { small: true }), M.flip);
  const file = (inner: string, b = big, w = 100) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(b)}" width="${f(w * b.w / b.h)}" height="${w}" role="img" aria-label="githost">${inner}</svg>`;
  const fs16 = square(small);
  const icon = (g: Ground) => { const s = square(big, Math.max(big.w, big.h) * 0.24); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(s)}" width="512" height="512" role="img" aria-label="githost"><rect x="${f(s.x)}" y="${f(s.y)}" width="${f(s.w)}" height="${f(s.h)}" fill="${GROUND[g].paper}"/>${M.draw(g)}</svg>`; };
  return {
    big, small,
    files: {
      'mark-day.svg': file(M.draw('day')), 'mark-night.svg': file(M.draw('night')), 'mark-mono.svg': file(M.draw('ink')),
      ...(M.small ? {
      'mark-small-day.svg': file(M.draw('day', { small: true }), small, 20), 'mark-small-night.svg': file(M.draw('night', { small: true }), small, 20), 'mark-small-mono.svg': file(M.draw('ink', { small: true }), small, 20) } : {}),
      'favicon-16.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(fs16)}" width="16" height="16"><style>.n{display:none}@media (prefers-color-scheme:dark){.d{display:none}.n{display:inline}}</style><g class="d">${M.draw('day', { small: true })}</g><g class="n">${M.draw('night', { small: true })}</g></svg>`,
      'app-icon-day.svg': icon('day'), 'app-icon-night.svg': icon('night'),
    } as Record<string, string>,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const HERE = path.dirname(new URL(import.meta.url).pathname);
  for (const key of Object.keys(MARKS)) {
    const out = path.join(HERE, '..', MARKS[key].dir); fs.mkdirSync(out, { recursive: true });
    const s = set(key);
    for (const [n, c] of Object.entries(s.files)) fs.writeFileSync(path.join(out, n), c);
    console.log(key, 'ink', vb(s.big), 'small', vb(s.small));
  }
}
