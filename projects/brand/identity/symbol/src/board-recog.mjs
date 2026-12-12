import {lean,pair,step,svg,INK,CLAY} from './draw.mjs';
import {known} from './known.mjs';
const SAND='#f1ece2';
const marks=[['lean',lean(),lean(5.5)],['pair',pair(),pair(5.5)],['step',step(),step(8,14)]];
const tile=(st,{bg,cols,sz,inner=.8})=>`<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><defs><clipPath id="sq"><path d="M50,0 C88,0 100,12 100,50 C100,88 88,100 50,100 C12,100 0,88 0,50 C0,12 12,0 50,0Z"/></clipPath></defs><g clip-path="url(#sq)"><rect width="100" height="100" fill="${bg}"/><g transform="translate(50 50) scale(${inner}) translate(-50 -50)">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</g></g></svg>`;
const ktile=(k,sz)=>`<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><defs><clipPath id="sq2"><path d="M50,0 C88,0 100,12 100,50 C100,88 88,100 50,100 C12,100 0,88 0,50 C0,12 12,0 50,0Z"/></clipPath></defs><g clip-path="url(#sq2)">${k[1]}</g></svg>`;
const variants=st=>[{bg:SAND,cols:[INK,CLAY]},{bg:INK,cols:[SAND,CLAY]},{bg:CLAY,cols:[INK,SAND]}];
const row=(m,vi,sz)=>{const v=variants()[vi?1:2];const ks=known.slice(0,9);const mid=4;const items=ks.map(k=>`<div class=i>${ktile(k,sz)}<span>${k[0]}</span></div>`);items.splice(mid,0,`<div class="i me">${tile(m[1],{...v,sz})}<span>githost</span></div>`);return `<div class=row>${items.join('')}</div>`};
const tab=(m,dark,small)=>{const fav=c=>`<svg viewBox="0 0 100 100" width="16" height="16">${small.map((s,i)=>`<path d="${s.d}" fill="${c[i]}"/>`).join('')}</svg>`;const kf=k=>`<svg viewBox="0 0 100 100" width="16" height="16"><defs><clipPath id="r4"><rect width="100" height="100" rx="18"/></clipPath></defs><g clip-path="url(#r4)">${k[1]}</g></svg>`;
 const tabs=[kf(known[0]),kf(known[3]),fav(dark?[SAND,CLAY]:[INK,CLAY]),kf(known[4]),kf(known[6]),kf(known[1])];const names=['Target','Figma','Overview · githost','Vercel','Instagram','Mastercard'];
 return `<div class="tabs ${dark?'dk':''}">${tabs.map((t,i)=>`<div class="tb ${i==2?'on':''}">${t}<span>${names[i]}</span></div>`).join('')}</div>`};
const sec=m=>`<h2>${m[0]}</h2>${row(m,0,76)}${row(m,1,60)}<div class=two>${tab(m,false,m[2])}${tab(m,true,m[2])}</div><div class=mini>${[48,32,20].map(s=>known.slice(0,6).map(k=>ktile(k,s)).join('')+tile(m[1],{bg:INK,cols:[SAND,CLAY],sz:s})+tile(m[1],{bg:SAND,cols:[INK,CLAY],sz:s})).join('<i></i>')}</div>`;
process.stdout.write(`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:RHT;src:url(${process.env.TOOLS}/node_modules/@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
@font-face{font-family:RHT;font-weight:600;src:url(${process.env.TOOLS}/node_modules/@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}
body{margin:0;padding:40px 56px;background:#e9e5dd;font-family:RHT;color:#1d1a17}h1{font-size:28px;margin:0}p{color:#6b645b;margin:4px 0 10px}h2{font-size:15px;text-transform:uppercase;letter-spacing:.08em;margin:22px 0 10px;color:#6b645b}
.row{display:flex;gap:22px;margin-bottom:12px;align-items:flex-end}.i{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:#6b645b}.me span{color:#1d1a17;font-weight:600}
.two{display:flex;gap:20px}.tabs{display:flex;background:#dedad2;padding:6px 6px 0;border-radius:8px 8px 0 0;width:720px}.tabs.dk{background:#202124}.tb svg{flex-shrink:0}.tb{display:flex;align-items:center;gap:7px;font-size:12px;padding:8px 10px;width:100px;overflow:hidden;white-space:nowrap;color:#444}.dk .tb{color:#bbb}.tb.on{background:#fff;border-radius:7px 7px 0 0;color:#111}.dk .tb.on{background:#35363a;color:#eee}
.mini{display:flex;gap:10px;align-items:center;margin-top:12px}.mini i{width:20px}
</style><h1>Recognition row · the three carried marks among well-known icons</h1><p>Well-known marks are stand-ins drawn from memory for scale and contrast, internal only. Each mark as a home-screen icon, a browser tab favicon (light and dark), and at 48, 32 and 20px.</p>${marks.map(sec).join('')}`);
