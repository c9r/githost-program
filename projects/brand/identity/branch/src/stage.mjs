import {MARKS,geo} from './marks.mjs';import {INK,CLAY,CLAYD,SAND,PAPER,DARK,PAPERINK} from './lib.mjs';import fs from 'node:fs';
const SYM=process.env.SYM;
export const KEYS=Object.keys(MARKS);
const cache={};export const G=k=>cache[k]??=geo(k);
// mark normalized into a 100 box: bbox centered, height H
export function markBody(k,cols,{H=86,cx=50,cy=50}={}){const g=G(k),[x0,y0,x1,y1]=g.bb,s=H/(y1-y0),tx=cx-(x0+x1)/2*s,ty=cy-(y0+y1)/2*s;
 return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})"><path d="${g.da}" fill="${cols[0]}"/><path d="${g.db}" fill="${cols[1]}"/></g>`}
export const markSVG=(k,cols)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${markBody(k,cols)}</svg>`;
const SQ='M50,0 C88,0 100,12 100,50 C100,88 88,100 50,100 C12,100 0,88 0,50 C0,12 12,0 50,0Z';
let uid=0;
export function appIcon(k){if(k==='lean')return fs.readFileSync(`${SYM}/app-icon.svg`,'utf8').trim();const id='i'+(uid++);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cc5236"/><stop offset="1" stop-color="#b9432a"/></linearGradient><clipPath id="${id}c"><path d="${SQ}"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="100" height="100" fill="url(#${id}g)"/>${markBody(k,[INK,SAND],{H:MARKS[k].iconH||64,cx:50+(MARKS[k].icx||0)})}</g><path d="${SQ}" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1.2" transform="translate(.6 .6) scale(.988)"/></svg>`}
// lockup: mark top at ascender (-72), flat base on baseline (0), gap = .75 * main stroke
const WP=fs.readFileSync(`${SYM}/wordmark-paper.svg`,'utf8'),WI=fs.readFileSync(`${SYM}/wordmark-ink.svg`,'utf8');
const wpaths=s=>s.match(/<path[^>]*\/>/g).join('');
export function lockup(k,ground){const W=ground==='paper'?WP:WI;if(k==='lean')return fs.readFileSync(`${SYM}/lockup-${ground}.svg`,'utf8').trim();
 const g=G(k),[x0,y0,x1,y1]=g.bb,s=72.5/(y1-y0),cols=ground==='paper'?[INK,CLAY]:[PAPERINK,CLAYD];const mw=(x1-x0)*s,gap=33.2,ox=mw+gap-3;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -101.5 ${(ox+312).toFixed(1)} 133"><g transform="translate(${(-x0*s).toFixed(2)} ${(-y1*s+0.5).toFixed(2)}) scale(${s.toFixed(4)})"><path d="${g.da}" fill="${cols[0]}"/><path d="${g.db}" fill="${cols[1]}"/></g><g transform="translate(${ox.toFixed(2)} 0)">${wpaths(W)}</g></svg>`}
