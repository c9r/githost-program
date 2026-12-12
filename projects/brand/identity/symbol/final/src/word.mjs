import {load,layout,metrics} from './wm.mjs';import {soften} from './soften.mjs';import {stone} from './stone.mjs';import {bbox} from './fit.mjs';
// drawn wordmark: base face, tracking, softened terminals (not on baseline / x-height flats), optional stone tittle
export const FACES={host:['host-grotesk',600,-0.012],familjen:['familjen-grotesk',600,-0.01],commissioner:['commissioner',600,-0.02]};
export function drawWord(key,{text='githost',size=100,soft=true,k=0.055,tittle=true}={}){const [pkg,w,track]=FACES[key];const f=load(pkg,w);const m=metrics(f,size);
  const useT=tittle&&text.includes('i');const L=layout(f,useT?text.replace('i','ı'):text,{size,track});let d='',tit=null;
  for(const g of L.glyphs){d+=soft?soften(g.path,{k,min:size*.055,max:size*.17,skipFlat:[0,-m.xh]}):g.path.toPathData(2);
    if(g.ch==='ı'){const bb=g.path.getBoundingBox();const cx=(bb.x1+bb.x2)/2;const sw=bb.x2-bb.x1;
      const P={x:cx,y:-m.xh-sw*1.0,rot:-30,t:sw*.56,b:sw*.59,l:sw*.42,r:sw*.5,q:[.54,.63,.72,.7],skew:-sw*.06};const b0=bbox(stone(P));P.x+=cx+sw*.04-(b0[0]+b0[2])/2;tit=stone(P).d;}}
  return {d,tit,w:L.w,m};}
