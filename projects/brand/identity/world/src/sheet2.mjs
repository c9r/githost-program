import fs from 'node:fs';
import {arc,arcTo,pt,S,P,C,R,G,svg} from './lib.mjs';
// A: open ring + guest. params: gap center angle g, half-gap h, ring r, stroke w, dot r d, dot radial offset o
const ring=({g=0,h=36,r=27,w=16,d=7.5,o=0,cap='round',f,a,dot='c'})=>{
  const s=S(arc(50,50,r,g+h,g+360-h),f,w,cap); const [x,y]=pt(50,50,r+o,g);
  return s+(dot=='c'?C(x,y,d,a):dot=='s'?R(x-d,y-d,2*d,2*d,d*.25,a):'');};
const N='#141A36',Y='#F7B21B',K='#16130F',CR='#F4EEE3';
const rowA=[
 ring({f:Y,a:CR}), ring({g:-45,f:Y,a:CR}), ring({h:30,d:6,f:Y,a:CR}), ring({h:44,d:10,f:Y,a:Y}),
 ring({cap:'butt',h:40,f:Y,a:CR}), ring({w:20,r:25,h:42,d:9,f:Y,a:Y}), ring({o:-6,d:6,f:Y,a:CR}), ring({dot:'s',d:7,f:Y,a:CR}),
 ring({g:-90,f:Y,a:CR}), ring({w:11,r:29,h:30,d:5.5,f:Y,a:CR})];
const rowA2=[[N,Y,CR],[K,Y,Y],[CR,N,Y],[Y,N,N],[CR,'#E0442B',N],['#0E3B43',Y,CR],['#F4EEE3','#1F2AA8','#F7B21B'],['#1B1B1B','#FF5B3A','#FFF'],['#ECE6FF','#3B2AD9','#FF9D2E'],['#F7B21B',N,CR]]
 .map(([bg,f,a])=>({bg,m:ring({h:40,d:8.5,f,a})}));
// B: loop in the line
const loop=({r=12,w=9,y=62,cx=50,len=42,up=1,f,a,end=''})=>{const top=y-up*2*r;
 return S(`M${cx-len} ${y}H${cx+ r*0.0}A${r} ${r} 0 1 ${up>0?0:1} ${cx} ${top}A${r} ${r} 0 1 ${up>0?0:1} ${cx} ${y}H${cx+len}`,f,w)+(end=='dot'?C(cx+len+w*1.4,y,w*.6,a):'');};
const loopSmooth=({f,w=9})=>S('M8 64H34C48 64 60 54 60 42C60 32 54 26 48 26C40 26 36 34 38 44C40 56 50 64 66 64H92',f,w);
const M='#2D4A2B',O='#E8622A';
const rowB=[ loop({f:M}), loop({r:16,f:M}), loop({r:9,w:11,f:M}), loopSmooth({f:M}), loopSmooth({f:M,w:12}),
 loop({f:M,a:O,end:'dot',len:34,cx:44}), loop({up:-1,y:38,f:M}),
 R(14,14,72,72,18,M)+loop({f:CR,w:8,r:11,y:60,len:36}), R(14,14,72,72,18,O)+loopSmooth({f:CR,w:8}),
 S('M10 50H38A12 12 0 1 1 50 62V90',M,10)];
const rowB2=[[CR,M],['#16130F','#F7B21B'],['#F4EEE3','#1F2AA8'],['#FFE6D8','#C2341B'],['#0E3B43','#9BE7D8'],['#FFF','#16130F'],['#E9F57A','#16130F'],['#1F2AA8','#FFF'],['#FF5B3A','#FFF'],['#F2E6FF','#4A1F8C']]
 .map(([bg,f])=>({bg,m:loopSmooth({f,w:10})}));
// C: echo
const B1='#2338D6',BT='#FFF1C9',OR='#FF6A3D';
const rowC=[ C(44,56,24,'none',`stroke="${B1}" stroke-width="5"`)+C(56,44,24,B1),
 C(42,58,24,OR)+C(58,42,24,B1),
 R(26,30,44,44,22,'none',`stroke="${B1}" stroke-width="4"`)+R(34,22,44,44,22,B1),
 C(38,62,18,'none',`stroke="${B1}" stroke-width="3" stroke-dasharray="4 4"`)+C(60,40,22,B1),
 [0,1,2].map(i=>C(36+i*10,64-i*10,22,i==2?B1:'none',`stroke="${B1}" stroke-width="4"`)).join(''),
 S(arc(50,50,26,180,360)+'Z',B1,0)+P(arc(50,50,26,180,360)+'Z',B1)+P(arc(50,58,26,0,180)+'Z','none',`stroke="${B1}" stroke-width="4"`),
 R(22,22,48,48,6,B1)+R(32,32,48,48,6,'none',`stroke="${OR}" stroke-width="5"`),
 `<text x="50" y="70" text-anchor="middle" font-family="Brico" font-weight="800" font-size="64" fill="none" stroke="${B1}" stroke-width="2.5" transform="translate(-5 5)">g</text><text x="50" y="70" text-anchor="middle" font-family="Brico" font-weight="800" font-size="64" fill="${B1}">g</text>`,
 C(50,50,26,B1)+C(50,50,34,'none',`stroke="${B1}" stroke-width="3"`),
 P('M24 76V50A26 26 0 0 1 76 50V76Z',B1)+P('M34 86V60A26 26 0 0 1 86 60V86Z','none',`stroke="${OR}" stroke-width="4"`)];
const font = process.env.TMPDIR+'/tools/node_modules/@fontsource-variable/';
let html=`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Brico;src:url(file://${font}bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2)}
@font-face{font-family:IT;src:url(file://${font}inter-tight/files/inter-tight-latin-wght-normal.woff2)}
body{margin:0;background:#EDEBE6;font-family:IT;color:#222;width:1600px}
h1{font:600 30px IT;margin:40px 48px 4px}p.s{margin:0 48px 24px;color:#666;font-size:15px}h2{font:600 17px IT;margin:22px 48px 8px}
.row{display:flex;margin:0 48px 8px;gap:8px}
.cell{width:142px;height:142px;display:flex;align-items:center;justify-content:center;position:relative;border-radius:4px}
.cell span{position:absolute;left:7px;top:5px;font-size:10px;opacity:.5}
.tiny{display:flex;gap:6px;align-items:center;margin:4px 48px 0}.tiny div{display:flex;align-items:center;justify-content:center;border-radius:3px}
</style><h1>Exploration 2 · the three that stayed</h1><p class=s>Variations on proportion and terminals, then each form across ten color worlds. Small sizes along the bottom of each.</p>`;
const row=(id,arr,bg)=>`<div class=row>${arr.map((x,j)=>{const m=typeof x=='string'?x:x.m;const b=typeof x=='string'?bg:x.bg;return `<div class=cell style="background:${b}"><span style="color:${b==N||b==K||b=='#16130F'||b=='#1B1B1B'||b=='#0E3B43'||b=='#1F2AA8'?'#fff':'#000'}">${id}${j+1}</span>${svg(m,104)}</div>`}).join('')}</div>`;
const tiny=(arr,bg)=>`<div class=tiny>${arr.map(m=>[16,24,32].map(s=>`<div style="background:${bg};width:${s+10}px;height:${s+10}px">${svg(m,s)}</div>`).join('')).join('<i style="width:14px"></i>')}</div>`;
html+=`<h2>A · The open ring and its guest</h2>`+row('A',rowA,N)+row('A·c',rowA2)+tiny(rowA.slice(0,6),N);
html+=`<h2>B · The loop in the line</h2>`+row('B',rowB,CR)+row('B·c',rowB2)+tiny(rowB.slice(0,6),CR);
html+=`<h2>C · The echo</h2>`+row('C',rowC,BT)+tiny(rowC.slice(0,6),BT);
fs.writeFileSync(process.env.TMPDIR+'/w/sheet2.html',html);
