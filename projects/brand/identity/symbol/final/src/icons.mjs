import {mk,VF,INK,CLAY,SAND} from './mark.mjs';
export const SQ='M50,0 C88,0 100,12 100,50 C100,88 88,100 50,100 C12,100 0,88 0,50 C0,12 12,0 50,0Z';
let n=0;
// kind: 'clay' (primary) or 'ink' (alternative). Both carry a lift: light from the top, and a hairline, so the tile holds an edge on any wallpaper.
export function appIcon(kind='clay',{size=null,inner=.78}={}){const id='a'+(n++);const st=mk(VF,size&&size<=32?5.5:2.6);
  const bg=kind==='clay'?['#cc5236','#b9432a']:['#2b2723','#171513'];const cols=kind==='clay'?[INK,SAND]:[SAND,CLAY];
  const line=kind==='clay'?'rgba(255,255,255,.14)':'rgba(255,255,255,.13)';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${size?` width="${size}" height="${size}"`:''}><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient><clipPath id="${id}c"><path d="${SQ}"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="100" height="100" fill="url(#${id}g)"/><g transform="translate(50 50) scale(${inner}) translate(-50 -50)">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</g></g><path d="${SQ}" fill="none" stroke="${line}" stroke-width="1.2" transform="translate(.6 .6) scale(.988)"/></svg>`;}
