// T2: the long o drawn as one letter (longO2) in precise contemporary sans faces, with and without a waist,
// and the ꝏ in the same faces. Display size and real header sizes.
import { loadFont, longO2, ooLig, setWord } from './oo.ts';
import { fontCSS, render, svgEl } from './board.ts';

const F = (p: string, w: number) => loadFont(`@fontsource/${p}/files/${p}-latin-${w}-normal.woff`);
const faces: [string, any][] = [
  ['Host Grotesk 600', F('host-grotesk', 600)],
  ['Inter Tight 600', F('inter-tight', 600)],
  ['Instrument Sans 600', F('instrument-sans', 600)],
  ['Funnel Display 600', F('funnel-display', 600)],
  ['Onest 600', F('onest', 600)],
  ['Manrope 600', F('manrope', 600)],
];
const SIZE = 100;
const variants: [string, any][] = [
  ['no waist', { waistOut: 0, waistIn: 0 }],
  ['soft waist', { waistOut: 0.03, waistIn: 0.1 }],
  ['marked waist', { waistOut: 0.07, waistIn: 0.2, sigma: 0.22 }],
];
const word = (font: any, oo: any, h: number, fill: string) => {
  const w = setWord(font, oo ? 'Longr#m' : 'Longroom', SIZE, oo);
  const top = -w.asc * 0.92, hh = w.asc * 0.92 + w.desc * 0.85;
  return svgEl([-2, top, w.w + 4, hh], `<path d="${w.d}" fill="${fill}"/>`, `height:${h}px;width:auto`);
};
function row(name: string, font: any) {
  const cells = variants.map(([vn, v]) => {
    const oo = longO2(font, SIZE, v);
    return `<div class="c"><div class="vn">${vn}</div>${word(font, oo, 62, '#16140f')}
      <div class="sm"><div class="hdr">${word(font, oo, 14, '#16140f')}</div><div class="hdr dk">${word(font, oo, 14, '#f1ede6')}</div><div class="hdr">${word(font, oo, 19, '#16140f')}</div></div></div>`;
  }).join('');
  const lig = ooLig(font, SIZE);
  return `<div class="r"><div class="n">${name}<div class="hdr">${word(font, null, 14, '#16140f')}</div></div>${cells}
    <div class="c"><div class="vn">ꝏ, shared wall</div>${word(font, lig, 62, '#16140f')}<div class="sm"><div class="hdr">${word(font, lig, 14, '#16140f')}</div><div class="hdr dk">${word(font, lig, 14, '#f1ede6')}</div></div></div></div>`;
}
const html = `<!doctype html><meta charset="utf-8"><style>${fontCSS()}
*{margin:0;box-sizing:border-box}body{background:#ebe7df;font-family:'Red Hat Text';padding:48px;width:2600px;color:#2a2622}
h1{font-family:'Host Grotesk';font-weight:600;font-size:40px;margin-bottom:8px}p.s{font-size:18px;color:#4a443d;max-width:1700px;line-height:1.5;margin-bottom:24px}
.r{display:grid;grid-template-columns:220px repeat(4,1fr);gap:18px;align-items:start;background:#fbfaf7;padding:18px;margin-bottom:10px;border-radius:4px}
.n{font-size:17px;font-weight:600;display:flex;flex-direction:column;gap:10px}
.c{display:flex;flex-direction:column;gap:10px}.vn{font-size:13px;color:#7a7167}
.sm{display:flex;gap:8px}.hdr{background:#e7e3dc;height:56px;padding:0 12px;display:flex;align-items:center;border-radius:3px;width:max-content}.hdr.dk{background:#0b0a09}
</style><h1>T2 · the long o, drawn as one letter</h1>
<p class="s">The long o is fitted to each face’s o (height, overshoot, side and top strokes) and is as long as “oo”, so the word keeps its length and shape. Waist: how much of the old wall is remembered. Header samples at 14px and 19px word height in the 56px product header. Left: the plain face at 14px for comparison.</p>
${faces.map(([n, f]) => row(n, f)).join('')}`;
render('T2-long-o', html, 2600, 3000, 1);
