import fs from 'node:fs';import {COL,head,S} from './common.mjs';
import {word as W} from './marks.mjs';
const sailD='M18 82V50A32 32 0 0 1 50 18V50A32 32 0 0 0 82 82Z';
const sail=(c)=>`<path d="${sailD}" fill="${c}"/>`;
const sv=(c,h)=>S(sail(c),'16 16 68 68',h,h);
const tile=(bg,fg,sz,r=22.5)=>S(`<rect width="100" height="100" rx="${r}" fill="${bg}"/><g transform="translate(50 50) scale(.62) translate(-50 -50)">${sail(fg)}</g>`,'0 0 100 100',sz,sz);
const word=(t,size,fill)=>{const w=W(t,size,0,size*0.8,fill);return S(w.d,`0 0 ${w.w.toFixed(1)} ${size}`,w.w.toFixed(1),size)};
const lock=(c,ink,h)=>`<span style="display:inline-flex;align-items:center;gap:${h*0.3}px">${sv(c,h*0.78)}${word('githost',h,ink)}</span>`;
const Y=COL.saffron,N=COL.night,P=COL.paper;
const cons=`<rect x="18" y="18" width="64" height="64" fill="none" stroke="#5A6290" stroke-width=".3" stroke-dasharray="1 1"/><circle cx="50" cy="50" r="32" fill="none" stroke="#5A6290" stroke-width=".3" stroke-dasharray="1 1"/><circle cx="82" cy="50" r="32" fill="none" stroke="#8C5800" stroke-width=".3" stroke-dasharray="1 1"/>`;
let h=head(`.g{display:grid;gap:16px;padding:0 56px}.c{border-radius:6px;padding:26px;position:relative;overflow:hidden}`)+
`<div class=bh><h1>The alternate: the sail, in saffron day</h1><p>A quarter disk that sweeps into its own hollow, like a sail filling or a door swinging open. It's drawn from two circles of one radius and nothing else. Its world turns the first one over: saffron is the ground, and night is the ink. It's louder and more graphic, and closer to a poster than to dusk. I keep it as the alternate because it's ownable and holds at any size, but it says less than the slide: it has energy and no story. And at size its sharp tail can read as a fin.</div>
<div class=g style="grid-template-columns:620px 1fr 1fr">
<div class=c style="background:${Y};height:520px;display:flex;align-items:center;justify-content:center">${sv(N,400)}</div>
<div class=c style="background:${P};height:520px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">${S(cons+sail(N+'DD'),'0 0 100 100',360,360)}<span class=cap>two circles, one radius</span></div>
<div class=c style="background:${N};height:520px;display:flex;flex-direction:column;justify-content:space-between">
<div style="display:flex;gap:14px;align-items:flex-end">${tile(Y,N,96)}${tile(Y,N,48)}${tile(Y,N,32,20)}${tile(Y,N,16,20)}</div>
<div style="display:flex;gap:30px;align-items:flex-end">${[128,64,32,16].map(s=>sv(Y,s)).join('')}</div>
<div>${lock(Y,P,48)}</div></div></div>
<div class=g style="grid-template-columns:1.6fr 1fr;margin-top:16px">
<div class=c style="background:${Y};height:440px;color:${N}"><div style="display:flex;align-items:center;gap:26px;font:500 15px RHT">${lock(N,N,26)}<span style="margin-left:24px">Product</span><span>Docs</span><span>Pricing</span></div>
<div style="font:700 64px/1 Brico;letter-spacing:-.035em;margin-top:70px;max-width:500px">Room to try things. Trust in what lands.</div>
<div style="display:flex;gap:12px;margin-top:30px;font:600 15px RHT"><span style="background:${N};color:${P};padding:12px 20px;border-radius:8px">Get started</span><span style="border:1.5px solid ${N};padding:11px 20px;border-radius:8px">Read the docs</span></div>
<div style="position:absolute;right:-30px;bottom:-110px">${sv(N,380)}</div></div>
<div style="display:grid;gap:16px"><div class=c style="background:#fff;padding:0;border:1px solid ${COL.line}"><div style="display:flex;align-items:center;gap:20px;padding:0 18px;height:52px;border-bottom:1px solid ${COL.line};font:500 13px RHT">${lock(N,N,20)}<span style="border-bottom:3px solid ${Y};padding:15px 0 13px">Overview</span><span>Repositories</span><span>Agents</span></div><div style="padding:14px 18px;font:640 24px Brico">Overview</div></div>
<div class=c style="background:${N};padding:0"><div style="display:flex;align-items:center;gap:20px;padding:0 18px;height:52px;border-bottom:1px solid #2E3770;font:500 13px RHT;color:${P}">${lock(Y,P,20)}<span style="border-bottom:3px solid ${Y};padding:15px 0 13px">Overview</span><span>Repositories</span><span>Agents</span></div><div style="padding:14px 18px;font:640 24px Brico;color:${P}">Overview</div></div>
<div class=c style="background:#B9B4AA;height:150px;display:flex;align-items:center;gap:30px;padding-left:36px"><div style="transform:rotate(-8deg);filter:drop-shadow(0 4px 6px #0004);background:#fff;border-radius:22px;padding:6px">${tile(Y,N,104)}</div><div style="transform:rotate(5deg);filter:drop-shadow(0 4px 6px #0004);background:#fff;border-radius:99px;padding:6px"><div style="background:${N};border-radius:99px;padding:12px 22px">${lock(Y,P,30)}</div></div></div></div></div>
<div style="height:56px"></div>`;
fs.writeFileSync(process.env.TMPDIR+'/w/b12.html',h);
fs.writeFileSync(process.env.TMPDIR+'/w/svg/alt-sail-mark.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 16 68 68">${sail(N)}</svg>\n`);
fs.writeFileSync(process.env.TMPDIR+'/w/svg/alt-sail-app-icon.svg',tile(Y,N,'','').replace(/ width="" height=""/,'')+'\n');
