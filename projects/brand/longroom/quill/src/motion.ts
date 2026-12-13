// The cup, barely touched, lr-quill. Frames for a loop: the sun holds still and
// the wall's lean breathes a little, so the whole curve swims and settles.
// usage: node motion.ts <outdir> <size> <frames> [palette]
import fs from 'node:fs';
import path from 'node:path';
import { mark, palettes, defaults, type Cup } from './cup.ts';
import { ppm } from './caustic.ts';

const [dir, size = '600', frames = '36', palette = 'inkNight', from = '0', to = ''] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const N = +frames, S = +size;
for (let f = +from; f < (to ? +to : N); f++) {
  const a = (f / N) * Math.PI * 2;
  const p: Cup = { ...defaults, gain: 0.3, reach: 0.5, spread: 0.25, sheen: 0.03, rim: 0, seed: 8,
    wobble: 0.06 + 0.03 * Math.sin(a), sun: defaults.sun + 0.05 * Math.sin(a * 2 + 1) };
  ppm(path.join(dir, `f${String(f).padStart(3, '0')}.ppm`), S, S, mark(S, p, palettes[palette]));
}
