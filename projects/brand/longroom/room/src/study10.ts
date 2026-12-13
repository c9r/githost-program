// Round 3 study: the coiled colony as a mark.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, DAY, type Pt } from './colony.ts';
const out = process.argv[2];
function spiral(cx: number, cy: number, R: number, r0: number, turns: number, start: number, n = 14): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = start + t * turns * Math.PI * 2, r = R + (r0 - R) * Math.pow(t, 0.85); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
const variants: [string, Pt[], any][] = [
  ['coil 1.3', spiral(50, 52, 36, 8, 1.3, -Math.PI * 0.62), { bells: 5, groups: 10, scale: 1.15, headEnd: 0.22 }],
  ['coil 1.7', spiral(50, 52, 38, 6, 1.7, -Math.PI * 0.62), { bells: 5, groups: 13, scale: 1.05, headEnd: 0.17 }],
  ['hook', [[30, 8], [26, 28], [32, 50], [52, 66], [72, 62], [78, 46], [66, 38], [56, 46]], { bells: 5, groups: 9, scale: 1.2, headEnd: 0.24 }],
  ['S', [[34, 6], [30, 24], [40, 42], [62, 50], [70, 66], [58, 84], [40, 90]], { bells: 5, groups: 9, scale: 1.2, headEnd: 0.24 }],
];
const svg = (ctrl: Pt[], o: any, pal: any, glow: boolean, size: number, tent = 0) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="background:${pal.bg}"><defs>${glowFilter(size > 100 ? 2.6 : 1.6)}</defs>${colony({ seed: 4, ctrl, ...o, pal, glow, tentacles: tent })}</svg>`;
const html = page(variants.map(([n, c, o]) => `<div class="r"><b>${n}</b>${svg(c, o, NIGHT, true, 380, 1)}${svg(c, o, NIGHT, true, 380, 0)}${svg(c, o, DAY, false, 380, 0)}<div class="sm">${[96, 48, 32, 16].map((s) => svg(c, o, NIGHT, true, s)).join('')}</div></div>`).join(''),
  `body{padding:14px}.r{display:flex;gap:12px;align-items:center;margin-bottom:12px}.r b{width:70px}.sm{display:flex;gap:10px;align-items:center;background:#03050a;padding:10px;height:380px}`);
await render(html, out, 1800, 1640, 1);
