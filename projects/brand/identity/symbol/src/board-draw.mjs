import {lean,pair,svg,INK,CLAY} from './draw.mjs';
const row=(name,st,sm)=>`<div class=r><div class=t>${name}</div>
<div class=big>${svg(st,{size:400,cons:true})}</div>
<div class=big>${svg(st,{size:400})}</div><div class=big>${svg(st,{size:400,cols:[INK,INK]})}</div>
<div class=sm>${[64,32,24,16].map(s=>svg(s<=24?sm:st,{size:s})).join('')}<br>${[64,32,24,16].map(s=>`<span class=d>${svg(s<=24?sm:st,{size:s,cols:['#f4f1ea',CLAY]})}</span>`).join('')}</div></div>`;
process.stdout.write(`<!doctype html><style>body{margin:0;padding:24px;background:#f4f1ea;font:14px sans-serif}.r{display:flex;gap:18px;align-items:center;margin-bottom:18px}.big{background:#fbfaf6}.sm svg{margin:5px}.d{display:inline-block;background:${INK};margin:4px;line-height:0}.t{width:40px}</style>${row('lean',lean(),lean(6))}${row('pair',pair(),pair(6))}`);
