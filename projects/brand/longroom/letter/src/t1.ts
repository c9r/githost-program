// T1: type tests. The long o (A) and the ꝏ (G) built from candidate faces' own o, at display and at 14px.
import { loadFont, longO, ooLig, setWord } from './oo.ts';
import { fontCSS, render, svgEl } from './board.ts';

const F = (p: string) => loadFont(`@fontsource/${p}.woff`);
const sans = [
  ['Host Grotesk 600', F('host-grotesk/files/host-grotesk-latin-600-normal')],
  ['Host Grotesk 500', F('host-grotesk/files/host-grotesk-latin-500-normal')],
  ['Hanken Grotesk 600', F('hanken-grotesk/files/hanken-grotesk-latin-600-normal')],
  ['Schibsted Grotesk 600', F('schibsted-grotesk/files/schibsted-grotesk-latin-600-normal')],
  ['Bricolage Grotesque 600', F('bricolage-grotesque/files/bricolage-grotesque-latin-600-normal')],
] as const;
const serif = [
  ['Newsreader 500', F('newsreader/files/newsreader-latin-500-normal')],
  ['Source Serif 4 600', F('source-serif-4/files/source-serif-4-latin-600-normal')],
  ['Literata 500', F('literata/files/literata-latin-500-normal')],
  ['Fraunces 500', F('fraunces/files/fraunces-latin-500-normal')],
  ['Young Serif 400', F('young-serif/files/young-serif-latin-400-normal')],
  ['Gloock 400', F('gloock/files/gloock-latin-400-normal')],
  ['Instrument Serif 400', F('instrument-serif/files/instrument-serif-latin-400-normal')],
  ['Bricolage Grotesque 600', F('bricolage-grotesque/files/bricolage-grotesque-latin-600-normal')],
] as const;

const SIZE = 100;
const wordSvg = (font: any, oo: any, h: number, fill = '#1b1916', text = 'Longr#m') => {
  const w = setWord(font, oo ? text : 'Longroom', SIZE, oo);
  const top = -w.asc * 0.95, hh = w.asc * 0.95 + w.desc * 0.9;
  return svgEl([-2, top, w.w + 4, hh], `<path d="${w.d}" fill="${fill}"/>`, `height:${h}px;width:auto`);
};
function row(name: string, font: any, oo: any, label: string) {
  return `<div class="r"><div class="n">${name}<small>${label}</small></div>
  <div class="big">${wordSvg(font, oo, 110)}</div>
  <div class="sm"><div class="hdr">${wordSvg(font, oo, 19)}</div><div class="hdr">${wordSvg(font, null, 19)}</div><div class="hdr dk">${wordSvg(font, oo, 19, '#ece8e1')}</div></div>
  <div class="glyph">${(() => { const g = oo; return svgEl([-4, -SIZE * 0.62, g.adv + 8, SIZE * 0.66], `<path d="${g.d}" fill="#9b6a3c"/>`, 'height:64px;width:auto'); })()}
  ${svgEl([-4, -SIZE * 0.62, oo.adv + 8, SIZE * 0.66], `<path d="${oo.d}" fill="#1b1916"/>`, 'height:12px;width:auto')}</div></div>`;
}
const rowsA = sans.flatMap(([n, f]) => [
  row(n, f, longO(f, SIZE), 'long o, spread = width − 0.6 side'),
  row(n, f, longO(f, SIZE, { spread: oSpread(f, 0.25) }), 'long o, tighter (−0.25 side)'),
]);
function oSpread(f: any, k: number) { const g = f.charToGlyph('o'); const bb = g.getBoundingBox(); return ((bb.x2 - bb.x1) * SIZE) / f.unitsPerEm * (1 - k); }
const rowsG = serif.map(([n, f]) => row(n, f, ooLig(f, SIZE), 'ꝏ, one shared wall'));

const html = `<!doctype html><meta charset="utf-8"><style>${fontCSS()}
*{margin:0;box-sizing:border-box}body{background:#ebe7df;font-family:'Red Hat Text';padding:48px;width:2200px;color:#2a2622}
h1{font-family:'Host Grotesk';font-weight:600;font-size:40px;margin-bottom:8px}h2{font-family:'Host Grotesk';font-weight:600;font-size:28px;margin:36px 0 12px}
p.s{font-size:18px;color:#4a443d;max-width:1500px;line-height:1.5}
.r{display:grid;grid-template-columns:260px 900px 560px 1fr;gap:24px;align-items:center;background:#fbfaf7;padding:14px 20px;margin-bottom:8px;border-radius:4px}
.n{font-size:17px;font-weight:600}.n small{display:block;font-weight:400;color:#7a7167;font-size:14px}
.sm{display:flex;gap:10px}.hdr{background:#e7e3dc;height:56px;padding:0 14px;display:flex;align-items:center;border-radius:3px}.hdr.dk{background:#0b0a09}
.glyph{display:flex;gap:24px;align-items:center}
</style><h1>T1 · the oo, in candidate faces</h1>
<p class="s">Each oo is built from the face’s own o: the long o takes down the wall between two o’s (outer contours joined, counters joined, the waist closed); the ꝏ keeps one wall, shared. Header samples are real size, 19px word height in the 56px product header: long o, the plain face for comparison, then on night.</p>
<h2>A · the long o</h2>${rowsA.join('')}<h2>G · the ꝏ</h2>${rowsG.join('')}`;
render('T1-faces', html, 2200, 4000, 1);
