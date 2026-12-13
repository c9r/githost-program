// T5: the long o as two o's run into one (union of the face's own o's, counters merged), against the fitted frame.
import { loadFont, longO, ooFamily, oParts, setWord } from './oo.ts';
import { fontCSS, render, svgEl } from './board.ts';
import { A } from './t4.ts';
const F = (p: string, w: number) => loadFont(`@fontsource/${p}/files/${p}-latin-${w}-normal.woff`);
const SIZE = 100;
const faces: [string, any][] = [['Instrument Sans 500', F('instrument-sans', 500)], ['Host Grotesk 500', F('host-grotesk', 500)]];
const word = (font: any, oo: any, h: number, fill: string) => {
  const w = setWord(font, oo ? 'Longr#m' : 'Longroom', SIZE, oo, -1.2);
  const top = -w.asc * 0.92, hh = w.asc * 0.92 + w.desc * 0.85;
  return svgEl([-2, top, w.w + 4, hh], `<path d="${w.d}" fill="${fill}"/>`, `height:${h}px;width:auto`);
};
const rows = faces.map(([n, f]) => {
  const p = oParts(f, SIZE); const cw = p.w - 2 * p.side;
  const vs: [string, any][] = [
    ['fitted frame (T4)', ooFamily(f, SIZE, A)],
    ['run together 0.92', longO(f, SIZE, { spread: cw * 0.92, close: 5, open: 1.6 })],
    ['run together 0.82', longO(f, SIZE, { spread: cw * 0.82, close: 5, open: 1.6 })],
    ['run together 0.72', longO(f, SIZE, { spread: cw * 0.72, close: 4, open: 1.6 })],
    ['plain oo', null],
  ];
  return `<div class="r"><div class="n">${n}</div>${vs.map(([vn, oo]) => `<div class="c"><div class="vn">${vn}</div>${word(f, oo, 64, '#121113')}<div class="sm"><div class="hdr">${word(f, oo, 14, '#121113')}</div><div class="hdr dk">${word(f, oo, 14, '#f3efe8')}</div></div></div>`).join('')}</div>`;
}).join('');
const html = `<!doctype html><meta charset="utf-8"><style>${fontCSS()}
*{margin:0;box-sizing:border-box}body{background:#ebe7df;font-family:'Red Hat Text';padding:40px;width:2300px}
.r{display:grid;grid-template-columns:160px repeat(5,1fr);gap:18px;align-items:start;background:#fbfaf7;padding:14px 18px;margin-bottom:8px}
.n{font-size:16px;font-weight:600}.c{display:flex;flex-direction:column;gap:10px}.vn{font-size:13px;color:#7a7167}.sm{display:flex;gap:6px}.hdr{background:#e7e3dc;height:56px;padding:0 12px;display:flex;align-items:center;width:max-content}.hdr.dk{background:#0b0a09}
</style>${rows}`;
render('T5-run-together', html, 2300, 700, 2);
