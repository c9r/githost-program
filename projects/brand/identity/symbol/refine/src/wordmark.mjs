import * as opentype from '../tools/node_modules/opentype.js/dist/opentype.mjs';
import fs from 'node:fs';
import {stone} from './stone.mjs';
const load=f=>{const FB=fs.readFileSync(new URL('../tools/node_modules/@fontsource/'+f,import.meta.url));return opentype.parse(FB.buffer.slice(FB.byteOffset,FB.byteOffset+FB.byteLength));};
export const FONTS={bricolage:load('bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff'),redhat:load('red-hat-display/files/red-hat-display-latin-600-normal.woff'),instrument:load('instrument-sans/files/instrument-sans-latin-600-normal.woff'),dm:load('dm-sans/files/dm-sans-latin-600-normal.woff')};
// returns {d, tittle, w, h, asc} at font size 100, baseline y=0
export function word(text='githost',{size=100,track=-0.022,dotI=true,face='bricolage',tit={}}={}){const font=FONTS[face];
  let x=0,d='',tittle=null;const upm=font.unitsPerEm,s=size/upm;
  for(const ch of text){const useDotless=dotI&&ch==='i';const g=font.charToGlyph(useDotless?'ı':ch);
    const p=g.getPath(x,0,size);d+=p.toPathData(2);
    if(useDotless){const bb=p.getBoundingBox();const cx=(bb.x1+bb.x2)/2;
      // tittle: a small stone with the clay stone's proportions and lean
      const T0={dx:0.012,y:-0.66,...tit};const st=stone({x:cx+size*T0.dx,y:size*T0.y,rot:-28,t:size*0.075,b:size*0.08,l:size*0.052,r:size*0.062,q:[.55,.64,.7,.68],skew:-size*0.008});
      tittle=st.d;}
    x+=g.advanceWidth*s+track*size;}
  return {d,tittle,w:x-track*size};
}
