// Bismuth study 2: solid core, quieter film, framing.
import { page } from './lib.ts';
import { bisCanvas } from './bis-study1.ts';
import fs from 'node:fs';
const one = { crystals: [{ p: [0, 0, 0], s: 1, rot: [0.62, 0.78, 0.1], age: 0.1 }], cam: [0, 1.6, 5.6], fov: 1.9, steps: 8, depth: .5 };
const V: [string, object][] = [
  ['night, film 80–190', { ...one, bg: ['#15161d', '#07080b'], film: [80, 190], metal: .85 }],
  ['paper, film 80–190', { ...one, bg: ['#f3eee4', '#e4ddcf'], film: [80, 190], metal: .85 }],
  ['night, film 140–330 (full cycle)', { ...one, bg: ['#15161d', '#07080b'], film: [140, 330], metal: .8 }],
  ['night, deep, 11 steps', { ...one, bg: ['#15161d', '#07080b'], film: [90, 230], steps: 11, depth: .62, metal: .85 }],
];
const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
.c{position:relative;height:560px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
fs.writeFileSync(process.argv[2], page(css, V.map(([n, o], k) => `<div class="c">${bisCanvas('b' + k, o)}<span>${n}</span></div>`).join('')));
