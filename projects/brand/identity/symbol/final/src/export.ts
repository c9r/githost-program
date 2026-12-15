import fs from 'node:fs';import zlib from 'node:zlib';
import {mk,VF,PAIR,INK,CLAY,SAND} from './mark.ts';import {lockupB} from './lock2.ts';import {drawWord} from './word.ts';import {FAV16} from './pixel.ts';import {appIcon} from './icons.ts';
const O=process.argv[2];fs.mkdirSync(O,{recursive:true});const W=(n,s)=>fs.writeFileSync(`${O}/${n}`,s.trim()+'\n');
const PAPERINK='#ece8e1',CLAYD='#d0573c';
const strip=s=>s.replace(/ height="[\d.]+" width="[\d.]+"/,'').replace(/ width="[\d.]+" height="[\d.]+"/,'');
const mark=(st,c)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${st.map((s,i)=>`<path d="${s.d}" fill="${c[i]}"/>`).join('')}</svg>`;
// marks
const L=mk(VF),Ls=mk(VF,5.5),P=mk(PAIR);
W('mark.svg',mark(L,[INK,CLAY]));W('mark-on-ink.svg',mark(L,[PAPERINK,CLAYD]));W('mark-on-clay.svg',mark(L,[INK,SAND]));W('mark-mono.svg',mark(L,['currentColor','currentColor']));
W('mark-small.svg',mark(Ls,[INK,CLAY]));W('mark-small-on-ink.svg',mark(Ls,[PAPERINK,CLAYD]));W('mark-pair.svg',mark(P,[INK,CLAY]));
// lockups (baseline, crown at ascender, 3/4-stone gap). Clay dot on paper and ink. No clay-ground lockup: clay ground exists only at icon scale (app icon, favicon); the owner, "Why are there still oceans of clay?" (#84173)
const G={paper:{ink:INK,stones:[INK,CLAY],tittle:CLAY},ink:{ink:PAPERINK,stones:[PAPERINK,CLAYD],tittle:CLAYD},mono:{ink:'currentColor',stones:['currentColor','currentColor'],tittle:'currentColor'}};
for(const [g,x] of Object.entries(G))W(`lockup-${g}.svg`,strip(lockupB('host',{h:100,gapStone:.75,...x})));
// lockup-small: for a mark drawn 18-20px tall (product header). The stones' gap is opened to 6.5 (of the 100-unit mark) so it stays >= 1.9px at 18px. Default size: mark 20px tall; the big lockup's 2.6 closes below 1px there.
for(const g of ['paper','ink','mono'])W(`lockup-small-${g}.svg`,strip(lockupB('host',{h:36.34,gapStone:.75,gap:6.5,...G[g]})));
W('lockup-longroom-paper.svg',strip(lockupB('host',{h:100,gapStone:.75,text:'longroom',...G.paper})));
// wordmark alone
const w=drawWord('host');const m=w.m;const wsvg=(ink,tit)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 ${(-m.asc).toFixed(1)} ${(w.w+2).toFixed(1)} ${(m.asc-m.desc).toFixed(1)}"><path d="${w.d}" fill="${ink}"/><path d="${w.tit}" fill="${tit}"/></svg>`;
W('wordmark-paper.svg',wsvg(INK,CLAY));W('wordmark-ink.svg',wsvg(PAPERINK,CLAYD));
// icons
W('app-icon.svg',appIcon('clay'));W('app-icon-ink.svg',appIcon('ink'));
const fav32=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${CLAY}"/><g transform="translate(50 50) scale(.84) translate(-50 -50)">${Ls.map((s,i)=>`<path d="${s.d}" fill="${[INK,SAND][i]}"/>`).join('')}</g></svg>`;W('favicon.svg',fav32);
// 16px pixel favicon as SVG and PNG (exact pixels)
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const mix=(a,b,t)=>a.map((v,i)=>Math.round(v*(1-t)+b[i]*t));
const PAL={K:[...hex(INK),255],S:[...hex(SAND),255],C:[...hex(CLAY),255],k:[...mix(hex(INK),hex(CLAY),.5),255],s:[...mix(hex(SAND),hex(CLAY),.5),255],c:[...hex(CLAY),128],'.':[0,0,0,0]};
let r='';FAV16.forEach((row,y)=>[...row].forEach((ch,x)=>{const p=PAL[ch];if(p[3])r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="rgb(${p.slice(0,3)})"${p[3]<255?' fill-opacity=".5"':''}/>`}));
W('favicon-16.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${r}</svg>`);
const raw=Buffer.alloc(16*(1+16*4));FAV16.forEach((row,y)=>{raw[y*65]=0;[...row].forEach((ch,x)=>{PAL[ch].forEach((v,i)=>raw[y*65+1+x*4+i]=v)})});
const crc=(b)=>{let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}c=0xffffffff;for(const x of b)c=t[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0};
const chunk=(ty,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(ty),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
const ih=Buffer.alloc(13);ih.writeUInt32BE(16,0);ih.writeUInt32BE(16,4);ih[8]=8;ih[9]=6;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);fs.writeFileSync(`${O}/favicon-16.png`,png);
console.log('ok',fs.readdirSync(O).length);
