// Bismuth study 3: uneven terraces, long crystals, better fill.
import { page } from './lib.ts';
import { bisCanvas } from './bis-study1.ts';
import fs from 'node:fs';
const base = { cam: [0, 1.7, 6.2], fov: 1.9, steps: 9, depth: .55, film: [80, 200], metal: .85 };
const V: [string, object][] = [
  ['cube, uneven, night', { ...base, crystals: [{ p: [0, 0, 0], s: 1, rot: [0.62, 0.78, 0.1], age: 0.1, seed: 3 }], bg: ['#15161d', '#07080b'] }],
  ['long, uneven, paper', { ...base, crystals: [{ p: [0, 0, 0], s: 1, e: [1.7, .75, .9], rot: [0.35, 0.5, 0.12], age: 0.15, seed: 5 }], bg: ['#f3eee4', '#e4ddcf'] }],
  ['long, night', { ...base, crystals: [{ p: [0, 0, 0], s: 1, e: [1.7, .75, .9], rot: [0.35, 0.5, 0.12], age: 0.15, seed: 5 }], bg: ['#15161d', '#07080b'] }],
  ['intergrown cluster, paper', { ...base, cam: [0.3, 2.0, 7.2], crystals: [
    { p: [0, 0, 0], s: 1, e: [1.4, .8, .9], rot: [0.4, 0.55, 0.1], age: 0.1, seed: 7 },
    { p: [1.3, .2, -.8], s: .7, e: [1, 1, 1.2], rot: [0.1, 1.2, 0.5], age: 0.42, seed: 9 },
    { p: [-1.2, -.3, .6], s: .55, rot: [0.9, 0.2, -0.4], age: 0.68, seed: 11 },
  ], bg: ['#f3eee4', '#e4ddcf'] }],
];
const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
.c{position:relative;height:560px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
fs.writeFileSync(process.argv[2], page(css, V.map(([n, o], k) => `<div class="c">${bisCanvas('b' + k, o)}<span>${n}</span></div>`).join('')));
