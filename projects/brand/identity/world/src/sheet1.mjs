import fs from 'node:fs';
import {arc,arcTo,pt,S,P,C,R,G,svg} from './lib.mjs';
const W = [];
// 1 Marigold / Night — open rings
{const bg='#141A36',f='#F7B21B',a='#F3EBDD';W.push({name:'Marigold night',form:'open rings, apertures',bg,sw:[bg,f,a],m:[
 S(arc(50,50,28,25,335),f,16)+C(84,50,7,a),
 S(arc(50,52,30,-50,230),f,18,'butt'),
 S(arc(38,50,20,40,320),f,11)+S(arc(62,50,20,220,500),a,11),
 S(`${arc(50,50,32,90,360)}${arcTo(50,50,32,360,400)}`,f,1)+S(arc(50,50,30,100,420)+'',f,0)+S(`M50 80A30 30 0 1 1 80 50A18 18 0 1 1 50 32`,f,14),
 S(arc(50,50,28,140,400),f,16,'butt')+C(...pt(50,50,28,140),8,f)+R(...pt(50,50,28,400).map((v,i)=>v-8),16,16,1,a),
 S(arc(46,40,20,-20,330),f,12)+S('M66 33V64Q66 84 44 84Q34 84 28 78',f,12),
 S(arc(50,58,26,-20,200),f,16)+C(50,24,10,a),
 C(46,46,24,f)+P('M46 70L70 70L70 46A24 24 0 0 1 46 70Z',f)+C(46,46,9,bg)]})}
// 2 Lagoon — soft squares with bites
{const bg='#DDEFEA',f='#0D5A5B',a='#FF7A59';W.push({name:'Lagoon',form:'soft squares, bites',bg,sw:[bg,f,a],m:[
 R(18,18,64,64,18,f)+C(82,18,22,bg)+C(82,18,10,a),
 P('M18 18H82V50A32 32 0 0 1 50 82H18Z',f),
 R(14,26,46,46,12,f)+R(40,28,46,46,12,a,'style="mix-blend-mode:multiply" opacity=".9"'),
 S('M62 20H32Q20 20 20 32V68Q20 80 32 80H68Q80 80 80 68V44',f,12),
 R(12,30,40,40,9,f)+C(70,50,20,a),
 R(18,18,64,64,18,f)+C(60,42,12,bg),
 R(16,16,30,30,8,f)+R(54,16,30,30,8,f)+R(16,54,30,30,8,f)+C(69,69,15,a),
 G('rotate(45 50 50)',R(24,24,52,52,8,f))+C(50,50,12,a)]})}
// 3 Ultramarine + butter — overlap and echo
{const bg='#FFF1C9',f='#2338D6',a='#FF6A3D',d='#121C6B';W.push({name:'Ultramarine butter',form:'overlap, echo',bg,sw:[bg,f,a,d],m:[
 C(38,50,24,f)+C(62,50,24,a)+P(`${arc(38,50,24,-60,60)}`,'none')+P('M50 29.2A24 24 0 0 1 50 70.8A24 24 0 0 1 50 29.2Z',d),
 C(38,50,24,f)+R(46,26,40,48,4,a,'opacity=".85"'),
 C(28,50,17,f)+C(50,50,17,a,'opacity=".85"')+C(72,50,17,f,'opacity=".7"'),
 C(44,54,28,f)+C(70,30,14,a),
 C(44,56,24,'none','stroke="'+f+'" stroke-width="5"')+C(56,44,24,f),
 R(30,30,48,48,12,'none','stroke="'+f+'" stroke-width="5"')+R(22,22,48,48,12,f),
 P(arc(40,58,24,180,360)+'Z',f)+P(arc(60,46,24,0,180)+'Z',a),
 P('M50 18A36 36 0 0 1 50 82A36 36 0 0 1 50 18Z',f)]})}
// 4 Tomato on sky — steps
{const bg='#CDE6FF',f='#FF4B2B',d='#0F2340';W.push({name:'Tomato sky',form:'steps, rhythm',bg,sw:[bg,f,d],m:[
 R(16,62,24,18,6,f)+R(38,42,24,38,6,f)+R(60,22,24,58,6,f),
 P('M18 82V62H38V42H58V22H82V82Z',f),
 P('M12 78V60H30V42H48V24H52V42H70V60H88V78Z',f),
 R(16,20,40,12,6,f)+R(16,38,54,12,6,f)+R(16,56,68,12,6,f)+R(16,74,30,12,6,d),
 P('M22 22H46V54H78V78H22Z',f),
 ...[0].map(()=>{let s='';for(let i=0;i<6;i++){s+=P(`M50 50L${pt(50,50,20+i*3,i*60).join(' ')}${arcTo(50,50,20+i*3,i*60,i*60+56)}Z`,i==5?d:f)}return s}),
 R(18,18,20,20,4,f)+R(40,40,20,20,4,f)+R(62,62,20,20,4,f)+R(62,18,20,20,4,d),
 S('M30 84V42A20 20 0 0 1 70 42V56',f,16)+P('M58 52L82 52L70 70Z',f)]})}
// 5 Persimmon + moss — one line that loops back
{const bg='#F3ECDC',f='#2D4A2B',a='#E8622A';W.push({name:'Persimmon moss',form:'a line that loops back',bg,sw:[bg,f,a],m:[
 S('M10 70C30 70 40 64 48 52C58 36 52 22 44 26C36 30 40 50 56 62C66 70 78 70 90 70',f,9),
 S('M50 50C38 32 18 32 18 50C18 68 38 68 50 50C62 32 82 32 82 50C82 68 62 68 50 50',f,9),
 S('M26 86V40A24 24 0 0 1 74 40V66',f,14)+C(74,80,7,a),
 S('M8 60H40A12 12 0 1 0 28 48V60H92',f,9),
 S('M50 52A6 6 0 0 1 56 46A12 12 0 0 1 50 64A18 18 0 0 1 32 46A24 24 0 0 1 56 22A30 30 0 0 1 84 52',f,8),
 S('M66 30C58 20 32 20 30 40C28 58 56 62 64 42L66 30V66C66 86 36 86 32 74',f,9),
 R(12,34,46,32,16,'none','stroke="'+f+'" stroke-width="9"')+R(42,34,46,32,16,'none','stroke="'+a+'" stroke-width="9"'),
 S('M10 50C22 26 38 26 50 50C62 74 78 74 90 50',f,12)]})}
// 6 Chartreuse + ink — the g
{const bg='#121212',f='#D6F24A',a='#F2F2EC';W.push({name:'Chartreuse ink',form:'g monograms',bg,sw:[bg,f,a],m:[
 C(48,42,20,'none',`stroke="${f}" stroke-width="12"`)+S('M68 26V64Q68 86 44 86Q32 86 26 80',f,12),
 C(50,34,16,'none',`stroke="${f}" stroke-width="11"`)+C(50,72,14,'none',`stroke="${f}" stroke-width="11"`),
 S('M70 22H30V58H70V22V70Q70 84 56 84H30',f,12,'square'),
 S(arc(46,42,22,20,330),f,13,'butt')+S('M68 52V66A20 20 0 0 1 48 86H30',f,13,'butt'),
 C(30,44,14,'none',`stroke="${f}" stroke-width="9"`)+S('M44 30V68Q44 80 30 80',f,9)+S('M58 18V70M58 46Q58 32 70 32Q82 32 82 46V70',a,9),
 R(16,16,68,68,18,f)+C(46,42,13,bg)+P('M59 42V62Q59 72 46 72H34V64H46Q51 64 51 58V42Z',bg),
 C(48,38,18,'none',`stroke="${f}" stroke-width="11"`)+S('M66 38V64Q66 84 48 84Q30 84 30 66Q30 56 48 56',f,11),
 `<text x="50" y="66" text-anchor="middle" font-family="Brico" font-weight="800" font-size="76" fill="${f}">g</text>`]})}
// 7 Rose + oxblood — petals
{const bg='#F9D9DF',f='#5A1426',a='#EE5776';W.push({name:'Rose oxblood',form:'petals, rosettes',bg,sw:[bg,f,a],m:[
 C(50,32,18,f)+C(68,50,18,f)+C(50,68,18,f)+C(32,50,18,f),
 [0,60,120].map(r=>`<ellipse cx="50" cy="50" rx="36" ry="13" fill="${f}" opacity=".75" transform="rotate(${r} 50 50)"/>`).join(''),
 P('M50 82C20 70 14 38 26 18C46 30 52 58 50 82Z',f)+P('M50 82C80 70 86 38 74 18C54 30 48 58 50 82Z',a),
 [...Array(8)].map((_,i)=>G(`rotate(${i*45} 50 50)`,R(44,10,12,24,6,f))).join(''),
 C(50,30,17,f)+C(32,62,17,f)+C(68,62,17,a),
 C(50,30,15,f)+C(70,50,15,f)+C(50,70,15,f)+R(15,35,30,30,6,a),
 [0,90,180,270].map(r=>G(`rotate(${r} 50 50)`,P('M50 50V18A32 32 0 0 1 82 50Z',r%180?a:f))).join(''),
 P('M22 78C22 40 40 22 78 22C78 60 60 78 22 78Z',f)+C(64,36,7,a)]})}
// 8 Daylight — windows, many colors
{const bg='#FFFFFF',k='#17191C',sky='#56B4FF',sun='#FFC53A',gr='#21B26B',rd='#FF5A4C';W.push({name:'Daylight',form:'windows, open frames',bg,sw:[bg,k,sky,sun,gr,rd],m:[
 R(18,18,30,30,6,sky)+R(52,18,30,30,6,sun)+R(18,52,30,30,6,gr)+R(52,52,30,30,6,'none',`stroke="${k}" stroke-width="5"`),
 S('M30 20H24Q18 20 18 26V76Q18 82 24 82H76Q82 82 82 76V26Q82 20 76 20H70',k,7)+C(50,22,13,sun),
 S('M20 30V74Q20 82 28 82H72Q80 82 80 74V30',k,8)+C(50,50,16,rd),
 R(16,16,32,32,16,sky)+R(52,16,32,32,8,sun)+R(16,52,32,32,8,gr)+R(52,52,32,32,16,rd),
 R(18,20,64,12,6,sky)+R(18,38,64,12,6,sun)+R(18,56,64,12,6,gr)+R(18,74,40,8,4,rd),
 R(16,16,68,68,16,sky)+P(arc(50,66,20,180,360)+'Z',sun)+R(16,64,68,20,0,gr,'clip-path="inset(0 round 0 0 16px 16px)"'),
 R(14,22,46,46,10,sky,'opacity=".9"')+R(40,32,46,46,10,sun,'style="mix-blend-mode:multiply"'),
 P('M50 50V16A34 34 0 0 1 84 50Z',sky)+P('M50 50H84A34 34 0 0 1 50 84Z',sun)+P('M50 50V84A34 34 0 0 1 16 50Z',gr)+P('M50 50H16A34 34 0 0 1 50 16Z',rd)]})}
const font = '/'+process.env.TMPDIR.replace(/^\//,'')+'/tools/node_modules/@fontsource-variable/';
let html=`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Brico;src:url(file://${font}bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2)}
@font-face{font-family:IT;src:url(file://${font}inter-tight/files/inter-tight-latin-wght-normal.woff2)}
body{margin:0;background:#EDEBE6;font-family:IT;color:#222;width:1600px}
h1{font:600 30px IT;margin:40px 48px 4px}p.s{margin:0 48px 24px;color:#666;font-size:15px}
.row{display:flex;align-items:center;margin:0 48px 10px;gap:10px}
.lab{width:150px;font-size:13px}.lab b{display:block;font-size:15px;margin-bottom:2px}.n{color:#999;font-size:11px}
.cell{width:150px;height:150px;display:flex;align-items:center;justify-content:center;position:relative;border-radius:4px}
.cell span{position:absolute;left:7px;top:5px;font-size:10px;opacity:.5}
.sw{display:flex;gap:3px;margin-top:8px}.sw i{width:18px;height:18px;border-radius:9px;border:1px solid #0002}
</style><h1>Exploration 1 · worlds by form</h1><p class=s>Eight worlds, eight marks each. Generated by color and shape, not by concept. Each mark at 112px on its own world's ground, numbered row.column.</p>`;
W.forEach((w,i)=>{html+=`<div class=row><div class=lab><b>${i+1} · ${w.name}</b>${w.form}<div class=sw>${w.sw.map(c=>`<i style="background:${c}"></i>`).join('')}</div></div>`;
 w.m.forEach((m,j)=>{html+=`<div class=cell style="background:${w.bg};color:${w.sw[1]}"><span>${i+1}.${j+1}</span>${svg(m,112)}</div>`});html+='</div>'});
fs.writeFileSync(process.env.TMPDIR+'/w/sheet1.html',html);
