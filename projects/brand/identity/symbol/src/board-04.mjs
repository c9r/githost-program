import {lean,pair,step,svg,INK,CLAY} from './draw.mjs';
import {construction} from './stone.mjs';
const SAND='#f1ece2';const T=process.env.TOOLS+'/node_modules/';
const grid=`<g stroke="#2a7fff" stroke-opacity=".18" stroke-width=".3">${Array.from({length:11},(_,i)=>`<line x1="${i*10}" y1="0" x2="${i*10}" y2="100"/><line x1="0" y1="${i*10}" x2="100" y2="${i*10}"/>`).join('')}</g><rect x="8" y="10" width="84" height="80" fill="none" stroke="#2a7fff" stroke-opacity=".5" stroke-dasharray="1 1" stroke-width=".35"/>`;
const consSVG=(st,stepMode)=>`<svg viewBox="0 0 100 100" width="380" height="380">${grid}${st.map((s,i)=>`<path d="${s.d}" fill="${[INK,CLAY][i]}" fill-opacity=".9"/>`).join('')}${stepMode?`<circle cx="50" cy="50" r="36" fill="none" stroke="#2a7fff" stroke-width=".35"/>`:st.map(s=>construction(s)).join('')}</svg>`;
const ladder=(big,small)=>[96,48,32,24,16].map(s=>`<div class=lad><div>${svg(s<=24?small:big,{size:s})}</div><div class=dk>${svg(s<=24?small:big,{size:s,cols:[SAND,CLAY]})}</div><div class=cl>${svg(s<=24?small:big,{size:s,cols:[INK,SAND]})}</div><span>${s}</span></div>`).join('');
const sec=(n,title,desc,big,small,stepMode)=>`<section><div class=hd><b>${n}</b><h2>${title}</h2><p>${desc}</p></div><div class=r>${consSVG(big,stepMode)}<div class=pane>${svg(big,{size:380})}</div><div class="pane mono">${svg(big,{size:380,cols:[INK,INK]})}</div><div class=lads>${ladder(big,small)}</div></div></section>`;
process.stdout.write(`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:B;src:url(${T}@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2);font-weight:100 900}
@font-face{font-family:RHT;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
body{margin:0;padding:44px 56px;background:#f4f1ea;color:#1d1a17;font-family:RHT}h1{font:600 34px B;letter-spacing:-.02em;margin:0}.sub{color:#6b645b;margin:6px 0 24px;font-size:16px;max-width:1100px}
section{margin-bottom:26px}.hd{display:flex;align-items:baseline;gap:14px;margin-bottom:10px}.hd b{font:600 15px B;color:${CLAY}}.hd h2{font:600 22px B;margin:0}.hd p{margin:0;color:#6b645b;font-size:14px}
.r{display:flex;gap:14px;align-items:stretch}.r>svg,.pane{background:#fbfaf6;border-radius:4px}.lads{display:flex;flex-direction:column;gap:6px;justify-content:center;margin-left:8px}.lad{display:flex;gap:8px;align-items:center}.lad>div{line-height:0;padding:4px;background:#fbfaf6}.lad .dk{background:${INK}}.lad .cl{background:${CLAY}}.lad span{font-size:11px;color:#6b645b}
</style><h1>The marks, drawn</h1><div class=sub>Each stone is four nodes on its extremes and one cubic per quadrant, with handles set by eye (0.54–0.70 of the radius). Fuller where a stone bears weight or meets its neighbor, tighter at its crown. The gap between them is fixed at 2.6% of the height, and opens to 5.5% in the drawing for 24px and smaller. Shown with its construction, in color, in one color, and from 96px to 16px on sand, ink and clay.</div>
${sec('A','Lean','two stones, different and equal; one leans on the other. The lead mark.',lean(),lean(5.5))}
${sec('B','Pair','the same two, leaning in together; each stands because of the other.',pair(),pair(5.5))}
${sec('C','Step','the geometric contrast: one disc, halved, one half stepped up.',step(),step(8,14),true)}`);
