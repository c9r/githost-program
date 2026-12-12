import fs from 'node:fs';import opentype from 'opentype.js';
const F=process.env.TMPDIR+'/tools/node_modules/@fontsource/';
export function load(name,w){const b=fs.readFileSync(`${F}${name}/files/${name}-latin-${w}-normal.woff`);return opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));}
export function word(font,text,size,x,y,track=-0.02,kern=true){const out=[];let cx=x;const gl=[...text].map(c=>font.charToGlyph(c));
 gl.forEach((g,i)=>{out.push({ch:text[i],g,x:cx,path:g.getPath(cx,y,size)});let adv=g.advanceWidth/font.unitsPerEm*size+track*size;if(kern&&gl[i+1])adv+=font.getKerningValue(g,gl[i+1])/font.unitsPerEm*size;cx+=adv;});
 return {glyphs:out,w:cx-x-track*size,xh:(font.tables.os2.sxHeight||font.unitsPerEm*0.5)/font.unitsPerEm*size};}
