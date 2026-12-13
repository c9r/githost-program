// The figure forming, lr-quill. A loop for the front page: rays arrive one by one,
// each its own line; where enough of them cross, the curve comes up out of the
// dark. Then the cup breathes, and the light lets go.
// usage: node form.ts <outdir> <size> <from> <to> [palette]
import fs from 'node:fs';
import path from 'node:path';
import { mark, palettes, defaults, type Cup } from './cup.ts';
import { ppm } from './caustic.ts';

export const N = 120; // frames: 56 arriving, 48 breathing, 16 letting go
const ease = (t: number) => t * t * (3 - 2 * t);

const [dir, size = '480', from = '0', to = String(N), palette = 'free'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const S = +size;
for (let f = +from; f < +to; f++) {
  let arrived: number, breath = 0, fade = 1;
  if (f < 56) arrived = Math.pow(ease(f / 55), 2.2);
  else if (f < 104) { arrived = 1; breath = Math.sin(((f - 56) / 48) * Math.PI * 2); }
  else { arrived = 1; fade = 1 - ease((f - 104) / 15); }
  const p: Cup = { ...defaults, gain: 0.3 * fade, reach: 0.5, spread: 0.25, sheen: 0.03, rim: 0, seed: 8,
    wobble: 0.06 + 0.025 * breath, sun: defaults.sun + 0.03 * breath };
  const hair = { n: Math.round(200 * arrived), k: 0.16 * fade, enter: 0.3, cx: S / 2, cy: S / 2, H: S, only: Math.max(0.0005, arrived) };
  ppm(path.join(dir, `f${String(f).padStart(3, '0')}.ppm`), S, S, mark(S, p, palettes[palette], S * 0.36, 2.2, hair));
}
