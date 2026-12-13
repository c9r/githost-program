// Round 3 study: the mark, hook form, hard vs soft cups, on its deep tile.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';
import { squircle } from './lito.ts';
const out = process.argv[2];
const hook: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const hook2: Pt[] = [[38, 12], [33, 30], [38, 50], [55, 66], [74, 63], [80, 46], [70, 36], [59, 41], [58, 50]];
const mk = (ctrl: Pt[], soft: boolean, size: number, tile: boolean, tent = 0, seed = 4) => {
  const g = size >= 200 ? 2.4 : size >= 64 ? 1.8 : 1.3;
  const t = tile ? `<path d="${squircle(50, 50, 50, 50, 4.6)}" fill="#071019"/>` : '';
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><defs>${glowFilter(g)}</defs>${t}${colony({ seed, ctrl, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: tent, tentLen: 0.35, soft, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7 })}</svg>`;
};
const row = (n: string, c: Pt[], soft: boolean, seed: number) => `<div class="r"><b>${n}</b><div class="d">${mk(c, soft, 420, false, 1, seed)}</div>${mk(c, soft, 300, true, 0, seed)}<div class="sm">${[128, 64, 32, 16].map((s) => mk(c, soft, s, true, 0, seed)).join('')}</div><div class="sm l">${[64, 32, 16].map((s) => mk(c, soft, s, true, 0, seed)).join('')}</div></div>`;
await render(page(row('hard', hook, false, 4) + row('soft', hook, true, 4) + row('soft 2', hook2, true, 7), `body{padding:14px}.r{display:flex;gap:14px;align-items:center;margin-bottom:14px}.r b{width:60px}.d{background:#03050a}.sm{display:flex;gap:14px;align-items:center;background:#03050a;padding:14px;height:420px}.sm.l{background:#f7f6f2}`), out, 1800, 1340, 1);
