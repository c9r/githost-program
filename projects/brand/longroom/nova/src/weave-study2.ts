// Weave study 2: draped cloth at hero scale.
import { page } from './lib.ts';
import { loomCanvas } from './weave-study1.ts';
import fs from 'node:fs';
const V: [string, Record<string, unknown>, string, string][] = [
  ['night silk, one vermilion warp', { warps: [...Array(37).fill('#1a2342'), '#ff5b2e'], wefts: ['#b9b4c6'], S: 8, pitch: 6, view: [0, 0], ground: '#000', fold: [5, 140, 0.35] }, 'curve(800,3,2,30)', 'curve(800,5,2,40)'],
  ['bone and ink', { warps: ['#ece6d9'], wefts: ['#16171d'], S: 10, pitch: 6, view: [0, 0], ground: '#000', fold: [6, 160, 0.6] }, 'curve(800,7,4,30)', 'curve(800,9,3,40)'],
  ['vermilion and night, fell', { warps: ['#ff5b2e'], wefts: ['#121322'], S: 8, pitch: 7, view: [0, -30], fell: 40, ground: '#0c0d12', fold: [4, 150, 0.4] }, 'curve(800,11,3,24)', 'curve(800,13,2,31)'],
];
const css = `body{background:#222;padding:10px;display:grid;gap:10px}.c{height:900px;width:1600px;position:relative}.c canvas{width:100%;height:100%}`;
fs.writeFileSync(process.argv[2], page(css, V.map(([n, o, T, U], k) => `<div class="c">${loomCanvas('w' + k, o, T, U)}</div>`).join('')));
