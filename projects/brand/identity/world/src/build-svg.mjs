import fs from 'node:fs';import {COL,MASTER,SMALL,VB,mark,lockup,svgDoc} from './marks.mjs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const W=(n,s)=>fs.writeFileSync(`${out}/${n}.svg`,s+'\n');
W('mark-dusk-on-light',svgDoc(mark(COL.night,COL.saffron),VB));
W('mark-dusk-on-dark',svgDoc(mark(COL.paper,COL.saffron),VB));
W('mark-one-color-night',svgDoc(mark(COL.night,COL.night),VB));
W('mark-one-color-paper',svgDoc(mark(COL.paper,COL.paper),VB));
W('mark-one-color-saffron',svgDoc(mark(COL.saffron,COL.saffron),VB));
W('mark-small-16-24',svgDoc(mark(COL.night,COL.saffron,SMALL),'7 17 88 66'));
const icon=(o,scale)=>`<rect width="100" height="100" rx="22.5" fill="${COL.night}"/><g transform="translate(50 50) scale(${scale}) translate(-50.75 -50)">${mark(COL.paper,COL.saffron,o)}</g>`;
W('app-icon',svgDoc(icon(MASTER,0.84),'0 0 100 100'));
W('favicon',svgDoc(`<rect width="100" height="100" rx="20" fill="${COL.night}"/><g transform="translate(50 50) scale(1.0) translate(-51 -50)">${mark(COL.paper,COL.saffron,SMALL)}</g>`,'0 0 100 100'));
for(const [n,c] of [['light',{top:COL.night,bot:COL.saffron,ink:COL.night}],['dark',{top:COL.paper,bot:COL.saffron,ink:COL.paper}]]){
 const L=lockup('githost',c);W('lockup-githost-'+n,svgDoc(L.svg,`0 0 ${L.w.toFixed(1)} ${L.h}`));}
for(const nm of ['stet','stead']){const L=lockup(nm,{top:COL.night,bot:COL.saffron,ink:COL.night});W('lockup-'+nm+'-light',svgDoc(L.svg,`0 0 ${L.w.toFixed(1)} ${L.h}`));}
