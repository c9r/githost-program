import {lean,lean2,svg,INK,CLAY} from './draw.mjs';
import {known} from './known.mjs';
const SAND='#f1ece2';
const tile=(st,sz,bg,cols,inner=.8)=>`<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><rect width="100" height="100" rx="22" fill="${bg}"/><g transform="translate(50 50) scale(${inner}) translate(-50 -50)">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</g></svg>`;
const k=(x,sz)=>`<svg viewBox="0 0 100 100" width="${sz}" height="${sz}"><clipPath id="c${sz}${x[0].replace(/\W/g,'')}"><rect width="100" height="100" rx="22"/></clipPath><g clip-path="url(#c${sz}${x[0].replace(/\W/g,'')})">${x[1]}</g></svg>`;
const rowFor=(f,sz)=>known.slice(0,5).map(x=>k(x,sz)).join('')+tile(f(sz<=24?5.5:2.6),sz,CLAY,[INK,SAND])+tile(f(sz<=24?5.5:2.6),sz,INK,[SAND,CLAY])+known.slice(5,9).map(x=>k(x,sz)).join('');
process.stdout.write(`<!doctype html><style>body{margin:0;padding:24px;background:#e9e5dd;font:13px sans-serif}.r{display:flex;gap:10px;align-items:center;margin:8px 0}.big{display:flex;gap:20px}</style>
${[['before',lean],['after',lean2]].map(([n,f])=>`<b>${n}</b><div class=big>${svg(f(),{size:300})}${svg(f(),{size:300,cols:[INK,INK]})}</div>${[16,20,32,48].map(s=>`<div class=r>${rowFor(f,s)}</div>`).join('')}`).join('<hr>')}`);
