import fs from 'node:fs';
import {lean,pair,step,INK,CLAY} from './draw.mjs';
import {SAND,lockup,wordmark,appIcon,favicon} from './brand.mjs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const m=(st,cols)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${st.map((s,i)=>`<path d="${s.d}" fill="${cols[i]}"/>`).join('')}</svg>\n`;
const W=(n,s)=>fs.writeFileSync(`${out}/${n}.svg`,s.replace(/ width="[\d.]+" height="[\d.]+"/,'').replace(/ height="[\d.]+" width="[\d.]+"/,'')+'\n');
for(const [n,f,fs_] of [['lean',lean,()=>lean(5.5)],['pair',pair,()=>pair(5.5)],['step',step,()=>step(8,14)]]){
  W(`mark-${n}`,m(f(),[INK,CLAY]));W(`mark-${n}-on-dark`,m(f(),[SAND,CLAY]));W(`mark-${n}-on-clay`,m(f(),[INK,SAND]));W(`mark-${n}-mono`,m(f(),['currentColor','currentColor']));W(`mark-${n}-small`,m(fs_(),[INK,CLAY]));}
W('wordmark',wordmark(INK,CLAY,100));W('lockup',lockup({h:100}));W('lockup-on-clay',lockup({h:100,ink:INK,clay:SAND,markCols:[INK,SAND]}));W('lockup-on-dark',lockup({h:100,ink:SAND,clay:CLAY,markCols:[SAND,CLAY]}));W('lockup-longroom',lockup({h:100,text:'longroom'}));
W('app-icon',appIcon(1024).replace(/id="q\w+"/,'id="sq"').replace(/url\(#q\w+\)/,'url(#sq)'));W('favicon',favicon(16));
