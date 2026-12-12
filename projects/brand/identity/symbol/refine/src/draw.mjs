import {stone,construction} from './stone.mjs';
import {compose,center} from './fit.mjs';
export const INK='#1d1a17', CLAY='#c2492f';
const build=(pa,pb,g,h=80)=>{let c=compose(pa,pb,{g,base:88});let [A,B,m]=center(c.pa,c.pb,{h});const s=A.t/pa.t;c=compose(pa,pb,{g:g/s,base:88});[A,B]=center(c.pa,c.pb,{h});return [stone(A),stone(B),A,B];};
// P2 "the lean": two different stones, ink nearly upright, clay leaning its crown onto ink's shoulder
export const leanP={a:{x:36,y:50,rot:4,t:34,b:30,l:19,r:16,q:[.66,.6,.68,.55],skew:3},b:{x:70,y:50,rot:-31,t:29,b:30,l:15,r:19,q:[.55,.64,.7,.68],skew:-3}};
export const pairP={a:{x:36,y:50,rot:22,t:36,b:28,l:18,r:13,q:[.6,.7,.64,.55],skew:2},b:{x:64,y:50,rot:-26,t:32,b:28,l:14,r:18,q:[.56,.64,.7,.64],skew:-2}};
export const lean=(g=2.6)=>build(leanP.a,leanP.b,g).slice(0,2);
export const pair=(g=2.6)=>build(pairP.a,pairP.b,g).slice(0,2);
export const svg=(stones,{size=100,cols=[INK,CLAY],bg=null,cons=false,vb='0 0 100 100'}={})=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}">${bg?`<rect width="100" height="100" fill="${bg}"/>`:''}${stones.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}${cons?stones.map(s=>construction(s)).join(''):''}</svg>`;
// stepped disc: two half discs, ink and clay, the clay half stepped up
export const step=(g=5,off=12,r=33)=>{const L=50-g/2,R=50+g/2,cy=50;return [{d:`M${L},${cy+off/2-r}A${r},${r} 0 0 0 ${L},${cy+off/2+r}Z`},{d:`M${R},${cy-off/2-r}A${r},${r} 0 0 1 ${R},${cy-off/2+r}Z`}];};
// Round 2 refine: unlike stones. Ink: a broad standing slab, flat base, flat face toward clay. Clay: rounder, shorter, leaning harder, flat face where it settles.
export const lean2P={a:{x:36,y:50,rot:3,t:33,b:27,l:21,r:17,q:[.62,.8,.82,.6],skew:4},b:{x:70,y:50,rot:-40,t:23,b:24,l:20,r:24,q:[.58,.6,.8,.78],skew:-3}};
export const lean2=(g=2.6)=>{let c=compose(lean2P.a,lean2P.b,{g,base:88});let [A,B]=center(c.pa,c.pb,{h:76});const s=A.t/lean2P.a.t;c=compose(lean2P.a,lean2P.b,{g:g/s,base:88});[A,B]=center(c.pa,c.pb,{h:76});return [stone(A),stone(B)];};
