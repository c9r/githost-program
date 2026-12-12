import {CSS,INK,CLAY,SAND,mark,wordmark,lockup,avatar,appIcon,favicon} from './brand.mjs';
import {known} from './known.mjs';
import {row} from './stones-gen.mjs';
import {lean} from './draw.mjs';
const OV=process.env.OV;
const ktile=(k,sz)=>`<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><clipPath id="k${k[0].replace(/\W/g,'')}${sz}"><path d="M50,0 C88,0 100,12 100,50 C100,88 88,100 50,100 C12,100 0,88 0,50 C0,12 12,0 50,0Z"/></clipPath><g clip-path="url(#k${k[0].replace(/\W/g,'')}${sz})">${k[1]}</g></svg>`;
const av=[['docs-writer',249],['rhea-scout',358],['builder-7',462],['intern-bot',570],['planner',674]];
const st=lean();
const big=(cols,w)=>`<svg viewBox="0 0 100 100" width="${w}" height="${w}">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</svg>`;
const R=row(['ines','builder-7','docs-writer','planner','rhea'],{gap:3});
process.stdout.write(`<!doctype html><meta charset=utf-8><style>${CSS}body{padding:44px 56px}
h1{font:600 34px B;letter-spacing:-.02em;margin:0}.sub{color:#6b645b;margin:6px 0 22px;font-size:16px;max-width:1150px}
.lab{font:600 12px RHT;letter-spacing:.08em;text-transform:uppercase;color:#8a8178;margin:0 0 10px}
.g{display:grid;grid-template-columns:repeat(12,1fr);gap:16px}.p{background:#fbfaf6;border-radius:6px;padding:22px;overflow:hidden}
.shot{position:relative;width:1080px;height:525px;overflow:hidden;border-radius:6px;box-shadow:0 1px 0 #ddd6c8}.shot img{width:1080px;display:block}
.ov{position:absolute;display:flex;align-items:center}
.hero{background:${CLAY};border-radius:8px;position:relative;height:560px;overflow:hidden;color:${INK}}
.nav{display:flex;align-items:center;justify-content:space-between;padding:26px 40px}.nav span{font:500 15px RHT;margin-left:28px}
.hero h2{font:620 92px/0.98 B;letter-spacing:-.035em;margin:56px 0 0 40px;max-width:700px}.hero p{font:19px/1.5 RHT;max-width:520px;margin:22px 0 0 40px}
.btn{display:inline-block;margin:30px 0 0 40px;background:${INK};color:${SAND};font:600 16px RHT;padding:14px 22px;border-radius:999px}.btn2{display:inline-block;margin-left:14px;font:600 16px RHT;color:${INK};padding:14px 6px;border-bottom:2px solid ${INK}}
.hero .art{position:absolute;right:-60px;bottom:-110px}
.phone{background:linear-gradient(160deg,#3b4a52,#20262b);border-radius:30px;padding:30px 22px;display:grid;grid-template-columns:repeat(4,64px);gap:20px 22px;justify-content:center}.phone div{display:flex;flex-direction:column;align-items:center;font-size:11px;color:#eee;gap:5px}
.browser{background:#dedad2;border-radius:10px;overflow:hidden}.tabs{display:flex;padding:8px 8px 0}.tb{display:flex;align-items:center;gap:8px;font-size:13px;padding:9px 12px;width:190px;color:#444}.tb svg{flex-shrink:0}.tb.on{background:#fff;border-radius:8px 8px 0 0;color:#111}.url{background:#fff;padding:9px 14px;font-size:13px;color:#555;display:flex;gap:8px;align-items:center}.url b{font-weight:400;color:#111}
.dk{background:#202124}.dk .tb{color:#bbb}.dk .tb.on,.dk .url{background:#35363a;color:#eee}.dk .url b{color:#fff}
.stick{display:flex;gap:30px;align-items:center;justify-content:center;background:#d9d3c7;border-radius:6px;padding:30px}
.st1{filter:drop-shadow(0 2px 2px rgba(0,0,0,.25)) drop-shadow(0 8px 14px rgba(0,0,0,.15))}
.gh{background:#fff;border:1px solid #d0d7de;border-radius:6px;font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1f2328}.gh .top{padding:10px 16px;border-bottom:1px solid #d0d7de;font-size:13px;font-weight:600}.gh .body{padding:28px 32px}.gh p{font-size:15px;line-height:1.5;margin:16px 0 0}.gh h3{font-size:24px;border-bottom:1px solid #d8dee4;padding-bottom:6px;margin:24px 0 0;font-weight:600}
</style><h1>githost, in use</h1><div class=sub>The identity in the places people will meet it first. In the product, the mark and the stones replace the branch glyph and the letter tiles, and nothing else on the page has to change.</div>
<div class=lab>The app header and avatars, on today’s Overview (real screenshot, header and avatar tiles replaced)</div>
<div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:22px"><div class=shot><img src="${OV}">
<div class=ov style="left:74px;top:7px;width:88px;height:28px;background:#e6e3db">${lockup({h:19})}</div>
${av.map(([n,y])=>`<div class=ov style="left:${(123)*0.75}px;top:${(y-19)*0.75}px;width:${38*.75}px;height:${38*.75}px;background:#fefcfb;justify-content:center">${avatar(n,34)}</div>`).join('')}
</div><div style="display:flex;flex-direction:column;gap:14px;flex:1"><div class=p style="padding:18px"><div class=lab>Home screen</div><div class=phone>${known.slice(0,3).map(k=>`<div>${ktile(k,64)}${k[0]}</div>`).join('')}<div>${appIcon(64)}githost</div>${known.slice(3,7).map(k=>`<div>${ktile(k,64)}${k[0]}</div>`).join('')}</div></div></div></div>
<div class=hero><div class=nav>${lockup({h:34,ink:INK,clay:SAND,markCols:[INK,SAND]})}<div><span>Product</span><span>Docs</span><span>Pricing</span><span>Sign in</span></div></div>
<h2>Room to try.</h2><p>githost is where people and agents do real work together, in the open. Every step is visible, credited to whoever took it, and kept in git, so there’s room to try things, and trust grows from the record.</p><a class=btn>Start a repository</a><a class=btn2>Read the docs</a>
<div class=art>${big([INK,SAND],720)}</div></div>
<div class=g style="margin-top:16px">
<div style="grid-column:span 7;display:flex;flex-direction:column;gap:12px"><div class=lab style="margin:0">Favicon in the tab bar, light and dark</div>
${[false,true].map(dk=>`<div class="browser ${dk?'dk':''}"><div class=tabs>${[[ktile(known[3],16),'Figma'],[favicon(16),'Overview · githost'],[ktile(known[4],16),'Vercel'],[ktile(known[0],16),'Target']].map((t,i)=>`<div class="tb ${i==1?'on':''}">${t[0]}<span>${t[1]}</span></div>`).join('')}</div><div class=url>${favicon(14)}<b>githost.ai</b>/ines/atlas</div></div>`).join('')}
<div class=lab style="margin:14px 0 0">The README’s top, on GitHub</div>
<div class=gh><div class=top>README.md</div><div class=body><div style="background:${CLAY};border-radius:6px;height:150px;display:flex;align-items:center;justify-content:space-between;padding:0 40px;overflow:hidden"><div>${lockup({h:56,ink:INK,clay:SAND,markCols:[INK,SAND]})}</div><svg viewBox="-2 0 ${R.w+4} 100" width="300" style="margin-bottom:-40px">${R.stones.map(t=>`<path d="${t.d}" fill="${[INK,SAND,'#e39a83',INK,SAND][R.stones.indexOf(t)]}"/>`).join('')}</svg></div>
<p><b>githost</b> is where people and agents do real work together, in the open. Every step is visible, credited to whoever took it, and kept in git.</p><p>It runs entirely on Cloudflare: Workers, Durable Objects, R2 and one Rust container. It’s MIT-licensed and yours to run.</p><h3>Getting started</h3></div></div></div>
<div style="grid-column:span 5;display:flex;flex-direction:column;gap:12px"><div class=lab style="margin:0">Stickers</div><div class=stick style="flex:1;flex-wrap:wrap">
<svg class=st1 viewBox="0 0 120 120" width="230"><path d="M60,4 C108,4 116,12 116,60 C116,108 108,116 60,116 C12,116 4,108 4,60 C4,12 12,4 60,4Z" fill="#fff"/><g transform="translate(10 10)">${appIcon(100)}</g></svg>
<svg class=st1 viewBox="0 0 100 100" width="200">${(()=>{const s=lean();return `<g fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round">${s.map(x=>`<path d="${x.d}"/>`).join('')}</g>${s.map((x,i)=>`<path d="${x.d}" fill="${[INK,CLAY][i]}"/>`).join('')}`})()}</svg>
<svg class=st1 viewBox="0 0 200 200" width="210"><circle cx="100" cy="100" r="96" fill="${INK}"/><defs><path id="arc" d="M100,100 m-70,0 a70,70 0 1 1 140,0"/></defs><text font-family="B" font-weight="620" font-size="22" letter-spacing="2" fill="${SAND}"><textPath href="#arc" startOffset="50%" text-anchor="middle">ROOM TO TRY</textPath></text><g transform="translate(56 58) scale(.88)">${lean().map((x,i)=>`<path d="${x.d}" fill="${[SAND,CLAY][i]}"/>`).join('')}</g></svg>
</div></div></div>`);
