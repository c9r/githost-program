// Working study: the lit o, shape and weight, on paper and ink; the lit wordmark in two faces and two modes.
import { litMark, litWord, type LitO } from './lito.ts';
import { page, render, F } from './lib.ts';
const out = process.argv[2];
const P = { ground: '#f8f7f4', ink: '#17171a', sun: '#ffb224', sunD: '#ffc94d', dim: '#3a3631' };
const vs: [string, LitO][] = [
  ['circle, wt .2', { n: 2, ar: 1, wt: 0.2 }], ['squircle 3, wt .2', { n: 3, ar: 1.06, wt: 0.2 }],
  ['squircle 4, wt .18', { n: 4, ar: 1.1, wt: 0.18 }], ['squircle 3, wt .26', { n: 3, ar: 1.06, wt: 0.26 }],
  ['squircle 2.6, tall', { n: 2.6, ar: 1.22, wt: 0.2 }], ['squircle 5, wt .16', { n: 5, ar: 1.08, wt: 0.16 }],
];
const marks = vs.map(([n, o]) => `<div class="v"><div style="background:${P.ground}">${litMark(o, { frame: P.ink, light: P.sun }, 150)}${[32, 20, 16].map((s) => litMark(o, { frame: P.ink, light: P.sun }, s)).join('')}</div>
<div style="background:#0f0f10">${litMark(o, { frame: P.dim, light: P.sunD }, 150)}${[32, 20, 16].map((s) => litMark(o, { frame: P.dim, light: P.sunD }, s)).join('')}</div>
<div style="background:#0f0f10">${litMark(o, { frame: '#f6f3ee', light: P.sunD }, 150)}</div><small>${n}</small></div>`).join('');
const faces: [string, any, number][] = [['Inter Tight', F.inter600(), -0.025], ['Funnel Display', F.funnel600(), -0.02], ['Instrument Sans', F.inst600(), -0.02], ['Host Grotesk', F.host600(), -0.02]];
const o3: LitO = { n: 3, ar: 1.06, wt: 0.2 };
const words = faces.map(([n, f, tr]) => (['font', 'window'] as const).map((mode) => {
  const a = litWord(f, 'Longroom', 90, tr, 5, o3, { ink: P.ink, light: P.sun }, mode);
  const b = litWord(f, 'Longroom', 90, tr, 5, o3, { ink: '#f6f3ee', light: P.sunD, frame: '#f6f3ee' }, mode);
  const c2 = litWord(f, 'Longroom', 90, tr, 5, o3, { ink: '#f6f3ee', light: P.sunD, frame: P.sunD }, mode);
  const vb = `-4 -76 ${a.width + 8} 100`;
  return `<div class="w"><svg viewBox="${vb}" height="80" style="background:${P.ground}">${a.body}</svg><svg viewBox="${vb}" height="80" style="background:#0f0f10">${b.body}</svg><svg viewBox="${vb}" height="80" style="background:#0f0f10">${c2.body}</svg><small>${n} · ${mode}</small></div>`;
}).join('')).join('');
const html = page(`<div class="g">${marks}</div><div class="g2">${words}</div>`, `
body{padding:20px}.g{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}.v>div{display:flex;align-items:center;justify-content:center;gap:10px;height:180px}
small{color:#888}.g2{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:14px}.w svg{display:block;width:100%;height:auto;margin-bottom:4px}`);
await render(html, out, 1800, 1500, 1);
