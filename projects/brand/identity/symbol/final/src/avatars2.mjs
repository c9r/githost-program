import {stone} from './stone.mjs';
// Tones: no green, red, amber or plum (those are state). Light mode: dark tones, sand initial. Dark mode: light tones, ink initial.
// [name, light, dark]. Order is the tone index the product hashes to (1-6); moss and rose replaced slate and taupe (F7).
// Dark stones are dark with paper initials: AA for the initial, 3:1 for the stone on the ink page.
export const TONES=[['moss','#545f37','#5c6b40'],['indigo','#4a5180','#606291'],['umber','#6e5443','#815e44'],['graphite','#3b3835','#66625e'],['steel','#3f6582','#3b6b83'],['rose','#794e61','#85596c']];
function h32(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return h>>>0}
function rng(seed){let s=seed||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// person: a round stone. agent: a standing slab, flat base, squared shoulders.
export function avatarStone(name,kind){const r=rng(h32(name));for(let i=0;i<3;i++)r();const v=()=>r();
  let p;if(kind==='agent'){const w=40+v()*3,hh=43+v()*3;p={x:50,y:50,rot:(v()-.5)*4,t:hh,b:hh,l:w,r:w,q:[.9+v()*.03,.93,.93,.9+v()*.03],skew:(v()-.5)*2};}
  else{const R=44+v()*2,a=(v()-.5)*2;p={x:50,y:50,rot:(v()-.5)*10,t:R+a,b:R-a,l:R+(v()-.5)*2,r:R+(v()-.5)*2,q:[.55+v()*.03,.55+v()*.03,.55+v()*.03,.55+v()*.03],skew:(v()-.5)*1.5};}
  return {d:stone(p).d,tone:TONES[Math.floor(v()*TONES.length)]};}
export const avatarSVG=(name,kind,sz,dark=false,font='RHT')=>{const s=avatarStone(name,kind);const fill=dark?s.tone[2]:s.tone[1],txt='#f6f3ec';return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${sz}" height="${sz}" style="display:block"><path d="${s.d}" fill="${fill}"/><text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-family="${font}" font-weight="600" font-size="52" fill="${txt}">${name[0].toUpperCase()}</text></svg>`};
// WCAG contrast check
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
export const cr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
