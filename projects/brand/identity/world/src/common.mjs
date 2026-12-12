import {COL,MASTER,SMALL,VB,mark,lockup,svgDoc} from './marks.mjs';
import {slide} from './slide.mjs';
export {COL,MASTER,SMALL,VB,mark,lockup,svgDoc,slide};
const fv=process.env.TMPDIR+'/tools/node_modules/';
export const head=(extra='')=>`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Brico;src:url(file://${fv}@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2)}
@font-face{font-family:RHT;font-weight:400;src:url(file://${fv}@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
@font-face{font-family:RHT;font-weight:500;src:url(file://${fv}@fontsource/red-hat-text/files/red-hat-text-latin-500-normal.woff2)}
@font-face{font-family:RHT;font-weight:700;src:url(file://${fv}@fontsource/red-hat-text/files/red-hat-text-latin-700-normal.woff2)}
@font-face{font-family:Mono;src:url(file://${fv}@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2)}
*{box-sizing:border-box}body{margin:0;width:1600px;background:#EDEAE3;font:15px/1.45 RHT;color:${COL.night}}
.bh{padding:44px 56px 20px}.bh h1{font:620 34px/1.1 Brico;letter-spacing:-.02em;margin:0 0 6px}.bh p{margin:0;color:#4F5683;max-width:1100px}
.cap{font:500 12px RHT;letter-spacing:.06em;text-transform:uppercase;color:#5A6290}
${extra}</style>`;
export const S=(inner,vb='0 0 100 100',w='',h='')=>svgDoc(inner,vb,w,h);
export const markSvg=(top,bot,h,o)=>{const k=h/62;return S(mark(top,bot,o||MASTER),o===SMALL?'7 17 88 66':VB,(84*k).toFixed(1),h)};
export const icon=(sz,r=22.5)=>S(`<rect width="100" height="100" rx="${r}" fill="${COL.night}"/><g transform="translate(50 50) scale(${sz<=32?1.04:0.92}) translate(${sz<=32?-51:-50.75} -50)">${mark(COL.paper,COL.saffron,sz<=32?SMALL:MASTER)}</g>`,'0 0 100 100',sz,sz);
export const lock=(text,mode,h)=>{const c=mode=='dark'?{top:COL.paper,bot:COL.saffron,ink:COL.paper}:{top:COL.night,bot:COL.saffron,ink:COL.night};const L=lockup(text,c);return S(L.svg,`0 0 ${L.w.toFixed(1)} ${L.h}`,(L.w*h/L.h).toFixed(1),h)};
