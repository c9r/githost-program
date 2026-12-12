import {stone} from './stone.mjs';import {bbox} from './fit.mjs';
function rng(seed){let s=seed||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// a field of found stones, standing in loose rows with the brand gap; each stone drawn to the mark's rules
export function field({cols=10,rows=3,w=1000,seed=7,palette=['#1d1a17','#f1ece2'],gap=3,scale=1,accentEvery=0,accent='#c2492f'}={}){const r=rng(seed);let out='';let y=0;
  for(let j=0;j<rows;j++){let x=0;const base=y+100*scale;let i=0;while(x<w){const ww=14+r()*12,hh=24+r()*14;const p={x:0,y:0,rot:(r()-.5)*40,t:hh,b:hh-2+r()*4,l:ww+(r()-.5)*4,r:ww+(r()-.5)*4,q:[.55+r()*.15,.55+r()*.15,.6+r()*.12,.55+r()*.15],skew:(r()-.5)*6};
    for(const k of ['t','b','l','r','skew'])p[k]*=scale;const b=bbox(stone(p));p.x=x-b[0];p.y=base-b[3];const s=stone(p);const c=accentEvery&&(i%accentEvery==accentEvery-1)?accent:palette[Math.floor(r()*palette.length)];out+=`<path d="${s.d}" fill="${c}"/>`;x+=b[2]-b[0]+gap*scale;i++;}
    y+=110*scale;}
  return {svg:out,h:y};}
// stones resting on a ground line: every stone whole, standing upright-ish, the brand gap between them.
// returns paths in pixel units with the ground at y=0 (stones extend to negative y), fitted inside [x0,x1].
export function ground({x0=0,x1=800,h=64,seed=7,palette=['#1d1a17','#d9d2c6'],accentAt=-1,accent='#c2492f',gapK=.09}={}){const r=rng(seed);const items=[];let x=x0;let i=0;
  for(;;){const s=h/60*(.72+r()*.5);const k=r();let hh,ww;if(k<.28){hh=(15+r()*4)*s;ww=(25+r()*6)*s}else if(k<.55){hh=(21+r()*4)*s;ww=(19+r()*4)*s}else{hh=(26+r()*7)*s;ww=(16+r()*5)*s}const p={x:0,y:0,rot:(r()-.5)*16,t:hh,b:hh*(.92+r()*.1),l:ww*(.94+r()*.12),r:ww*(.94+r()*.12),q:[.58+r()*.12,.58+r()*.12,.62+r()*.1,.58+r()*.12],skew:(r()-.5)*5};
    const b=bbox(stone(p));const w=b[2]-b[0];if(x+w>x1)break;p.x=x-b[0];p.y=-b[3];items.push({p,w,c:i===accentAt?accent:palette[Math.floor(r()*palette.length)]});x+=w+gapK*w;i++;}
  // spread the leftover evenly so the row ends exactly at x1
  const used=x-x0-(items.length?gapK*items[items.length-1].w:0),extra=(x1-x0-used)/Math.max(1,items.length-1);
  return items.map((it,k)=>{it.p.x+=k*extra;return `<path d="${stone(it.p).d}" fill="${it.c}"/>`}).join('');}
// the mark scaled to size px and stood on the ground line (y=0), its right edge at xr
export function standMark(st,size,xr,cols){const s=size/100;const bs=st.map(x=>bbox(x));const bot=Math.max(...bs.map(b=>b[3])),right=Math.max(...bs.map(b=>b[2]));
  return `<g transform="translate(${xr-right*s} ${-bot*s}) scale(${s})">${st.map((x,i)=>`<path d="${x.d}" fill="${cols[i]}"/>`).join('')}</g>`;}
