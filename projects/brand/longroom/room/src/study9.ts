// Round 3 study: the colony, night and day, a few spines.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, DAY, type Pt } from './colony.ts';
const out = process.argv[2];
const spines: Pt[][] = [
  [[120, 80], [150, 220], [240, 330], [420, 360], [560, 300], [700, 330], [860, 420]],
  [[100, 120], [180, 200], [330, 230], [480, 190], [640, 230], [780, 330], [900, 360]],
  [[460, 40], [440, 160], [470, 280], [430, 400], [470, 520], [440, 620]],
];
const cell = (ctrl: Pt[], pal: typeof NIGHT, glow: boolean, seed: number) => `<svg viewBox="0 0 960 680" width="880" height="623" style="background:${pal.bg}"><defs>${glowFilter(9)}</defs>${colony({ seed, ctrl, bells: 8, groups: 18, scale: 3.6, glow, pal })}</svg>`;
const html = page(`<div class="g">${cell(spines[0], NIGHT, true, 3)}${cell(spines[0], DAY, false, 3)}${cell(spines[1], NIGHT, true, 5)}${cell(spines[2], NIGHT, true, 9)}</div>`, `body{padding:14px}.g{display:grid;grid-template-columns:1fr 1fr;gap:12px}`);
await render(html, out, 1800, 1300, 1);
