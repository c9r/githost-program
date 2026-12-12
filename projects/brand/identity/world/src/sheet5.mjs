import fs from 'node:fs';
import {arc,pt,S,P,C,R,G,svg} from './lib.mjs';
const N='#141A36',Y='#F7B21B',CR='#F4EEE3';
// slid disk: cut at height c (from center, + is below), gap g, slide s, rotation rot
const slide=({r=31,c=0,g=6,s=10,rot=0,top=Y,bot=Y,cx=50,cy=50})=>{
 const cl=(y0,y1,id)=>`<clipPath id="${id}"><rect x="0" y="${y0}" width="100" height="${y1-y0}"/></clipPath>`;
 const id='k'+Math.random().toString(36).slice(2,7);
 return `<defs>${cl(-50,cy+c-g/2,id+'a')}${cl(cy+c+g/2,150,id+'b')}</defs><g transform="rotate(${rot} 50 50)"><g transform="translate(${-s/2} 0)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${top}" clip-path="url(#${id}a)"/></g><g transform="translate(${s/2} 0)"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${bot}" clip-path="url(#${id}b)"/></g></g>`;};
const V=[slide({}),slide({s:16,g:5}),slide({c:-6}),slide({c:8,s:12}),slide({g:3,s:8}),slide({g:9,s:14}),
 slide({rot:-20}),slide({rot:-35,s:12}),slide({top:CR}),slide({bot:CR,c:-4}),slide({s:0,g:7}),slide({c:-10,s:14,g:6})];
const sail=(o={})=>P('M18 82V50A32 32 0 0 1 50 18V50A32 32 0 0 0 82 82Z',o.f||Y);
const SA=[sail(),P('M20 84V52A32 32 0 0 1 52 20V52A32 32 0 0 0 84 84Z',Y)+C(68,32,8,CR),
 P('M18 82V50A32 32 0 0 1 50 18V82Z',Y)+P('M50 82A32 32 0 0 0 82 50V82Z',Y),
 P('M18 82A64 64 0 0 1 82 18V50A32 32 0 0 0 50 82Z',Y),
 P('M16 84V52A32 32 0 0 1 48 20V52A32 32 0 0 0 80 84Z',Y)+P('M56 20A28 28 0 0 1 84 48H56Z',CR),
 P('M18 82V18A32 32 0 0 1 50 50A32 32 0 0 1 82 82Z',Y)];
let html=`<!doctype html><meta charset=utf-8><style>body{margin:0;background:#EDEBE6;font:15px sans-serif;width:1600px}
h1{font:600 28px sans-serif;margin:36px 48px 18px}.grid{display:grid;grid-template-columns:repeat(9,1fr);gap:8px;margin:0 48px}
.cell{height:160px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;border-radius:4px;background:${N}}
.cell span{position:absolute;left:7px;top:5px;font-size:10px;color:#fff8}.t{display:flex;gap:8px;align-items:center;margin-top:6px}</style>
<h1>Exploration 5 · the slid disk (S) and the sail (A)</h1><div class=grid>`;
const cell=(m,id,bg=N)=>`<div class=cell style="background:${bg}"><span>${id}</span>${svg(m,100)}<div class=t>${svg(m,16)}${svg(m,24)}</div></div>`;
V.forEach((m,i)=>html+=cell(m,'S'+(i+1)));SA.forEach((m,i)=>html+=cell(m,'A'+(i+1)));
// light ground tests
html+=cell(slide({top:N,bot:N}),'S·l',CR)+cell(slide({top:Y,bot:N}),'S·l2',CR)+cell(slide({top:N,bot:Y}),'S·l3','#FFF')+cell(sail({f:N}),'A·l',CR)+cell(R(10,10,80,80,22,Y)+slide({top:N,bot:N,r:26}),'S·tile','#EDEBE6')+cell(R(10,10,80,80,22,N)+slide({r:26}),'S·tile2','#EDEBE6');
fs.writeFileSync(process.env.TMPDIR+'/w/sheet5.html',html+'</div>');
