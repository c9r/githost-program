// Study: air above the colony on its tile. Measure the drawing's box, then fit it with a margin.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';
import { squircle } from './lito.ts';
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const MARK = { seed: 4, ctrl: HOOK, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7, glass: true, spread: 0.42, t: 0.35 };
const fits = [['as is', ''], ['0.84, down 6', 'translate(50,50) scale(.84) translate(-47,-41)'], ['0.80, down 8', 'translate(50,51) scale(.8) translate(-46,-41)'], ['0.76, down 9', 'translate(50,51) scale(.76) translate(-46,-41)']];
let n = 0;
const tile = (tf: string, s: number) => { const id = 'q' + n++; return `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><defs>${glowFilter(s > 60 ? 2 : 1.3).replace('lr-glow', id)}</defs><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="#071019"/><g transform="${tf}">${colony(MARK as any).replace(/lr-glow/g, id)}</g></svg>`; };
const html = `<div id="m" style="position:absolute;left:-999px"><svg viewBox="0 0 100 100" width="100" height="100"><g id="g">${colony({ ...MARK, glow: false } as any)}</g></svg></div>` +
  fits.map(([l, tf]) => `<div style="display:inline-block;margin:14px;text-align:center;font:13px sans-serif">${tile(tf, 220)}<br>${tile(tf, 64)} ${tile(tf, 40)}<br>${l}</div>`).join('');
await render(page(html, 'body{background:#f7f6f2;padding:10px}'), process.argv[2], 1060, 380, 2);
