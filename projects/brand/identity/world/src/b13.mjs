import fs from 'node:fs';import {COL,head,S,lock,icon} from './common.mjs';
const names=['githost','longroom','stet'];
let h=head()+`<div class=bh><h1>Carrying another name</h1><p>The symbol never touches the letters, so a rename changes only the wordmark. That's set in Bricolage Grotesque 600 with tight tracking, and it redraws for any lowercase name in an afternoon. githost.ai keeps it all: the night tile, the step, the saffron.</p></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:0 56px 56px">${names.map(n=>`<div style="display:grid;gap:12px"><div style="background:${COL.paper};border-radius:6px;height:170px;display:grid;place-items:center">${lock(n,'light',58)}</div><div style="background:${COL.night};border-radius:6px;height:170px;display:grid;place-items:center">${lock(n,'dark',58)}</div><div style="background:#fff;border-radius:6px;padding:14px 18px;display:flex;align-items:center;gap:12px;font:500 14px RHT">${icon(32,20)}<span>${n}${n=='githost'?'.ai':n=='longroom'?' · fallback':' · shortlist'}</span></div></div>`).join('')}</div>`;
fs.writeFileSync(process.env.TMPDIR+'/w/b13.html',h);
const {lockup,svgDoc}=await import('./marks.mjs');
const L=lockup('longroom',{top:COL.night,bot:COL.saffron,ink:COL.night});fs.writeFileSync(process.env.TMPDIR+'/w/svg/lockup-longroom-light.svg',svgDoc(L.svg,`0 0 ${L.w.toFixed(1)} ${L.h}`)+'\n');
fs.rmSync(process.env.TMPDIR+'/w/svg/lockup-stead-light.svg',{force:true});
