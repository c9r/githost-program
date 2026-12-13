// Caustic study 1: floors, palettes, depth.
import { page } from './lib.ts';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

export const CAU = stripTypeScriptTypes(fs.readFileSync(new URL('./caustic-live.ts', import.meta.url), 'utf8')).replace(/^export /gm, '');
// o is JSON except `waves`, an expression evaluated in the page (sea(...)).
export function causticCanvas(id: string, o: Record<string, unknown>, waves: string, dpr = 2) {
  return `<canvas id="${id}"></canvas><script>(()=>{${CAU}
  const cv=document.getElementById(${JSON.stringify(id)});const r=cv.getBoundingClientRect();
  cv.width=Math.round(r.width*${dpr});cv.height=Math.round(r.height*${dpr});
  const o=${JSON.stringify(o)};o.waves=${waves};caustic(cv,o);})();</script>`;
}

if (import.meta.main) {
  const V: [string, Record<string, unknown>, string][] = [
    ['pool net, isotropic', { depth: 90, floor: '#bfe3e6', shade: '#5fa9b8', light: '#fffdf3', density: 4 }, 'sea(3,24,230,0.5,0,3.14)'],
    ['pool net, deeper', { depth: 160, floor: '#bfe3e6', shade: '#5fa9b8', light: '#fffdf3', density: 4 }, 'sea(3,24,230,0.5,0,3.14)'],
    ['night net', { depth: 140, floor: '#1c2a3a', shade: '#0b0f17', light: '#f4f0e2', density: 4 }, 'sea(7,24,260,0.5,0,3.14)'],
    ['veils, night (long waves, deep)', { depth: 520, floor: '#18202c', shade: '#07090d', light: '#f4efe2', gain: 1.2, density: 4 }, 'sea(13,9,600,0.9,0.4)'],
    ['warm net on sand', { depth: 140, floor: '#ead9b9', shade: '#b8946a', light: '#fffaf0', density: 4 }, 'sea(5,24,260,0.5,0,3.14)'],
    ['veils, pool', { depth: 520, floor: '#bfe3e6', shade: '#4d97a8', light: '#ffffff', gain: 1.4, density: 4 }, 'sea(13,9,600,0.9,0.4)'],
  ];
  const css = `body{background:#222;display:grid;grid-template-columns:repeat(2,780px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
  .c{position:relative;height:440px}.c canvas{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
  fs.writeFileSync(process.argv[2], page(css, V.map(([n, o, w], k) => `<div class="c">${causticCanvas('c' + k, o, w)}<span>${n}</span></div>`).join('')));
}
