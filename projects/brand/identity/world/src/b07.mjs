import fs from 'node:fs';import {COL,MASTER,SMALL,VB,mark,head,S,markSvg,icon,lock} from './common.mjs';
const r=29,cx=50,cy=50;
const cons=`<circle cx="50" cy="50" r="29" fill="none" stroke="#5A6290" stroke-width=".25" stroke-dasharray="1 1"/>
<line x1="4" x2="96" y1="42" y2="42" stroke="#5A6290" stroke-width=".2"/><line x1="50" x2="50" y1="14" y2="86" stroke="#5A6290" stroke-width=".2"/>
<line x1="38" x2="38" y1="16" y2="24" stroke="${COL.amber}" stroke-width=".3"/><line x1="50" x2="50" y1="16" y2="24" stroke="${COL.amber}" stroke-width=".3"/>
<text x="44" y="15" font-size="2.4" text-anchor="middle" fill="${COL.amber}" font-family="RHT">step ½</text>
<text x="97" y="41" font-size="2.4" text-anchor="end" fill="#5A6290" font-family="RHT">cut, 0.28 r above center</text>`;
const ladder=(bg,top)=>[256,128,64,32,24,16].map(h=>`<div style="display:flex;flex-direction:column;align-items:center;gap:8px">${markSvg(top,COL.saffron,h*0.62,h<=24?SMALL:undefined)}<span class=cap style="color:${bg==COL.night?COL.haze:'#5A6290'}">${h}px box</span></div>`).join('');
let h=head(`.top{display:grid;grid-template-columns:900px 1fr;gap:16px;padding:0 56px}.p{background:${COL.paper};border-radius:6px;display:flex;align-items:center;justify-content:center}
.lad{display:flex;align-items:flex-end;gap:44px;padding:36px 40px;border-radius:6px;margin:16px 56px 0}.row{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:16px 56px 56px}.row>div{height:190px;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}`)+
`<div class=bh><h1>The mark: the slide</h1><p>One disk, cut once above its middle, its halves stepped apart. Night over saffron: a sun at the horizon, in the moment it moves. Drawn from four numbers: the disk, a cut 0.28 r above center, a gap of 0.086 r, a step of 0.83 r. Below 32px the gap and step open up so the cut never closes.</p></div>
<div class=top><div class=p style="height:620px">${S(mark(COL.night,COL.saffron)+'','9 19 84 62',760,561)}</div>
<div class=p style="height:620px;flex-direction:column;gap:20px">${S(cons+`<g opacity=".92">${mark(COL.night,COL.saffron)}</g>`,'0 8 100 84',560,470)}<span class=cap>construction · ghost of the whole disk</span></div></div>
<div class=lad style="background:${COL.paper}">${ladder(COL.paper,COL.night)}<div style="margin-left:auto;display:flex;gap:18px;align-items:flex-end">${icon(120)}${icon(60)}${icon(32,20)}${icon(16,20)}</div></div>
<div class=lad style="background:${COL.night}">${ladder(COL.night,COL.paper)}<div style="margin-left:auto">${lock('githost','dark',64)}</div></div>
<div class=row><div style="background:${COL.paper}">${markSvg(COL.night,COL.night,90)}<span class=cap>one color, night</span></div><div style="background:${COL.night}">${markSvg(COL.saffron,COL.saffron,90)}<span class=cap style="color:${COL.haze}">one color, saffron</span></div><div style="background:${COL.saffron}">${markSvg(COL.night,COL.paper,90)}<span class=cap style="color:${COL.night}">on saffron</span></div><div style="background:#fff">${lock('githost','light',62)}<span class=cap>lockup</span></div></div>`;
fs.writeFileSync(process.env.TMPDIR+'/w/b07.html',h);
