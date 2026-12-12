import {lockupB} from './lock2.mjs';import {mk,VF,INK,CLAY,SAND} from './mark.mjs';import {ground,standMark} from './pattern.mjs';import {bbox} from './fit.mjs';
const T=process.env.TOOLS+'/node_modules/';const [,,mode='paper',dev='d']=process.argv;const mobile=dev==='m',dark=mode==='ink';
const C=dark?{bg:'#151311',ink:'#ece8e1',sub:'#c9c2b8',st:['#ece8e1','#d0573c'],btn:['#ece8e1','#151311'],fld:['#2a2622','#3a3430','#4a433d','#5a524a']}:{bg:'#f4f1ea',ink:INK,sub:'#4a443d',st:[INK,CLAY],btn:[INK,'#f4f1ea'],fld:['#1d1a17','#d9d2c6','#b8ad9c','#8a8178','#d9d2c6']};
const st=mk(VF);const art=w=>`<svg viewBox="0 0 100 100" width="${w}" height="${w}">${st.map((s,i)=>`<path d="${s.d}" fill="${C.st[i]}"/>`).join('')}</svg>`;
const W=mobile?390:1440,H=mobile?844:860;
const G=mobile?{y:H-40,size:210,xr:W-22,x0:22,h:42,acc:-1}:{y:H-64,size:600,xr:W-56,x0:64,h:72,acc:3};
const markW=(()=>{const bs=st.map(x=>bbox(x));return (Math.max(...bs.map(b=>b[2]))-Math.min(...bs.map(b=>b[0])))*G.size/100})();
const row=ground({x0:G.x0,x1:G.xr-markW-G.h*.9,h:G.h,seed:mobile?5:11,palette:C.fld,accentAt:G.acc,accent:C.st[1]});
const V=mobile?240:560,B=H-G.y,zone=mobile?Math.round(G.size*.72)+B+28:Math.round(G.h*1.3)+B+44;
const scene=`<div class=gr style="height:${zone}px"><svg viewBox="0 ${-V} ${W} ${V+B}" width="${W}" height="${V+B}"><line x1="0" x2="${W}" y1="0.5" y2="0.5" stroke="${C.ink}" stroke-opacity=".22"/>${row}${standMark(st,G.size,G.xr,C.st)}</svg></div>`;
const FF=`@font-face{font-family:HG;font-weight:600;src:url(${T}@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff2)}@font-face{font-family:RHT;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}@font-face{font-family:RHM;src:url(${T}@fontsource/red-hat-mono/files/red-hat-mono-latin-400-normal.woff2)}@font-face{font-family:RHT;font-weight:600;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}`;
const sub=process.env.SUB||'githost is where people and agents do real work together, in the open. Every step is credited to whoever took it and kept in git, so any change can be undone, and trust grows from what you can see.';
const lock=lockupB('host',{h:mobile?22:28,gapStone:.75,ink:C.ink,stones:C.st,tittle:C.st[1]});
process.stdout.write(`<!doctype html><meta charset=utf-8><style>${FF}*{box-sizing:border-box}body{margin:0;background:${C.bg};color:${C.ink};font-family:RHT;overflow:hidden;width:${W}px}.hero{position:relative;min-height:${H}px;display:flex;flex-direction:column}
nav{display:flex;align-items:center;justify-content:space-between;padding:${mobile?'22px':'30px 64px'}}nav a{font:500 15px RHT;margin-left:30px;color:${C.ink}}
h1{font:600 ${mobile?'52px/1.0':'104px/.97'} HG;letter-spacing:-.035em;margin:${mobile?'34px 22px 0':'78px 64px 0'};max-width:${mobile?'346px':(process.env.H1W||'780px')};text-wrap:balance}code{font:.92em RHM;letter-spacing:-.01em}
.hero>p{font:${mobile?'17px/1.5':'20px/1.55'} RHT;max-width:${mobile?'340px':'540px'};margin:${mobile?'22px 22px 0':'30px 64px 0'};color:${C.sub}}
.cta{margin:${mobile?'26px 22px':'36px 64px'};display:flex;gap:22px;align-items:center}.b1{background:${C.btn[0]};color:${C.btn[1]};font:600 16px RHT;padding:15px 24px;border-radius:0}.b2{font:600 16px RHT;border-bottom:2px solid ${C.ink};padding:4px 2px}
.gr{margin-top:auto;position:relative;flex:none}.gr svg{position:absolute;left:0;bottom:0;pointer-events:none}.cta{flex:none}
</style><section class=hero><nav>${lock}${mobile?`<svg width="24" height="24" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18" stroke="${C.ink}" stroke-width="2"/></svg>`:`<div><a>Product</a><a>Docs</a><a>Pricing</a><a>Sign in</a></div>`}</nav>
<h1>${process.env.H1||'Room to try.<br>A record to trust.'}</h1><p>${sub}</p><div class=cta><span class=b1>Get started</span><span class=b2>Read the docs</span></div>
${scene}</section>${process.env.EXTRA||''}`);
