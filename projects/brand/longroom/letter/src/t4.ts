// T4: pick the face and weight for the oo family. A (one room, waist) and G (two rooms, one wall), large and at 14px (2x render).
import { loadFont, ooFamily, setWord } from './oo.ts';
import { fontCSS, render, svgEl } from './board.ts';

const F = (p: string, w: number) => loadFont(`@fontsource/${p}/files/${p}-latin-${w}-normal.woff`);
const faces: [string, any][] = [
  ['Instrument Sans 500', F('instrument-sans', 500)], ['Instrument Sans 600', F('instrument-sans', 600)],
  ['Host Grotesk 500', F('host-grotesk', 500)], ['Funnel Display 500', F('funnel-display', 500)],
  ['Inter Tight 500', F('inter-tight', 500)], ['Onest 500', F('onest', 500)],
];
const SIZE = 100;
export const A = { widthK: 1.78, waistOut: 0.05, waistIn: 0.36, sigma: 0.2, n: 2.15 };
export const Gp = { widthK: 1.8, waistOut: 0.06, waistIn: 0.12, sigma: 0.2, n: 2.15, wall: 1 };
const word = (font: any, oo: any, h: number, fill: string, track = -1.2) => {
  const w = setWord(font, 'Longr#m', SIZE, oo, track);
  const top = -w.asc * 0.92, hh = w.asc * 0.92 + w.desc * 0.85;
  return svgEl([-2, top, w.w + 4, hh], `<path d="${w.d}" fill="${fill}"/>`, `height:${h}px;width:auto`);
};
const rows = faces.map(([n, f]) => {
  const a = ooFamily(f, SIZE, A), g = ooFamily(f, SIZE, Gp);
  return `<div class="r"><div class="n">${n}</div><div>${word(f, a, 120, '#121113')}</div><div>${word(f, g, 120, '#121113')}</div>
  <div class="sm"><div class="hdr">${word(f, a, 14, '#121113')}</div><div class="hdr">${word(f, g, 14, '#121113')}</div><div class="hdr dk">${word(f, a, 14, '#f3efe8')}</div><div class="hdr dk">${word(f, g, 14, '#f3efe8')}</div></div></div>`;
}).join('');
const html = `<!doctype html><meta charset="utf-8"><style>${fontCSS()}
*{margin:0;box-sizing:border-box}body{background:#ebe7df;font-family:'Red Hat Text';padding:40px;width:2300px}
.r{display:grid;grid-template-columns:200px 760px 760px 1fr;gap:20px;align-items:center;background:#fbfaf7;padding:14px 18px;margin-bottom:8px}
.n{font-size:17px;font-weight:600}.sm{display:grid;grid-template-columns:auto auto;gap:6px}.hdr{background:#e7e3dc;height:56px;padding:0 12px;display:flex;align-items:center;width:max-content}.hdr.dk{background:#0b0a09}
</style>${rows}`;
if (import.meta.url.endsWith(process.argv[1])) render('T4-face', html, 2300, 1300, 2);
