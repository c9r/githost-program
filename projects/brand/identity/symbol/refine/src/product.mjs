import {execSync} from 'node:child_process';
import fs from 'node:fs';
import {avatarSVG} from './avatars2.mjs';
import {lean2} from './draw.mjs';
import {word} from './wordmark.mjs';
const S=process.env.SHOTS, T=process.env.TOOLS+'/node_modules/';
const [page,mode,H]=process.argv.slice(2);const dark=mode==='dark';
const img=`${S}/${page}.${mode}.1440.webp`;
const sample=(x,y)=>execSync(`magick "${img}" -format "%[hex:p{${x},${y}}]" info:`).toString().trim().slice(0,6);
const ov={pull:[[207,249,18,'agent','builder-7'],[119,436,32,'agent','builder-7'],[159,535,14,'person','rhea'],[159,587,14,'person','rhea'],[119,643,32,'person','rhea'],[199,841,14,'person','rhea'],[1070,682,18,'person','rhea'],[1072,776,20,'agent','builder-7'],[1070,822,20,'person','rhea'],[1072,851,20,'agent','planner'],[1320,28,24,'person','rhea']],
overview:[[141,249,32,'agent','docs-writer'],[141,358,32,'agent','rhea-scout'],[141,462,32,'agent','builder-7'],[141,570,32,'agent','intern-bot'],[141,674,32,'agent','planner'],[141,783,32,'person','reviewer-sam'],[141,887,32,'agent','migration-planner'],[981,267,14,'agent','docs-writer'],[981,582,14,'agent','migration-planner'],[1320,28,24,'person','rhea']]}[page];
// header lockup: ink stone + clay stone inside the product (one small clay stone), word in Red Hat Display
const st=lean2();const w=word('githost',{face:'redhat',track:-0.018,tit:{y:-0.665}});const off=104,W=off+w.w+4;
const ink=dark?'#ece8e1':'#1d1a17';
const lock=h=>`<svg viewBox="-2 -80 ${W} 104" height="${h}" width="${h*W/104}"><g transform="translate(-2 -86) scale(1)"><path d="${st[0].d}" fill="${ink}"/><path d="${st[1].d}" fill="#c2492f"/></g><g transform="translate(${off} 0)"><path d="${w.d}" fill="${ink}"/><path d="${w.tittle}" fill="#c2492f"/></g></svg>`;
const hb=sample(60,28);
const boxes=ov.map(([x,y,s,k,n])=>{const bg=sample(x-s/2-5,y);const B=s+10;return `<div style="position:absolute;left:${x-B/2}px;top:${y-B/2}px;width:${B}px;height:${B}px;background:#${bg};display:flex;align-items:center;justify-content:center">${avatarSVG(n,k,s+2,dark)}</div>`}).join('');
fs.writeFileSync(`p-${page}-${mode}.html`,`<!doctype html><style>@font-face{font-family:RHT;font-weight:600;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}body{margin:0;position:relative;width:1440px;height:${H}px;overflow:hidden}img{display:block}</style><img src="${img}"><div style="position:absolute;left:100px;top:10px;width:100px;height:36px;background:#${hb};display:flex;align-items:center;padding-left:6px">${lock(22)}</div>${boxes}`);
