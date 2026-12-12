import {lockupB} from './lock2.mjs';import {mk,VF,INK,CLAY,SAND} from './mark.mjs';import {field} from './pattern.mjs';
const T=process.env.TOOLS+'/node_modules/';const [,,mode='paper',dev='d']=process.argv;const mobile=dev==='m',dark=mode==='ink';
const C=dark?{bg:'#151311',ink:'#ece8e1',sub:'#c9c2b8',st:['#ece8e1','#d0573c'],btn:['#ece8e1','#151311'],fld:['#2a2622','#3a3430','#4a433d','#5a524a']}:{bg:'#f4f1ea',ink:INK,sub:'#4a443d',st:[INK,CLAY],btn:[INK,'#f4f1ea'],fld:['#1d1a17','#d9d2c6','#b8ad9c','#8a8178','#d9d2c6']};
const st=mk(VF);const art=w=>`<svg viewBox="0 0 100 100" width="${w}" height="${w}">${st.map((s,i)=>`<path d="${s.d}" fill="${C.st[i]}"/>`).join('')}</svg>`;
const W=mobile?390:1440,H=mobile?844:860;
const fld=field({rows:1,w:W+60,seed:11,palette:C.fld,scale:mobile?.55:.7,accentEvery:11,accent:C.st[1]});
const FF=`@font-face{font-family:HG;font-weight:600;src:url(${T}@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff2)}@font-face{font-family:RHT;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}@font-face{font-family:RHT;font-weight:600;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}`;
const sub='githost is where people and agents do real work together, in the open. Every step is credited to whoever took it and kept in git, so any change can be undone, and trust grows from what you can see.';
const lock=lockupB('host',{h:mobile?22:28,gapStone:.75,ink:C.ink,stones:C.st,tittle:C.st[1]});
process.stdout.write(`<!doctype html><meta charset=utf-8><style>${FF}*{box-sizing:border-box}body{margin:0;background:${C.bg};color:${C.ink};font-family:RHT;overflow:hidden;position:relative;width:${W}px;height:${H}px}
nav{display:flex;align-items:center;justify-content:space-between;padding:${mobile?'22px':'30px 64px'}}nav a{font:500 15px RHT;margin-left:30px;color:${C.ink}}
h1{font:600 ${mobile?'52px/1.0':'104px/.97'} HG;letter-spacing:-.035em;margin:${mobile?'34px 22px 0':'78px 64px 0'};max-width:${mobile?'340px':'760px'}}
p{font:${mobile?'17px/1.5':'20px/1.55'} RHT;max-width:${mobile?'340px':'540px'};margin:${mobile?'22px 22px 0':'30px 64px 0'};color:${C.sub}}
.cta{margin:${mobile?'26px 22px':'36px 64px'};display:flex;gap:22px;align-items:center}.b1{background:${C.btn[0]};color:${C.btn[1]};font:600 16px RHT;padding:15px 24px;border-radius:999px}.b2{font:600 16px RHT;border-bottom:2px solid ${C.ink};padding:4px 2px}
.art{position:absolute;${mobile?'right:-120px;top:520px':'right:40px;top:150px'}}.fld{position:absolute;left:-20px;bottom:${mobile?-14:-18}px}
</style><nav>${lock}${mobile?`<svg width="24" height="24" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18" stroke="${C.ink}" stroke-width="2"/></svg>`:`<div><a>Product</a><a>Docs</a><a>Pricing</a><a>Sign in</a></div>`}</nav>
<h1>Room to try.<br>A record to trust.</h1><p>${sub}</p><div class=cta><span class=b1>Get started</span><span class=b2>Read the docs</span></div>
<div class=art>${art(mobile?300:600)}</div><svg class=fld viewBox="0 0 ${W+60} 100" width="${W+60}" height="100">${fld.svg}</svg>`);
