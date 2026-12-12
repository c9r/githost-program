import fs from 'node:fs';import {svg,R,C} from './lib.mjs';import {slide} from './slide.mjs';
const N='#141A36',D='#232B5C',Y='#F7B21B',CR='#F4EEE3',P='#F7F3EA';
const v=[
 ['S2 (was)',{c:0,g:5,s:16,r:31}],['thin, wider',{c:0,g:2.5,s:22,r:29}],['wider still',{c:0,g:2.5,s:30,r:27}],
 ['cut high',{c:-9,g:2.5,s:22,r:30}],['cut higher',{c:-14,g:2.5,s:22,r:30}],['cut low',{c:9,g:2.5,s:22,r:30}],
 ['high, wide',{c:-9,g:2.5,s:30,r:28}],['hairline',{c:-6,g:1.6,s:24,r:30}],
 ['ghost',{c:-6,g:2.5,s:26,r:29,ghost:D}],['ghost high',{c:-12,g:2.5,s:28,r:29,ghost:D}],
];
let cells=[];
for(const [n,o] of v){cells.push([n,slide({...o,top:Y,bot:Y}),N]);}
const two=[['dusk two-tone',{c:-6,g:2.5,s:26,r:29}],['dusk high',{c:-12,g:2.5,s:28,r:29}],['dusk wide',{c:-6,g:2.5,s:32,r:27}]];
for(const [n,o] of two){cells.push([n+' (light)',slide({...o,top:N,bot:Y}),P]);}
for(const [n,o] of two){cells.push([n+' (dark)',slide({...o,top:CR,bot:Y}),N]);}
for(const [n,o] of two){cells.push([n+' tile',R(8,8,84,84,20,N)+slide({...o,r:o.r*.82,s:o.s*.82,c:o.c*.82,top:CR,bot:Y}),'#EDEBE6']);}
cells.push(['tile saffron',R(8,8,84,84,20,Y)+slide({c:-6*.82,g:2.5,s:26*.82,r:29*.82,top:N,bot:CR}),'#EDEBE6']);
cells.push(['tile night/sun',R(8,8,84,84,20,N)+slide({c:-5,g:2.5,s:22,r:24,top:N,bot:Y,ghost:null})+slide({c:-5,g:2.5,s:22,r:24,top:'#3A4580',bot:Y}),'#EDEBE6']);
let html=`<!doctype html><meta charset=utf-8><style>body{margin:0;background:#EDEBE6;font:13px sans-serif;width:1600px}
h1{font:600 26px sans-serif;margin:32px 48px 6px}p{margin:0 48px 16px;color:#555}.grid{display:grid;grid-template-columns:repeat(9,1fr);gap:8px;margin:0 48px}
.cell{height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;border-radius:4px}
.cell span{position:absolute;left:7px;top:5px;font-size:10px;opacity:.6}.t{display:flex;gap:8px;align-items:center;margin-top:6px}</style>
<h1>Exploration 6 · one disk, moved</h1><p>Thinner cut and a bigger step, so it reads as one disk moved and not as two halves (a burger) or a letter (an e). Off-center cuts, a ghost of where it started, and dusk two-tone.</p><div class=grid>`;
for(const [n,m,bg] of cells){const dark=bg==N;html+=`<div class=cell style="background:${bg};color:${dark?'#fff':'#000'}"><span>${n}</span>${svg(m,100)}<div class=t>${svg(m,16)}${svg(m,24)}${svg(m,32)}</div></div>`}
fs.writeFileSync(process.env.TMPDIR+'/w/sheet6.html',html+'</div>');
