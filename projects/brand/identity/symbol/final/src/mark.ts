import {stone,construction} from './stone.ts';
import {compose,center} from './fit.ts';
export const INK='#1d1a17',CLAY='#c2492f',SAND='#f1ece2';
const build=(pa,pb,g,h=78,w=84)=>{let c=compose(pa,pb,{g,base:88});let [A,B]=center(c.pa,c.pb,{h,w});const s=A.t/pa.t;c=compose(pa,pb,{g:g/s,base:88});[A,B]=center(c.pa,c.pb,{h,w});return [stone(A),stone(B)];};
// v0: the first Lean as shown to the owner (boards/04)
export const V0={a:{x:36,y:50,rot:4,t:34,b:30,l:19,r:16,q:[.66,.6,.68,.55],skew:3},b:{x:70,y:50,rot:-31,t:29,b:30,l:15,r:19,q:[.55,.64,.7,.68],skew:-3}};
// final: optical corrections only. Ink: a touch more weight low, crown slightly narrower, the faintest settling face toward clay (r-quadrants fuller).
// Clay: a little shorter and plumper than ink so they differ in character, its left flank fuller where it settles.
export const VF={a:{x:36,y:50,rot:4,t:35,b:30,l:19.5,r:15.5,q:[.64,.66,.7,.54],skew:3.5},b:{x:70,y:50,rot:-32,t:27,b:29,l:15.5,r:19.5,q:[.54,.63,.72,.7],skew:-3}};
export const PAIR={a:{x:36,y:50,rot:16,t:35,b:30,l:18.5,r:15,q:[.64,.66,.7,.54],skew:3},b:{x:65,y:50,rot:-24,t:29,b:29,l:15,r:19,q:[.54,.63,.72,.68],skew:-3}};
export const mk=(P,g=2.6)=>build(P.a,P.b,g);
export const svgOf=(st,cols=[INK,CLAY],size=null,extra='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${size?` width="${size}" height="${size}"`:''}>${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}${extra}</svg>`;
export {construction};
