import {stone} from './stone.mjs';
import {bbox} from './fit.mjs';
export const STONE_COLORS=['#1d1a17','#c2492f','#56656b','#8a6a4f','#6f7a52','#b8ad9c','#1d1a17','#56656b'];
function h32(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return h>>>0}
function rng(seed){let s=seed||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
export function stoneFor(name,{x=50,y=50}={}){const r=rng(h32(name));for(let i=0;i<3;i++)r();const v=()=>r();
  const w=17+v()*16;const hh=28+(33-w)*0.55+v()*4;const asym=(v()-.5)*7;const tb=(v()-.5)*6;
  const st=stone({x,y,rot:(v()-.5)*36,t:hh+tb,b:hh-tb,l:w+asym,r:w-asym,q:[.55+v()*.15,.55+v()*.15,.55+v()*.15,.55+v()*.15],skew:(v()-.5)*7});
  return {d:st.d,st,color:STONE_COLORS[Math.floor(v()*STONE_COLORS.length)]};}
// a row of stones standing on one ground with the brand's fixed gap
export function row(names,{gap=3,base=90}={}){let x=0,out=[];for(const n of names){let s=stoneFor(n);const b=bbox(s.st);s=stoneFor(n,{x:50+(x-b[0]),y:50+(base-b[3])});out.push(s);x+=b[2]-b[0]+gap;}return {stones:out,w:x-gap};}
