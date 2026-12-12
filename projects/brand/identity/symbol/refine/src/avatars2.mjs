import {stone} from './stone.mjs';
// Tones: no green, red, amber or plum (those are state). Light mode: dark tones, sand initial. Dark mode: light tones, ink initial.
export const TONES=[['slate','#4d5a66','#aab6c1'],['indigo','#4a5180','#aeb3dc'],['umber','#6e5443','#cdb19c'],['graphite','#3b3835','#cbc5bd'],['steel','#3f6582','#a3c0d6'],['taupe','#665c52','#c4b8aa']];
function h32(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return h>>>0}
function rng(seed){let s=seed||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// person: a round stone. agent: a standing slab, flat base, squared shoulders.
export function avatarStone(name,kind){const r=rng(h32(name));for(let i=0;i<3;i++)r();const v=()=>r();
  let p;if(kind==='agent'){const w=33+v()*5,hh=40+v()*5;p={x:50,y:50,rot:(v()-.5)*8,t:hh,b:hh-2,l:w,r:w-1,q:[.8+v()*.06,.84,.86,.8+v()*.06],skew:(v()-.5)*5};}
  else{const R=42+v()*4,a=(v()-.5)*6;p={x:50,y:50,rot:(v()-.5)*40,t:R+a,b:R-a,l:R+(v()-.5)*5,r:R+(v()-.5)*5,q:[.56+v()*.08,.56+v()*.08,.56+v()*.08,.56+v()*.08],skew:(v()-.5)*6};}
  return {d:stone(p).d,tone:TONES[Math.floor(v()*TONES.length)]};}
export const avatarSVG=(name,kind,sz,dark=false,font='RHT')=>{const s=avatarStone(name,kind);const fill=dark?s.tone[2]:s.tone[1],txt=dark?'#1d1a17':'#f6f3ec';return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${sz}" height="${sz}" style="display:block"><path d="${s.d}" fill="${fill}"/><text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-weight="600" font-size="52" fill="${txt}">${name[0].toUpperCase()}</text></svg>`};
// WCAG contrast check
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
export const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
