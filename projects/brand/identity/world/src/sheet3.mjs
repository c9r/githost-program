import fs from 'node:fs';
import {arc,arcTo,pt,S,P,C,R,G,svg} from './lib.mjs';
const N='#141A36',Y='#F7B21B',CR='#F4EEE3';
const halo=(d,w,bg)=>S(d,bg,w+7)+S(d,Y,w);
// loops
const L=[
 S('M6 64H40C56 64 64 54 64 40C64 28 58 20 50 20C42 20 36 28 36 40C36 54 44 64 60 64H94',Y,10), // round loop
 S('M6 64H46C62 64 70 50 66 36C62 22 46 18 40 30C34 42 48 60 66 64H94',Y,10), // leaning teardrop
 S('M6 64H46C62 64 70 50 66 36C62 22 46 18 40 30C37 36 39 44 44 51',Y,10)+halo('M44 51C50 59 56 63 66 64H94',10,N), // over-under
 S('M6 40H40C56 40 64 50 64 64C64 76 58 84 50 84C42 84 36 76 36 64C36 50 44 40 60 40H94',Y,10), // hanging
 S('M6 62H30C48 62 58 52 58 40C58 30 52 24 46 24C38 24 34 32 38 42',Y,13)+halo('M38 42C42 54 54 62 70 62H94',13,N), // heavy over-under
 S('M4 72H38C66 72 80 52 74 32C70 20 58 14 48 18C36 22 34 38 44 52',Y,9)+halo('M44 52C52 64 66 72 82 72H96',9,N), // big leaning
 S('M0 70H40C58 70 66 58 66 44C66 32 58 24 50 24C42 24 34 32 34 44C34 58 42 70 60 70H100',Y,14), // tile bleed heavy
 S('M8 50H50A16 16 0 1 0 34 34',Y,11), // curl back at end
 S('M4 66H44M56 66H96',Y,10)+C(50,44,20,'none',`stroke="${Y}" stroke-width="10"`)+'', // ring on line broken
 S('M0 76C20 76 30 74 40 62C52 46 64 30 54 22C44 14 34 30 44 46C52 60 70 76 100 76',Y,10), // tall flame loop
];
const LT=[ // in tiles (square mark candidates)
 R(10,10,80,80,22,N)+S('M10 64H42C56 64 64 55 64 43C64 32 57 25 50 25C43 25 36 32 36 43C36 55 44 64 58 64H90',Y,10),
 R(10,10,80,80,22,N)+S('M10 64H44C60 64 67 50 64 37C61 24 46 20 41 31C38 37 40 45 45 51',Y,10)+halo('M45 51C51 59 57 63 66 64H90',10,N),
 R(10,10,80,80,22,Y)+S('M10 62H40C55 62 63 53 63 41C63 31 57 25 50 25C42 25 37 32 40 42',N,12)+S('M40 42C44 54 55 62 68 62H90',Y,19)+S('M40 42C44 54 55 62 68 62H90',N,12),
 C(50,50,40,N)+S('M10 62H42C56 62 64 53 64 41C64 30 57 23 50 23C43 23 36 30 36 41C36 53 44 62 58 62H90',Y,10,'butt','clip-path="circle(40px at 50px 50px)"'),
];
// guest reforms
const GU=[
 S(arc(50,54,28,-10,190),Y,15)+C(50,44,13,CR), // ball in the bowl's mouth
 S(arc(50,50,28,-15,300),Y,15)+C(60,42,8,CR), // ball inside, near the gap
 S(arc(46,54,26,-20,290),Y,15)+C(80,22,9,CR), // stepped out
 S('M76 30V28Q76 20 68 20H32Q20 20 20 32V68Q20 80 32 80H68Q80 80 80 68V56',Y,14)+C(78,43,7,CR), // squarish
 S(arc(50,50,28,40,320),Y,15)+S(arc(78,50,10,140,580),CR,0)+C(78,50,9,'none',`stroke="${CR}" stroke-width="6"`),
 P(arc(50,46,30,180,360)+'Z',Y)+C(50,72,12,CR), // dome + ball
 S(arc(50,50,27,-50,230),Y,16,'butt')+C(50,23,10,CR), // C rotated: horseshoe + ball on top
 C(50,50,30,Y)+C(62,40,11,N), // disk with eye (sly)
 C(50,50,30,Y)+P(`M50 50L${pt(50,50,31,-60).join(' ')}A31 31 0 0 1 ${pt(50,50,31,-10).join(' ')}Z`,N)+C(...pt(50,50,40,-35),8,CR), // disk with slice stepped out
 S(arc(50,50,26,30,330),Y,18,'butt')+C(80,50,6,CR)+C(91,50,4,CR,'opacity=".6"'),
];
const font = process.env.TMPDIR+'/tools/node_modules/@fontsource-variable/';
let html=`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:IT;src:url(file://${font}inter-tight/files/inter-tight-latin-wght-normal.woff2)}
body{margin:0;background:#EDEBE6;font-family:IT;color:#222;width:1600px}
h1{font:600 30px IT;margin:40px 48px 4px}p.s{margin:0 48px 20px;color:#666;font-size:15px}h2{font:600 17px IT;margin:22px 48px 8px}
.row{display:flex;margin:0 48px 8px;gap:8px}
.cell{width:142px;height:142px;display:flex;align-items:center;justify-content:center;position:relative;border-radius:4px;background:${N}}
.cell span{position:absolute;left:7px;top:5px;font-size:10px;color:#fff8}
.tiny{display:flex;gap:6px;align-items:center;margin:4px 48px 0}.tiny div{display:flex;align-items:center;justify-content:center;border-radius:3px;background:${N}}
</style><h1>Exploration 3 · pushing the loop, reforming the guest</h1><p class=s>All in the marigold world. The loop by weight, lean, crossing and ending, then made square. The ring reworked so it stops reading as a C.</p>`;
const row=(id,arr,bg=N)=>`<div class=row>${arr.map((m,j)=>`<div class=cell style="background:${bg}"><span>${id}${j+1}</span>${svg(m,110)}</div>`).join('')}</div>`;
const tiny=(arr,bg=N)=>`<div class=tiny>${arr.map(m=>[16,24,32].map(s=>`<div style="background:${bg};width:${s+10}px;height:${s+10}px">${svg(m,s)}</div>`).join('')).join('<i style="width:14px"></i>')}</div>`;
html+='<h2>L · The loop</h2>'+row('L',L)+'<h2>T · The loop, made square</h2>'+row('T',LT.slice(0,3))+tiny(LT.slice(0,3),'#EDEBE6')+tiny(LT.slice(0,3),'#fff');
html+='<h2>G · The guest, reformed</h2>'+row('G',GU)+tiny(GU.slice(0,7));
fs.writeFileSync(process.env.TMPDIR+'/w/sheet3.html',html.replace(/(<h2>T[^]*?<div class=row>)((?:<div class=cell[^]*?<\/div>){4})/, '$1$2'));
