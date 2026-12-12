import {lockupB} from './lock2.mjs';import {mk,VF,INK,CLAY,SAND} from './mark.mjs';import {field} from './pattern.mjs';
const T=process.env.TOOLS+'/node_modules/';const mobile=process.argv[2]==='m';
const st=mk(VF);const art=w=>`<svg viewBox="0 0 100 100" width="${w}" height="${w}">${st.map((s,i)=>`<path d="${s.d}" fill="${[INK,SAND][i]}"/>`).join('')}</svg>`;
const fld=field({rows:1,w:mobile?420:1500,seed:11,palette:['#1d1a17','#e9c9bd','#f1ece2','#9a3a24'],scale:mobile?.7:.9});
const FF=`@font-face{font-family:HG;font-weight:600;src:url(${T}@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff2)}@font-face{font-family:HG;font-weight:500;src:url(${T}@fontsource/host-grotesk/files/host-grotesk-latin-500-normal.woff2)}@font-face{font-family:RHT;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}@font-face{font-family:RHT;font-weight:600;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}`;
const sub='githost is where people and agents do real work together, in the open. Every step is credited to whoever took it and kept in git, so any change can be undone, and trust grows from what you can see.';
process.stdout.write(`<!doctype html><meta charset=utf-8><style>${FF}*{box-sizing:border-box}body{margin:0;background:${CLAY};color:${INK};font-family:RHT;overflow:hidden;position:relative;height:100vh}
nav{display:flex;align-items:center;justify-content:space-between;padding:${mobile?'22px 22px':'30px 64px'}}nav .l a{font:500 15px RHT;margin-left:30px;color:${INK};text-decoration:none}
h1{font:600 ${mobile?'54px/1':'104px/.98'} HG;letter-spacing:-.035em;margin:${mobile?'40px 22px 0':'72px 64px 0'};max-width:${mobile?'360px':'820px'}}
p{font:${mobile?'17px/1.5':'20px/1.55'} RHT;max-width:${mobile?'340px':'560px'};margin:${mobile?'22px 22px 0':'28px 64px 0'};color:#2a1c16}
.cta{margin:${mobile?'28px 22px':'36px 64px'};display:flex;gap:20px;align-items:center}.b1{background:${INK};color:${SAND};font:600 16px RHT;padding:15px 24px;border-radius:999px}.b2{font:600 16px RHT;border-bottom:2px solid ${INK};padding:4px 2px}
.art{position:absolute;${mobile?'right:-150px;bottom:40px':'right:-40px;bottom:30px'}}.fld{position:absolute;left:0;bottom:-${mobile?20:28}px;opacity:1}
</style><nav>${lockupB('host',{h:mobile?24:30,stones:[INK,SAND],tittle:INK})}${mobile?`<svg width="24" height="24" viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18" stroke="${INK}" stroke-width="2"/></svg>`:`<div class=l><a>Product</a><a>Docs</a><a>Pricing</a><a>Sign in</a></div>`}</nav>
<h1>Room to try. A record to trust.</h1><p>${sub}</p><div class=cta><span class=b1>Get started</span><span class=b2>Read the docs</span></div>
${mobile?'':`<div class=art>${art(640)}</div>`}<svg class=fld viewBox="0 0 ${mobile?420:1500} 100" width="${mobile?420:1500}" height="${mobile?100:100}">${fld.svg}</svg>`);
