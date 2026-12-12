import * as opentype from '../tools/node_modules/opentype.js/dist/opentype.mjs';
import fs from 'node:fs';
import {stone} from './stone.mjs';
const FB=(fs.readFileSync(new URL('../tools/node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff',import.meta.url)));const font=opentype.parse(FB.buffer.slice(FB.byteOffset,FB.byteOffset+FB.byteLength));
// returns {d, tittle, w, h, asc} at font size 100, baseline y=0
export function word(text='githost',{size=100,track=-0.022,dotI=true}={}){
  let x=0,d='',tittle=null;const upm=font.unitsPerEm,s=size/upm;
  for(const ch of text){const useDotless=dotI&&ch==='i';const g=font.charToGlyph(useDotless?'ı':ch);
    const p=g.getPath(x,0,size);d+=p.toPathData(2);
    if(useDotless){const bb=p.getBoundingBox();const cx=(bb.x1+bb.x2)/2;
      // tittle: a small stone with the clay stone's proportions and lean
      const st=stone({x:cx+size*0.012,y:-size*0.66,rot:-28,t:size*0.075,b:size*0.08,l:size*0.052,r:size*0.062,q:[.55,.64,.7,.68],skew:-size*0.008});
      tittle=st.d;}
    x+=g.advanceWidth*s+track*size;}
  return {d,tittle,w:x-track*size};
}
