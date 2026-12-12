import fs from 'node:fs';import {fav16,svg16,pix16} from './fav.mjs';
const B=(n)=>({
 GitHub:`<rect width="16" height="16" rx="8" fill="#1F2328"/><circle cx="8" cy="8" r="4.2" fill="#fff"/>`,
 Linear:`<rect width="16" height="16" rx="3.5" fill="#5E6AD2"/><circle cx="8" cy="8" r="4.5" fill="none" stroke="#fff" stroke-width="1.6"/>`,
 Figma:`<circle cx="6" cy="3.5" r="2.5" fill="#F24E1E"/><circle cx="10" cy="3.5" r="2.5" fill="#FF7262"/><circle cx="6" cy="8" r="2.5" fill="#A259FF"/><circle cx="10" cy="8" r="2.5" fill="#1ABCFE"/><circle cx="6" cy="12.5" r="2.5" fill="#0ACF83"/>`,
 Notion:`<rect x="1.5" y="1.5" width="13" height="13" rx="2" fill="#fff" stroke="#000" stroke-width="1.2"/><text x="8" y="12" font-size="10" font-family="Georgia" font-weight="700" text-anchor="middle">N</text>`,
 Gmail:`<rect x="1" y="3" width="14" height="10" rx="1.5" fill="#fff"/><path d="M1.5 4L8 9L14.5 4" stroke="#EA4335" stroke-width="1.6" fill="none"/>`,
}[n]);
const kinds=[['pix','pixel-drawn, 1px gap'],['gap','current small drawing, 0.9px gap'],['joined','gapless two-tone'],['notch','gapless, one color: the notched step']];
const strip=(dark,kind)=>{const bar=dark?'#1F1F23':'#DEE1E6',act=dark?'#35363A':'#fff',tx=dark?'#E8EAED':'#1F1F1F';
 const L=[['GitHub','Pull requests · GitHub'],['Linear','Inbox · Linear'],['us','Match queries… · githost'],['Figma','Hero – Figma'],['Notion','Roadmap'],['Gmail','Inbox (3)']];
 return `<div style="background:${bar};padding:6px 8px 0;display:flex;gap:1px;width:1080px">${L.map(([n,t],i)=>`<div style="background:${i==2?act:'transparent'};border-radius:8px 8px 0 0;padding:8px 12px;display:flex;gap:8px;align-items:center;width:178px;font:12px system-ui;color:${tx};white-space:nowrap;overflow:hidden">${svg16(n=='us'?(kind=='pix'?pix16():fav16(kind)):B(n),16)}<span>${t}</span></div>`).join('')}</div>`};
let h=`<!doctype html><body style="margin:0;background:#fff">`;
for(const [k] of kinds)for(const d of [false,true])h+=`<div id="${k}-${d}" style="margin:0 0 10px">${strip(d,k)}</div>`;
fs.writeFileSync('tabs.html',h);
