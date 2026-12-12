import {stone} from './stone.mjs';import {bbox} from './fit.mjs';
function rng(seed){let s=seed||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// a field of found stones, standing in loose rows with the brand gap; each stone drawn to the mark's rules
export function field({cols=10,rows=3,w=1000,seed=7,palette=['#1d1a17','#f1ece2'],gap=3,scale=1,accentEvery=0,accent='#c2492f'}={}){const r=rng(seed);let out='';let y=0;
  for(let j=0;j<rows;j++){let x=0;const base=y+100*scale;let i=0;while(x<w){const ww=14+r()*12,hh=24+r()*14;const p={x:0,y:0,rot:(r()-.5)*40,t:hh,b:hh-2+r()*4,l:ww+(r()-.5)*4,r:ww+(r()-.5)*4,q:[.55+r()*.15,.55+r()*.15,.6+r()*.12,.55+r()*.15],skew:(r()-.5)*6};
    for(const k of ['t','b','l','r','skew'])p[k]*=scale;const b=bbox(stone(p));p.x=x-b[0];p.y=base-b[3];const s=stone(p);const c=accentEvery&&(i%accentEvery==accentEvery-1)?accent:palette[Math.floor(r()*palette.length)];out+=`<path d="${s.d}" fill="${c}"/>`;x+=b[2]-b[0]+gap*scale;i++;}
    y+=110*scale;}
  return {svg:out,h:y};}
