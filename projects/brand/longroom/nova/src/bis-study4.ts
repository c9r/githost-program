// Bismuth study 4: a wild cluster, metal lit by soft boxes.
import { page } from './lib.ts';
import { bisCanvas } from './bis-study1.ts';
import fs from 'node:fs';
function cluster(seed: number, n: number) {
  let h = seed; const r = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
  return Array.from({ length: n }, (_, i) => {
    const s = i === 0 ? 1 : .35 + r() * .5;
    const a = r() * 6.28, d = i === 0 ? 0 : .8 + r() * .7;
    return { p: [Math.cos(a) * d, (r() - .6) * .9, Math.sin(a) * d * .7], s, e: [1 + r() * .5, .7 + r() * .4, .8 + r() * .4], rot: [r() * 1.2, r() * 6.28, r() * .8], age: r(), seed: i + seed };
  });
}
const base = { cam: [0, 2.0, 6.8], fov: 1.9, steps: 9, depth: .6, film: [80, 210], metal: .85 };
const V: [string, object][] = [
  ['cluster 5, night', { ...base, crystals: cluster(5, 5), bg: ['#1b1c24', '#07080b'] }],
  ['cluster 5, paper', { ...base, crystals: cluster(5, 5), bg: ['#f3eee4', '#ddd5c6'] }],
  ['cluster 8, night', { ...base, crystals: cluster(21, 8), bg: ['#1b1c24', '#07080b'], cam: [0, 2.6, 7.6] }],
  ['single, night, film 60-140 (gold, rose, blue)', { ...base, crystals: [{ p: [0, 0, 0], s: 1.1, rot: [0.62, 0.78, 0.1], age: 0.1, seed: 3 }], bg: ['#1b1c24', '#07080b'], film: [60, 140] }],
];
const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
.c{position:relative;height:560px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
fs.writeFileSync(process.argv[2], page(css, V.map(([n, o], k) => `<div class="c">${bisCanvas('b' + k, o)}<span>${n}</span></div>`).join('')));
