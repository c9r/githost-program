// Cup study 1: the caustic in a ring, as glow (canvas, additive) and as lines.
import { page } from './lib.ts';
import { cupRays } from './cup.ts';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

export const CUP = stripTypeScriptTypes(fs.readFileSync(new URL('./cup.ts', import.meta.url), 'utf8')).replace(/^export /gm, '');

// Glow: thousands of rays drawn additively with low alpha.
export function cupGlow(id: string, o: { n: number; ang: number; bounces: number; bg: string; light: string; alpha: number; ring?: string; ringW?: number; inc?: number; lw?: number; pad?: number; spread?: number }, dpr = 2) {
  return `<canvas id="${id}"></canvas><script>(()=>{${CUP}
  const o=${JSON.stringify(o)};
  const cv=document.getElementById(${JSON.stringify(id)});const R=cv.getBoundingClientRect();
  const W=cv.width=Math.round(R.width*${dpr}), H=cv.height=Math.round(R.height*${dpr});
  const g=cv.getContext('2d'); g.fillStyle=o.bg; g.fillRect(0,0,W,H);
  const s=Math.min(W,H)/2*(1-(o.pad??.12)); g.translate(W/2,H/2); g.scale(s,s);
  g.save(); g.beginPath(); g.arc(0,0,1,0,Math.PI*2); g.clip();
  g.globalCompositeOperation='lighter'; g.lineWidth=(o.lw??1.2)/s; g.strokeStyle=o.light;
  for(const [x0,y0,x1,y1,w] of cupRays(o.n,o.ang,o.bounces,o.spread??0)){
    g.globalAlpha=o.alpha*(w===0?(o.inc??.25):w); g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke();
  }
  g.restore();
  if(o.ring){ g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.strokeStyle=o.ring; g.lineWidth=(o.ringW??3)/s; g.beginPath(); g.arc(0,0,1,0,Math.PI*2); g.stroke(); }
  })();</script>`;
}

// Lines: a countable few rays, as vector.
export function cupLines(n: number, ang: number, bounces: number, stroke: string, ring: string, sw = .012, inc = false) {
  const segs = cupRays(n, ang, bounces).filter(s => inc || s[4] > 0);
  return `<svg viewBox="-1.1 -1.1 2.2 2.2"><circle r="1" fill="none" stroke="${ring}" stroke-width="${sw * 2}"/>${segs.map(([a, b, c, d, w]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${w === 0 ? .25 : w}" stroke-linecap="round"/>`).join('')}</svg>`;
}

if (import.meta.main) {
  const cells: [string, string][] = [
    ['glow, night, 1 bounce', cupGlow('g1', { n: 5000, ang: 0, bounces: 1, bg: '#0b0d12', light: '#ffd9a0', alpha: .05, inc: .15 })],
    ['glow, night, 2 bounces', cupGlow('g2', { n: 5000, ang: 0, bounces: 2, bg: '#0b0d12', light: '#ffd9a0', alpha: .05, inc: .15 })],
    ['glow, pool, 3 bounces', cupGlow('g3', { n: 6000, ang: -Math.PI / 2, bounces: 3, bg: '#5fa9b8', light: '#fffbea', alpha: .045, inc: .2, ring: '#e9f6f5', ringW: 4 })],
    ['glow, paper (ink light)', cupGlow('g4', { n: 5000, ang: -0.6, bounces: 2, bg: '#f3eee4', light: '#2b3ce0', alpha: .035, inc: .1, ring: '#121318', ringW: 3 }).replace("'lighter'", "'multiply'")],
    ['lines, 24 rays', `<div style="background:#0b0d12;height:100%;padding:30px">${cupLines(24, 0, 1, '#ffd9a0', '#ffd9a0')}</div>`],
    ['lines, 48 rays, 2 bounces', `<div style="background:#f3eee4;height:100%;padding:30px">${cupLines(48, -Math.PI / 2, 2, '#121318', '#121318', .008)}</div>`],
  ];
  const css = `body{background:#222;display:grid;grid-template-columns:repeat(3,500px);gap:10px;padding:10px;font:12px sans-serif;color:#aaa}
  .c{position:relative;height:500px}.c canvas,.c svg{width:100%;height:100%;display:block}.c span{position:absolute;left:8px;bottom:6px;background:#000a;padding:2px 6px}`;
  fs.writeFileSync(process.argv[2], page(css, cells.map(([n, h]) => `<div class="c">${h}<span>${n}</span></div>`).join('')));
}
