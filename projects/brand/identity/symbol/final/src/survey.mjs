import {load,layout,metrics} from './wm.mjs';
import {mk,VF,INK,CLAY} from './mark.mjs';
const faces=['host-grotesk','hanken-grotesk','familjen-grotesk','rethink-sans','wix-madefor-display','gantari','commissioner','geologica','parkinsans'];
const st=mk(VF);
const lk=(face,h,w=600)=>{const f=load(face,w);const L=layout(f,'githost',{track:-0.015});const m=metrics(f);const d=L.glyphs.map(g=>g.path.toPathData(2)).join('');
 // mark: height = ascender-ish (x-height*1.45), baseline aligned
 const mh=m.xh*1.5,ms=mh/76;const off=mh*1.12;const W=off+L.w+4;const top=-m.asc-4,H=m.asc-m.desc+8;
 return `<svg viewBox="-2 ${top} ${W} ${H}" height="${h}" width="${h*W/H}"><g transform="translate(0 ${-mh-0.5}) scale(${ms}) translate(-8 -12)">${st.map((s,i)=>`<path d="${s.d}" fill="${[INK,CLAY][i]}"/>`).join('')}</g><path transform="translate(${off} 0)" d="${d}" fill="${INK}"/></svg>`};
process.stdout.write(`<!doctype html><meta charset=utf-8><style>body{margin:0;padding:36px 50px;background:#f4f1ea;font:13px sans-serif;color:#6b645b}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.c{background:#fbfaf6;padding:22px;border-radius:6px}.sm{margin-top:12px;display:flex;gap:14px;align-items:center}</style><div class=g>${faces.map(f=>`<div class=c>${lk(f,84)}<div class=sm>${lk(f,20)}${lk(f,14)}<span>${f} 600</span></div></div>`).join('')}</div>`);
