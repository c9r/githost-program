import fs from 'node:fs';import {svg} from './lib.mjs';import {slide} from './slide.mjs';
const N='#141A36',Y='#F7B21B',P='#F7F3EA';
const M={c:-8,g:2.5,s:24,r:29};
const fv=process.env.TMPDIR+'/tools/node_modules/@fontsource-variable/';
const fonts=[['Bricolage Grotesque','bricolage-grotesque','bricolage-grotesque-latin-wght-normal'],['Familjen Grotesk','familjen-grotesk','familjen-grotesk-latin-wght-normal'],['Schibsted Grotesk','schibsted-grotesk','schibsted-grotesk-latin-wght-normal'],['Manrope','manrope','manrope-latin-wght-normal'],['Hanken Grotesk','hanken-grotesk','hanken-grotesk-latin-wght-normal'],['Figtree','figtree','figtree-latin-wght-normal'],['Outfit','outfit','outfit-latin-wght-normal'],['Sora','sora','sora-latin-wght-normal'],['Onest','onest','onest-latin-wght-normal'],['Space Grotesk','space-grotesk','space-grotesk-latin-wght-normal']];
let css=fonts.map(([n,d,f])=>`@font-face{font-family:'${n}';src:url(file://${fv}${d}/files/${f}.woff2)}`).join('');
let html=`<!doctype html><meta charset=utf-8><style>${css}body{margin:0;background:#EDEBE6;width:1600px;font:13px sans-serif}.g{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:40px 48px}
.c{background:${P};height:150px;display:flex;flex-direction:column;justify-content:center;padding:0 22px;border-radius:4px}.c.d{background:${N};color:${P}}.l{display:flex;align-items:center;gap:10px;font-size:46px;letter-spacing:-.02em;color:${N}}.d .l{color:${P}}.n{font:11px sans-serif;opacity:.6;margin-top:8px}</style><div class=g>`;
for(const w of [560,640])for(const [n] of fonts){html+=`<div class="c ${w==640?'d':''}"><div class=l style="font-family:'${n}';font-weight:${w}">${svg(slide({...M,top:w==640?P:N,bot:Y}),54)}githost</div><div class=n>${n} ${w}</div></div>`}
fs.writeFileSync(process.env.TMPDIR+'/w/type.html',html+'</div>');
