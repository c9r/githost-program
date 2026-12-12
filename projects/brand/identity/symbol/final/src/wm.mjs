import * as opentype from '../tools/node_modules/opentype.js/dist/opentype.mjs';
import fs from 'node:fs';
const cache={};
export const load=(pkg,w=600)=>{const k=pkg+w;if(!cache[k]){const FB=fs.readFileSync(new URL(`../tools/node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff`,import.meta.url));cache[k]=opentype.parse(FB.buffer.slice(FB.byteOffset,FB.byteOffset+FB.byteLength));}return cache[k];};
// glyph-level access: returns array of {ch, path(opentype Path), x, adv}
export function layout(font,text,{size=100,track=0,kern=true}={}){const s=size/font.unitsPerEm;let x=0;const out=[];const gl=[...text].map(c=>font.charToGlyph(c));
  gl.forEach((g,i)=>{const p=g.getPath(x,0,size);out.push({ch:text[i],g,path:p,x,adv:g.advanceWidth*s});x+=g.advanceWidth*s+track*size;if(kern&&gl[i+1])x+=font.getKerningValue(g,gl[i+1])*s;});
  return {glyphs:out,w:x-track*size};}
export const metrics=(font,size=100)=>{const s=size/font.unitsPerEm;const os=font.tables.os2;return {xh:os.sxHeight*s,cap:os.sCapHeight*s,asc:font.ascender*s,desc:font.descender*s};};
