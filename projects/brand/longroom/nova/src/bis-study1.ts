// Bismuth study 1: one crystal, a cluster, two grounds.
import { page } from './lib.ts';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

export const BIS = stripTypeScriptTypes(fs.readFileSync(new URL('./bismuth-live.ts', import.meta.url), 'utf8')).replace(/^export /gm, '');
export function bisCanvas(id: string, o: object, dpr = 2) {
  return `<canvas id="${id}"></canvas><script>(()=>{${BIS}
  const cv=document.getElementById(${JSON.stringify(id)});const r=cv.getBoundingClientRect();
  cv.width=Math.round(r.width*${dpr});cv.height=Math.round(r.height*${dpr});
  bismuth(cv, ${JSON.stringify(o)});})();</script>`;
}

if (import.meta.main) {
  const one = { crystals: [{ p: [0, 0, 0], s: 1, rot: [0.55, 0.7, 0.2], age: 0.1 }], cam: [0, 1.2, 4.6], fov: 1.9, steps: 7 };
  const cluster = { crystals: [
    { p: [0, 0, 0], s: 1, rot: [0.5, 0.7, 0.15], age: 0.1 },
    { p: [1.25, -0.35, -0.4], s: 0.62, rot: [0.2, 1.4, 0.6], age: 0.45 },
    { p: [-1.1, -0.45, 0.35], s: 0.5, rot: [0.9, 0.3, -0.3], age: 0.7 },
    { p: [0.35, 0.85, -0.6], s: 0.42, rot: [-0.3, 0.9, 0.8], age: 0.3 },
  ], cam: [0.4, 1.6, 5.6], target: [0, 0.1, 0], fov: 1.8, steps: 8 };
  const V: [string, object][] = [
    ['one, night', { ...one, bg: ['#15161d', '#07080b'] }],
    ['one, paper', { ...one, bg: ['#f3eee4', '#e4ddcf'] }],
    ['cluster, night', { ...cluster, bg: ['#15161d', '#07080b'] }],
    ['cluster, narrow film (gold to blue)', { ...cluster, bg: ['#15161d', '#07080b'], film: [70, 150] }],
  ];
  const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
  .c{position:relative;height:560px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
  fs.writeFileSync(process.argv[2], page(css, V.map(([n, o], k) => `<div class="c">${bisCanvas('b' + k, o)}<span>${n}</span></div>`).join('')));
}
