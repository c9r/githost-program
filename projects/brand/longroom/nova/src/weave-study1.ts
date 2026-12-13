// Weave study 1: palettes, scales and drafts.
import { page } from './lib.ts';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

export const LOOM = stripTypeScriptTypes(fs.readFileSync(new URL('./weave-live.ts', import.meta.url), 'utf8')).replace(/^export /gm, '');

// o is JSON, except T and U, which are expressions evaluated in the page (curve(...)).
export function loomCanvas(id: string, o: Record<string, unknown>, T: string, U: string, dpr = 2) {
  return `<canvas id="${id}"></canvas><script>(()=>{${LOOM}
  const cv=document.getElementById(${JSON.stringify(id)});const r=cv.getBoundingClientRect();
  cv.width=Math.round(r.width*${dpr});cv.height=Math.round(r.height*${dpr});
  const o=${JSON.stringify(o)};o.T=${T};o.U=${U};loom(cv,o);})();</script>`;
}

if (import.meta.main) {
  const V: [string, Record<string, unknown>, string, string][] = [
    ['indigo × saffron, macro', { warps: ['#14204f'], wefts: ['#f0a72a'], S: 8, pitch: 26, view: [0, 0], ground: '#05060a' }, 'curve(400,3,5,9)', 'curve(400,5,4,11)'],
    ['black × vermilion, close', { warps: ['#111216'], wefts: ['#ff5b2e'], S: 12, pitch: 12, view: [0, 0], ground: '#000' }, 'curve(600,7,9,14)', 'curve(600,9,7,17)'],
    ['bone × ink, far', { warps: ['#ece6d9'], wefts: ['#1a1b22'], S: 16, pitch: 5, view: [0, 0], ground: '#000' }, 'curve(900,11,16,26)', 'curve(900,13,14,31)'],
    ['changeant: violet × green', { warps: ['#3b1d78'], wefts: ['#1fc28a'], S: 10, pitch: 9, view: [0, 0], ground: '#000' }, 'curve(700,17,12,20)', 'curve(700,19,9,23)'],
    ['many warps (a roster) × night', { warps: ['#ece6d9', '#ece6d9', '#ece6d9', '#ff5b2e', '#ece6d9', '#ece6d9', '#8fa1ff', '#ece6d9'], wefts: ['#0f1016'], S: 12, pitch: 8, view: [0, 0], ground: '#000' }, 'curve(700,23,10,18)', 'curve(700,29,8,21)'],
    ['fell: bare warp above, cloth below', { warps: ['#ece6d9'], wefts: ['#ff5b2e'], S: 10, pitch: 14, view: [0, -12], fell: 6, ground: '#0c0d12' }, 'curve(400,31,7,12)', 'curve(400,37,6,15)'],
    ['draped', { warps: ['#1b2a6b'], wefts: ['#e8b04a'], S: 12, pitch: 8, view: [0, 0], ground: '#000', fold: [3, 60, 0.5] }, 'curve(700,41,10,18)', 'curve(700,43,8,21)'],
    ['straight twill, control', { warps: ['#14204f'], wefts: ['#f0a72a'], S: 4, pitch: 14, view: [0, 0], ground: '#000' }, 'Array.from({length:400},(_, i)=>i)', 'Array.from({length:400},(_, i)=>i)'],
  ];
  const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
  .c{position:relative;height:440px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
  const body = V.map(([n, o, T, U], k) => `<div class="c">${loomCanvas('w' + k, o, T, U)}<span>${n}</span></div>`).join('');
  fs.writeFileSync(process.argv[2], page(css, body));
}
