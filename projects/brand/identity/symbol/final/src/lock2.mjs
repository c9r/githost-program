import {drawWord} from './word.mjs';import {load,layout} from './wm.mjs';import {FACES} from './word.mjs';
import {mk,VF,INK,CLAY,SAND} from './mark.mjs';import {bbox} from './fit.mjs';
const mbOf=st=>{const a=bbox(st[0]),b=bbox(st[1]);return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]};const ST=mk(VF),MB0=mbOf(ST);const st=ST,MB=MB0;
const lowA=bbox(st[0])[3],lowB=bbox(st[1])[3];
export function fontFacts(key){const [pkg,w,track]=FACES[key];const f=load(pkg,w);const L=layout(f,'hogt',{size:100,track});const bb=c=>L.glyphs.find(g=>g.ch===c).path.getBoundingBox();
  const h=bb('h'),o=bb('o');const sb=L.glyphs[1].path.getBoundingBox().x1-h.x2; // h→o white
  return {asc:-h.y1,cap:f.tables.os2.sCapHeight*100/f.unitsPerEm,over:o.y2,space:sb};}
// align: 'asc' | 'cap'; both stones' lowest points sit at the o's overshoot below the baseline
export const INKW=(()=>{const a=bbox(st[0]);return a[2]-a[0]})();
export function lockupB(key,{h=100,align='asc',ink=INK,stones=[INK,CLAY],tittle=null,text='githost',gapK=1.6,gapStone=null,stoneDot=true,gap=null}={}){const st=gap==null?ST:mk(VF,gap);const MB=gap==null?MB0:mbOf(st);const F=fontFacts(key);const W0=drawWord(key,{text,tittle:stoneDot});if(tittle==null)tittle=ink;
  const top=align==='asc'?F.asc:F.cap;const s=(top+F.over)/(MB[3]-MB[1]);const mw=(MB[2]-MB[0])*s;const off=mw+(gapStone!=null?INKW*s*gapStone:F.space*gapK);
  const tx=-MB[0]*s,ty=F.over-MB[3]*s;const vbTop=-Math.max(F.asc,top)-8,H=W0.m.asc-W0.m.desc;const vb=[-1,-W0.m.asc,off+W0.w+2,H];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v=>v.toFixed(2)).join(' ')}" height="${h}" width="${(h*vb[2]/vb[3]).toFixed(1)}"><g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})">${st.map((p,i)=>`<path d="${p.d}" fill="${stones[i]}"/>`).join('')}</g><g transform="translate(${off.toFixed(2)} 0)"><path d="${W0.d}" fill="${ink}"/>${W0.tit?`<path d="${W0.tit}" fill="${tittle}"/>`:''}</g></svg>`;}
export const GROUNDS={sand:{bg:'#f4f1ea',ink:INK,stones:[INK,CLAY],tittle:CLAY},ink:{bg:'#151311',ink:'#ece8e1',stones:['#ece8e1','#d0573c'],tittle:'#d0573c'},clay:{bg:CLAY,ink:INK,stones:[INK,SAND],tittle:INK}};
