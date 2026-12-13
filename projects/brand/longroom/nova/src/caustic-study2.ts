// Caustic study 2: the sunlit pool's cell network, with dispersion.
import { page } from './lib.ts';
import { causticCanvas } from './caustic-study1.ts';
import fs from 'node:fs';
const pool = { floor: '#a9dadd', shade: '#3f93a5', light: '#ffffff', density: 4, gain: 1.6, disp: 1.2 };
const V: [string, Record<string, unknown>, string][] = [
  ['depth 30', { ...pool, depth: 30 }, 'sea(3,28,170,0.55,0,3.14)'],
  ['depth 50', { ...pool, depth: 50 }, 'sea(3,28,170,0.55,0,3.14)'],
  ['depth 75', { ...pool, depth: 75 }, 'sea(3,28,170,0.55,0,3.14)'],
  ['depth 50, larger cells', { ...pool, depth: 90 }, 'sea(5,28,300,0.55,0,3.14)'],
  ['night pool, depth 50', { ...pool, floor: '#123341', shade: '#061217', light: '#e9fbff', depth: 50 }, 'sea(3,28,170,0.55,0,3.14)'],
  ['paper, ink light', { floor: '#f3eee4', shade: '#d8d3e2', light: '#2236e0', density: 4, gain: 1.2, depth: 50 }, 'sea(3,28,170,0.55,0,3.14)'],
];
const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
.c{position:relative;height:440px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
fs.writeFileSync(process.argv[2], page(css, V.map(([n, o, w], k) => `<div class="c">${causticCanvas('c' + k, o, w)}<span>${n}</span></div>`).join('')));
