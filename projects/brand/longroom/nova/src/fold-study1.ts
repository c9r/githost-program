// Fold study 1: pleated paper, four fields.
import { page } from './lib.ts';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
export const FOLD = stripTypeScriptTypes(fs.readFileSync(new URL('./fold-live.ts', import.meta.url), 'utf8')).replace(/^export /gm, '');
export function foldCanvas(id: string, o: object, dpr = 2) {
  return `<canvas id="${id}"></canvas><script>(()=>{${FOLD}
  const cv=document.getElementById(${JSON.stringify(id)});const r=cv.getBoundingClientRect();
  cv.width=Math.round(r.width*${dpr});cv.height=Math.round(r.height*${dpr});fold(cv, ${JSON.stringify(o)});})();</script>`;
}
if (import.meta.main) {
  const paper = { paper: '#f4f1ea', shadow: '#8d8a86', light: [-0.8, -0.35, 0.45], amp: .35 };
  const V: [string, object][] = [
    ['bending pleats', { ...paper, kind: 0, pitch: 26, params: [70, 160, 0, 25, 47] }],
    ['concentric squares', { ...paper, kind: 1, pitch: 30, params: [1, 1, .3, 1.4] }],
    ['fan', { ...paper, kind: 2, pitch: .12, params: [.15, 1.1, 1.2, 1] }],
    ['rings around points (hands)', { ...paper, kind: 3, pitch: 34, params: [40], pts: [[260, 180, 1], [520, 300, 1.2], [200, 380, .8]] }],
    ['bending pleats, vermilion paper', { paper: '#ff6a40', shadow: '#7a1d0c', light: [-0.8, -0.35, 0.45], amp: .35, kind: 0, pitch: 22, params: [60, 140, 1, 20, 40] }],
    ['bending pleats, ink paper', { paper: '#3a3c46', shadow: '#050608', light: [-0.8, -0.35, 0.45], amp: .4, kind: 0, pitch: 22, params: [60, 140, 1, 20, 40] }],
  ];
  const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
  .c{position:relative;height:440px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
  fs.writeFileSync(process.argv[2], page(css, V.map(([n, o], k) => `<div class="c">${foldCanvas('f' + k, o)}<span>${n}</span></div>`).join('')));
}
