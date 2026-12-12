// T3: can a long o read "oo" at 14px? The oo family on one frame: waist depth, and a wall that is whole, opened or gone.
import { loadFont, ooFamily, setWord } from './oo.ts';
import { fontCSS, render, svgEl } from './board.ts';

const F = (p: string, w: number) => loadFont(`@fontsource/${p}/files/${p}-latin-${w}-normal.woff`);
const faces: [string, any][] = [
  ['Instrument Sans 600', F('instrument-sans', 600)],
  ['Funnel Display 600', F('funnel-display', 600)],
  ['Host Grotesk 600', F('host-grotesk', 600)],
];
const SIZE = 100;
const variants: [string, any][] = [
  ['deep waist, no wall', { waistOut: 0.06, waistIn: 0.42, sigma: 0.2 }],
  ['deeper waist (neck)', { waistOut: 0.08, waistIn: 0.62, sigma: 0.17 }],
  ['wall opened (centre)', { waistOut: 0.03, waistIn: 0.08, wall: 0.9, gap: 0.42 }],
  ['wall from below (a door)', { waistOut: 0.03, waistIn: 0.08, wall: 0.9, gap: 0.5, gapAt: -0.5 }],
  ['hairline wall', { waistOut: 0.03, waistIn: 0.08, wall: 0.38 }],
  ['ꝏ: whole wall', { waistOut: 0.045, waistIn: 0.14, wall: 1 }],
];
const word = (font: any, oo: any, h: number, fill: string) => {
  const w = setWord(font, 'Longr#m', SIZE, oo);
  const top = -w.asc * 0.92, hh = w.asc * 0.92 + w.desc * 0.85;
  return svgEl([-2, top, w.w + 4, hh], `<path d="${w.d}" fill="${fill}"/>`, `height:${h}px;width:auto`);
};
const glyph = (oo: any, h: number, fill: string) => svgEl([-2, -oo.meta.h - 2, oo.adv + 4, oo.meta.h + 6], `<path d="${oo.d}" fill="${fill}"/>`, `height:${h}px;width:auto`);
function row(name: string, font: any) {
  const cells = variants.map(([vn, v]) => {
    const oo = ooFamily(font, SIZE, v);
    return `<div class="c"><div class="vn">${vn}</div><div class="g">${glyph(oo, 70, '#16140f')}${glyph(oo, 16, '#16140f')}</div>${word(font, oo, 40, '#16140f')}
      <div class="sm"><div class="hdr">${word(font, oo, 14, '#16140f')}</div><div class="hdr dk">${word(font, oo, 14, '#f1ede6')}</div></div></div>`;
  }).join('');
  return `<div class="r"><div class="n">${name}</div>${cells}</div>`;
}
const html = `<!doctype html><meta charset="utf-8"><style>${fontCSS()}
*{margin:0;box-sizing:border-box}body{background:#ebe7df;font-family:'Red Hat Text';padding:48px;width:2700px;color:#2a2622}
h1{font-family:'Host Grotesk';font-weight:600;font-size:40px;margin-bottom:8px}p.s{font-size:18px;color:#4a443d;max-width:1700px;line-height:1.5;margin-bottom:24px}
.r{display:grid;grid-template-columns:170px repeat(6,1fr);gap:18px;align-items:start;background:#fbfaf7;padding:18px;margin-bottom:10px;border-radius:4px}
.n{font-size:17px;font-weight:600}.c{display:flex;flex-direction:column;gap:12px}.vn{font-size:13px;color:#7a7167}.g{display:flex;gap:16px;align-items:end}
.sm{display:flex;gap:8px}.hdr{background:#e7e3dc;height:56px;padding:0 12px;display:flex;align-items:center;border-radius:3px;width:max-content}.hdr.dk{background:#0b0a09}
</style><h1>T3 · does the long o read as “oo” at 14px?</h1>
<p class="s">One frame, as long as “oo”. Left to right, from one room to two: a waist, a neck, a wall opened in the middle, a wall with a door, a hairline wall, a whole shared wall (the ꝏ).</p>
${faces.map(([n, f]) => row(n, f)).join('')}`;
render('T3-reads', html, 2700, 1600, 1);
