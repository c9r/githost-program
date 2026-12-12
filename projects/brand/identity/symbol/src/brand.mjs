import {lean,pair,step,INK,CLAY} from './draw.mjs';
import {word} from './wordmark.mjs';
import {stoneFor} from './stones-gen.mjs';
export const SAND='#f1ece2';export {INK,CLAY};
export const T=process.env.TOOLS+'/node_modules/';
export const CSS=`@font-face{font-family:B;src:url(${T}@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2);font-weight:100 900}
@font-face{font-family:RHT;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
@font-face{font-family:RHT;font-weight:600;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}
*{box-sizing:border-box}body{margin:0;background:#f4f1ea;color:${INK};font-family:RHT}`;
// the mark alone
export const mark=(cols=[INK,CLAY],size=100,small=false)=>{const st=lean(small?5.5:2.6);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</svg>`};
// wordmark alone, height = cap-ish size
export const wordmark=(color=INK,tit=CLAY,h=60,text='githost')=>{const w=word(text);const vb=`-2 -78 ${w.w+4} 102`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" height="${h}" width="${h*(w.w+4)/102}"><path d="${w.d}" fill="${color}"/>${w.tittle?`<path d="${w.tittle}" fill="${tit}"/>`:''}</svg>`};
// horizontal lockup: mark height = 1.1 x-height... set by eye
export const lockup=({ink=INK,clay=CLAY,h=60,text='githost',markCols=null}={})=>{const w=word(text);const st=lean();const mc=markCols||[ink,clay];
  // mark box 100 scaled to 82 units tall, sitting from y=-70 to 12; word starts at x=96
  const mx=0,ms=0.86;const off=92;const W=off+w.w+4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -78 ${W} 102" height="${h}" width="${h*W/102}"><g transform="translate(${mx} -76) scale(${ms})">${st.map((s,i)=>`<path d="${s.d}" fill="${mc[i]}"/>`).join('')}</g><g transform="translate(${off} 0)"><path d="${w.d}" fill="${ink}"/>${w.tittle?`<path d="${w.tittle}" fill="${clay}"/>`:''}</g></svg>`};
export const squircle='M50,0 C88,0 100,12 100,50 C100,88 88,100 50,100 C12,100 0,88 0,50 C0,12 12,0 50,0Z';
export const appIcon=(sz,{bg=CLAY,cols=[INK,SAND],inner=.74}={})=>{const st=lean(sz<=32?5.5:2.6);const id='q'+Math.random().toString(36).slice(2,7);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${sz}" height="${sz}"><clipPath id="${id}"><path d="${squircle}"/></clipPath><g clip-path="url(#${id})"><rect width="100" height="100" fill="${bg}"/><g transform="translate(50 50) scale(${inner}) translate(-50 -50)">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</g></g></svg>`};
export const favicon=(sz=16,{bg=CLAY,cols=[INK,SAND]}={})=>{const st=lean(5.5);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${sz}" height="${sz}"><rect width="100" height="100" rx="22" fill="${bg}"/><g transform="translate(50 50) scale(.86) translate(-50 -50)">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</g></svg>`};
export const avatar=(name,sz=40,{initial=true}={})=>{const s=stoneFor(name);const light=s.color==='#b8ad9c';return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${sz}" height="${sz}"><path d="${s.d}" fill="${s.color}"/>${initial?`<text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-family="B" font-weight="650" font-size="40" fill="${light?INK:SAND}">${name[0].toUpperCase()}</text>`:''}</svg>`};
