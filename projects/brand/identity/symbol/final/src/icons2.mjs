import {mk,VF,INK,CLAY,SAND} from './mark.mjs';import {FAV16,pixSVG} from './pixel.mjs';
export const SQ='M50,0 C88,0 100,12 100,50 C100,88 88,100 50,100 C12,100 0,88 0,50 C0,12 12,0 50,0Z';
export const DEEP='#7f2c1b';
// icon options: bg gradient (lift), stones [a,b], hairline
export const OPTS={
 a:{name:'a · ink and sand on clay (as chosen in the Lean tile)',bg:['#cc5236','#b9432a'],st:[INK,SAND],flat:CLAY},
 b:{name:'b · tone on tone: ink and deep clay on clay',bg:['#cc5236','#b9432a'],st:[INK,DEEP],flat:CLAY},
 c:{name:'c · the ink tile made primary: sand and clay on ink',bg:['#2b2723','#171513'],st:[SAND,CLAY],flat:'#1d1a17'},
 d:{name:'d · paper tile: the product’s own mark, ink and clay on sand',bg:['#f7f4ee','#ebe5da'],st:[INK,CLAY],flat:'#f1ece2'}};
let n=0;
export function icon(k,size=null,inner=.78){const o=OPTS[k];const id='i'+(n++);const st=mk(VF,size&&size<=32?5.5:2.6);const line=k=='d'?'rgba(0,0,0,.10)':'rgba(255,255,255,.13)';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${size?` width="${size}" height="${size}"`:''}><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.bg[0]}"/><stop offset="1" stop-color="${o.bg[1]}"/></linearGradient><clipPath id="${id}c"><path d="${SQ}"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="100" height="100" fill="url(#${id}g)"/><g transform="translate(50 50) scale(${inner}) translate(-50 -50)">${st.map((s,i)=>`<path d="${s.d}" fill="${o.st[i]}"/>`).join('')}</g></g><path d="${SQ}" fill="none" stroke="${line}" stroke-width="1.2" transform="translate(.6 .6) scale(.988)"/></svg>`;}
export const fav16=k=>{const o=OPTS[k];return pixSVG(FAV16,{clay:o.flat,ink:o.st[0],sand:o.st[1]});};
