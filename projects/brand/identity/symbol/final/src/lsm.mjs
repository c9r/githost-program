// lockup-small trials: the lockup sized so the mark is M px tall, at several stone gaps, in a header band
import {lockupB,GROUNDS,fontFacts} from './lock2.mjs';
const F=fontFacts('host');const T=process.env.TOOLS+'/node_modules/';
export const lockAt=(M,g,gr)=>{const x=GROUNDS[gr];const svg=lockupB('host',{h:100,gapStone:.75,gap:g,...x});const vbH=+svg.match(/viewBox="([^"]+)"/)[1].split(' ')[3];const h=M*vbH/(F.asc+F.over);
  return lockupB('host',{h:+h.toFixed(2),gapStone:.75,gap:g,...x})};
if(process.argv[1].endsWith('lsm.mjs')){const gaps=[2.6,5.5,6.5,7.5];const band=(gr,bg,fg,M)=>`<div class=band style="background:${bg};color:${fg}">${gaps.map(g=>`<div class=it>${lockAt(M,g,gr)}<div class=l>gap ${g}${g==2.6?' (big mark)':g==5.5?' (mark-small)':''}</div></div>`).join('')}</div>`;
process.stdout.write(`<!doctype html><meta charset=utf-8><style>@font-face{font-family:RHT;src:url(${T}@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}body{margin:0;padding:16px;font-family:RHT;background:#ddd;width:900px}.band{display:flex;gap:28px;padding:12px 16px;align-items:flex-end;margin-bottom:8px}.it{display:flex;flex-direction:column;gap:6px}.l{font-size:10px;opacity:.7}h3{font:600 12px RHT;margin:10px 0 4px}</style>
${[18,20].map(M=>`<h3>mark ${M}px</h3>${band('sand','#eeebe5','#1d1a17',M)}${band('ink','#110f0d','#ece8e1',M)}`).join('')}`);}
