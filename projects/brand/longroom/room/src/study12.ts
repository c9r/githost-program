// Round 3 study: glass bells, old vs new, on the mark and the long colony.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';
const out = process.argv[2];
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const M = { bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 1, tentLen: 0.35, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7 };
const v = (extra: any) => `<svg viewBox="0 0 100 100" width="560" height="560" style="background:#03050a"><defs>${glowFilter(2.6)}</defs>${colony({ ...M, seed: 4, ctrl: HOOK, ...extra })}</svg>`;
const html = page(`<div style="display:flex;gap:10px;padding:10px">${v({})}${v({ glass: true, spread: 0.42 })}${v({ glass: true, spread: 0.55, bells: 5, bellScale: 1.15 })}</div>`, '');
await render(html, out, 1720, 580, 1);
