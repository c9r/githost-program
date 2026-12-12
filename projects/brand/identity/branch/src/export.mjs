import {KEYS,appIcon,lockup,markSVG} from './stage.mjs';import {PIX,pixSVG,pixPNG} from './pix.mjs';import {INK,CLAY,CLAYD,PAPERINK} from './lib.mjs';import fs from 'node:fs';
const O=process.argv[2];fs.mkdirSync(O,{recursive:true});const W=(n,s)=>fs.writeFileSync(`${O}/${n}`,s.trim()+'\n');
for(const k of KEYS){W(`mark-${k}.svg`,markSVG(k,[INK,CLAY]));W(`mark-${k}-on-ink.svg`,markSVG(k,[PAPERINK,CLAYD]));W(`mark-${k}-mono.svg`,markSVG(k,['currentColor','currentColor']));
 W(`app-icon-${k}.svg`,appIcon(k));W(`lockup-${k}-paper.svg`,lockup(k,'paper'));W(`lockup-${k}-ink.svg`,lockup(k,'ink'));
 W(`favicon-16-${k}.svg`,pixSVG(PIX[k]).replace(' width="16" height="16"',''));fs.writeFileSync(`${O}/favicon-16-${k}.png`,pixPNG(PIX[k]))}
console.log(fs.readdirSync(O).length);
