import fs from 'node:fs';
import {arc,arcTo,pt,S,P,C,R,G,svg} from './lib.mjs';
const N='#141A36',Y='#F7B21B',CR='#F4EEE3',Y2='#FFD772';
const ann=(cx,cy,r0,r1,a0,a1,c)=>{const [x0,y0]=pt(cx,cy,r1,a0),[x1,y1]=pt(cx,cy,r1,a1),[x2,y2]=pt(cx,cy,r0,a1),[x3,y3]=pt(cx,cy,r0,a0);const L=Math.abs(a1-a0)>180?1:0;
 return P(`M${x0} ${y0}A${r1} ${r1} 0 ${L} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${L} 0 ${x3} ${y3}Z`,c)};
const M=[
 // exploded ring: piece steps out
 ann(50,50,16,32,-10,300,Y)+G('translate(7 -4)',ann(50,50,16,32,-50,-20,Y)),
 ann(50,50,14,32,0,315,Y)+G('translate(6 -6)',ann(50,50,14,32,-45,-0,CR)),
 ann(50,50,15,32,-20,320,Y)+G('translate(9 -3)',ann(50,50,15,32,-40,-20,Y)),
 // split disk, top lifted (open)
 P(arc(50,54,30,0,180)+'Z',Y)+P(arc(50,46,30,180,360)+'Z',Y),
 P(arc(50,56,30,-10,190)+'Z',Y)+P(arc(50,48,30,190,350)+'Z',Y,'transform="rotate(-8 22 50)"'),
 // disk with door opened: wedge swung out
 ann(50,50,0,32,0,270,Y)+G('rotate(-25 50 50)',ann(50,50,0,32,270,360,Y2)),
 // two halves offset (together)
 P(arc(44,50,30,90,270)+'Z',Y)+P(arc(56,50,30,-90,90)+'Z',CR),
 P(arc(50,44,30,180,360)+'Z',Y)+P(arc(50,56,22,0,180)+'Z',CR),
 // embrace ( • )
 S(arc(50,50,32,130,230),Y,12)+S(arc(50,50,32,-50,50),Y,12)+C(50,50,10,CR),
 S(arc(50,50,30,60,300),Y,15,'butt')+C(50,50,9,CR),
 // held: bowl + ball (refined)
 ann(50,54,22,36,0,180,Y)+C(50,42,17,CR),
 ann(50,58,20,34,-20,200,Y)+C(50,40,15,Y),
 // sun & ring: disk inside open ring
 S(arc(50,50,32,-30,270),Y,8)+C(50,50,16,Y),
 // coil: ring with a step
 S('M50 18A32 32 0 1 1 18 50A26 26 0 0 1 44 24',Y,10),
 S(`M${pt(50,50,30,-80).join(' ')}A30 30 0 1 1 ${pt(50,50,30,-100).join(' ')}`,Y,14)+S(`M${pt(50,50,30,-100).join(' ')}L${pt(50,50,30,-80).map((v,i)=>i?v-12:v).join(' ')}`,Y,14),
 // rounded "lantern": disk with window
 C(50,50,32,Y)+R(42,32,16,26,8,N),
 // two disks overlapping, overlap knocked out (room between)
 C(40,50,24,Y)+C(60,50,24,Y)+P('M50 28.2A24 24 0 0 1 50 71.8A24 24 0 0 1 50 28.2Z',N),
 C(38,54,22,Y)+C(64,44,16,CR)+P(`M0 0`,N),
 // half disk + ring (a guest arriving)
 P(arc(50,64,32,180,360)+'Z',Y)+C(50,26,9,'none',`stroke="${CR}" stroke-width="5"`),
 // quarter disks rotating (door/room)
 P('M20 80V48A32 32 0 0 1 52 80Z',Y)+P('M48 20H80V52A32 32 0 0 1 48 20Z',Y),
 P('M18 82V50A32 32 0 0 1 50 18V50A32 32 0 0 0 82 82Z',Y),
 P('M18 50A32 32 0 0 1 82 50Z',Y)+P('M18 56A32 32 0 0 0 82 56Z',Y,'transform="translate(10 6)"'),
 // marigold bloom: scallop
 (()=>{let d='';const n=10;for(let i=0;i<n;i++){d+=C(...pt(50,50,24,i*36),11,Y)};return d+C(50,50,24,Y)+C(50,50,9,N)})(),
 (()=>{let d='';for(let i=0;i<5;i++)d+=C(...pt(50,50,17,i*72-90),15,Y);return d+C(50,50,7,N)})(),
];
const font = process.env.TMPDIR+'/tools/node_modules/@fontsource-variable/';
let html=`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:IT;src:url(file://${font}inter-tight/files/inter-tight-latin-wght-normal.woff2)}
body{margin:0;background:#EDEBE6;font-family:IT;color:#222;width:1600px}
h1{font:600 30px IT;margin:40px 48px 4px}p.s{margin:0 48px 20px;color:#666;font-size:15px}
.grid{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin:0 48px}
.cell{height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;border-radius:4px;background:${N}}
.cell span{position:absolute;left:7px;top:5px;font-size:10px;color:#fff8}
.t{display:flex;gap:8px;align-items:center;margin-top:6px}
</style><h1>Exploration 4 · marks born of the marigold world</h1><p class=s>The world's own parts (disks, open rings and dots in saffron on night-indigo), recombined. With 16px and 24px beside each.</p><div class=grid>`;
M.forEach((m,j)=>html+=`<div class=cell><span>W${j+1}</span>${svg(m,104)}<div class=t>${svg(m,16)}${svg(m,24)}</div></div>`);
fs.writeFileSync(process.env.TMPDIR+'/w/sheet4.html',html+'</div>');
