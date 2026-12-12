import fs from 'node:fs';import opentype from 'opentype.js';import {slide} from './slide.mjs';
export const COL={night:'#141A36',dusk:'#1E2550',dusk2:'#2E3770',twilight:'#5A6290',haze:'#A7AED6',saffron:'#F7B21B',amber:'#8C5800',paper:'#F7F3EA',white:'#FFFFFF',line:'#E3DDD0'};
export const MASTER={c:-8,g:2.5,s:24,r:29};
export const SMALL={c:-7,g:6,s:26,r:30};
// tight viewBox for the mark: x 10.5..91, y 21..79
export const VB='9 19 84 62';
export const mark=(top,bot,o=MASTER)=>slide({...o,top,bot});
const _b=fs.readFileSync(process.env.TMPDIR+'/tools/node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff');const font=opentype.parse(_b.buffer.slice(_b.byteOffset,_b.byteOffset+_b.byteLength));
export function word(text,size=100,x=0,y=0,fill=COL.night,track=-0.025){let d='';let cx=x;
 for(const ch of text){const g=font.charToGlyph(ch);d+=g.getPath(cx,y,size).toPathData(2);cx+=g.advanceWidth/font.unitsPerEm*size+track*size;}
 return {d:`<path d="${d}" fill="${fill}"/>`,w:cx-x-track*size};}
export function lockup(text,{top,bot,ink},size=100){
 const k=0.70*size/58; const mw=84*k; const base=size*0.80;
 const m=`<g transform="translate(${(-9*k).toFixed(2)} ${(base-79*k+0.01*size).toFixed(2)}) scale(${k.toFixed(4)})">${mark(top,bot)}</g>`;
 const x0=mw+0.22*size; const w=word(text,size,x0,base,ink);
 return {svg:m+w.d,w:x0+w.w,h:size*1.02};}
export const svgDoc=(inner,vb,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${w?` width="${w}" height="${h}"`:''}>${inner}</svg>`;
