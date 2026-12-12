import fs from 'node:fs';import {load,word} from './wm.mjs';
const bases=[['schibsted-grotesk',600],['host-grotesk',600],['albert-sans',600],['geologica',600],['rethink-sans',600],['funnel-sans',600],['instrument-sans',600],['familjen-grotesk',600]];
let h='<body style="margin:0;background:#F7F3EA;display:grid;grid-template-columns:1fr 1fr;width:1600px;gap:0">';
for(const [n,w] of bases){try{const f=load(n,w);const W=word(f,'githost',110,20,110);const d=W.glyphs.map(g=>g.path.toPathData(2)).join('');h+=`<div style="padding:16px 30px;border:1px solid #e3ddd0"><svg width="${W.w+40}" height="150"><path d="${d}" fill="#141A36"/></svg><div style="font:12px sans-serif;color:#5A6290">${n} ${w} · x-height ${W.xh.toFixed(0)}</div></div>`}catch(e){h+=`<div>${n} failed ${e.message}</div>`}}
fs.writeFileSync('bases.html',h);
