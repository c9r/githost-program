// Working study: light-scale variants, luminous accent candidates, and sans wordmarks.
import { rakeSvg, type Rake } from './raking.ts';
import { page, render, layout, F } from './lib.ts';

const out = process.argv[2];
const G = { light: '#f8f7f4', ink: '#0f0f10' };
const accents = ['#ffb224', '#ff9a3c', '#ff8a3d', '#ff7a45', '#ffc94d', '#f5a524'];
const base: Rake = { w: 24, h: 60, gap: 7, k: 1.0, m: 0.5 };
const vars: [string, Rake][] = [['s1.0', base], ['s1.2', { ...base, s: 1.2 }], ['s1.4', { ...base, s: 1.4, gap: 8 }], ['s1.3 k1.15', { ...base, s: 1.3, k: 1.15, m: 0.46 }]];

const marks = vars.map(([n, r]) => `<div class="v"><b>${n}</b>
  <div class="row">
   <div style="background:${G.light}">${rakeSvg(r, { win: '#141414', light: accents[1] }, 180)}</div>
   <div style="background:${G.light}">${rakeSvg(r, { win: accents[1], light: accents[1] }, 180)}</div>
   <div style="background:${G.ink}">${rakeSvg(r, { win: '#fbf6ec', light: accents[1] }, 180)}</div>
   <div style="background:${G.ink}">${rakeSvg(r, { win: accents[4], light: accents[1] }, 180)}</div>
  </div></div>`).join('');

const sw = accents.map((a) => `<div class="sw"><div style="background:${G.light}">${rakeSvg({ ...base, s: 1.2 }, { win: '#141414', light: a }, 110)}<span style="color:${a}">■</span></div>
  <div style="background:${G.ink}">${rakeSvg({ ...base, s: 1.2 }, { win: '#fbf6ec', light: a }, 110)}</div><small>${a}</small></div>`).join('');

const fonts: [string, () => any, number][] = [
  ['Host Grotesk 600', F.host600, -0.02], ['Instrument Sans 600', F.inst600, -0.02], ['Inter Tight 600', F.inter600, -0.025],
  ['Funnel Display 600', F.funnel600, -0.02], ['Onest 600', F.onest600, -0.025], ['Figtree 600', F.fig600, -0.02],
  ['Hanken Grotesk 600', F.hanken600, -0.025], ['Schibsted Grotesk 600', F.schib600, -0.02], ['Red Hat Text 600', F.rht600, -0.01],
];
const words = fonts.map(([n, f, tr]) => {
  const { glyphs, width } = layout(f(), 'Longroom', 80, tr);
  const d = glyphs.map((g) => g.d).join('');
  return `<div class="w"><svg viewBox="-4 -66 ${width + 8} 90" height="74">${''}<path d="${d}" fill="#141414"/></svg>
    <div class="lk"><span>${rakeSvg({ ...base, s: 1.2 }, { win: '#141414', light: accents[1] }, 40, 0)}</span><svg viewBox="-2 -66 ${width + 4} 90" height="34"><path d="${d}" fill="#141414"/></svg></div><small>${n}</small></div>`;
}).join('');

const html = page(`<h3>Light scale (ink + light / all light, on paper; pale + light / sun + light on ink)</h3><div class="g1">${marks}</div>
<h3>Luminous accent candidates</h3><div class="g2">${sw}</div>
<h3>Sans wordmarks</h3><div class="g3">${words}</div>`, `
body{padding:24px 30px}h3{font-family:'Host Grotesk';font-weight:600;margin:16px 0 10px}
.g1{display:grid;grid-template-columns:1fr 1fr;gap:16px}.row{display:grid;grid-template-columns:repeat(4,1fr)}.row>div{height:200px;display:flex;align-items:center;justify-content:center}
.g2{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}.sw>div{height:130px;display:flex;align-items:center;justify-content:center}.sw span{font-size:30px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.w{background:${G.light};padding:18px}.lk{display:flex;align-items:center;gap:10px;margin:12px 0 6px}small{color:#777}`);
await render(html, out, 1800, 1500, 1);
