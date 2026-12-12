// Builds every final outline once: marks, wordmarks, second-name wordmarks. Writes assets.json and SVG sources.
import fs from 'node:fs';
import { buoyant, joined, airy, throughline, setWord, svgd } from './glyphs.mjs';
import { fill, union, rect, bounds, xf, T } from './ck.mjs';
const out = process.argv[2] || 'svg';
fs.mkdirSync(out, { recursive: true });
const box = (p, pad = 0) => { const b = bounds(p); return [b[0] - pad, b[1] - pad, b[2] - b[0] + 2 * pad, b[3] - b[1] + 2 * pad].map((v) => +v.toFixed(2)); };
const item = (p) => ({ d: svgd(p), vb: box(p) });
const word = (G, t, tr) => { const w = setWord(G, t, tr); return { d: w.d, vb: box(w.p) }; };

const A = airy(), B = buoyant(), C = joined();
const gh = throughline().p;
const cG = union(C.g.p, fill(rect(0, -100, 72, 26)));
const assets = {
  A: { mark: item(gh), word: word(A, 'githost', 2), alt: word(A, 'longroom', 2) },
  B: { mark: item(B.g.p), word: word(B, 'githost', 0), alt: word(B, 'longroom', 0), altMark: item(B.o.p) },
  C: { mark: item(cG), word: word(C, 'githost', -2), alt: word(C, 'longroom', -2) },
};
// C's icon join bar: from the tile edge to the g's stem, on the x-height (drawn separately so it can carry the accent)
assets.C.bar = { y: -100, h: 26, stemX: 72 };
fs.writeFileSync('assets.json', JSON.stringify(assets));
const names = { A: 'through-line', B: 'buoyant', C: 'joined' };
for (const [k, a] of Object.entries(assets)) for (const part of ['mark', 'word', 'alt', 'altMark']) if (a[part]) {
  const v = a[part].vb;
  fs.writeFileSync(`${out}/${k}-${names[k]}-${part === 'alt' ? 'longroom' : part === 'altMark' ? 'longroom-mark' : part === 'word' ? 'wordmark' : 'monogram'}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(' ')}"><path fill="#1c1a17" fill-rule="evenodd" d="${a[part].d}"/></svg>\n`);
}
console.log(Object.keys(assets).map((k) => k + ':' + JSON.stringify(assets[k].word.vb)).join(' '));
