import {setHeft,dropHoles,chain,limb,union,diff,inter,close,soften,toPath,bbox,xf} from './geom.mjs';
const tw=(a,b,e=1)=>t=>a+(b-a)*Math.pow(t,e);
const half=(p0,p1,side,far=300)=>{const dx=p1[0]-p0[0],dy=p1[1]-p0[1],m=Math.hypot(dx,dy),nx=-dy/m*side,ny=dx/m*side;return [[p0[0]-dx/m*far,p0[1]-dy/m*far],[p1[0]+dx/m*far,p1[1]+dy/m*far],[p1[0]+dx/m*far+nx*far,p1[1]+dy/m*far+ny*far],[p0[0]-dx/m*far+nx*far,p0[1]-dy/m*far+ny*far]]};
const ell=(cx,cy,rx,ry,rot)=>{const a=rot*Math.PI/180,o=[];for(let i=0;i<72;i++){const t=i/72*2*Math.PI,x=Math.cos(t)*rx,y=Math.sin(t)*ry;o.push([cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a)])}return o};
function build(inkLimbs,clayLimbs,{fil=3,soft=0.7}={}){const ink=dropHoles(soften(close(union(inkLimbs),fil),soft));const whole=dropHoles(soften(close(union([...inkLimbs,...clayLimbs]),fil),soft));const clay=diff(whole,ink);return {a:ink,b:clay}}
export const MARKS={
 rejoin:{name:'Rejoin',line:'One limb parts and grows back into itself, the way branches graft on their own (inosculation). Branch and merge, as wood does it.',stroke:15,heft:1.18,
  geo:()=>{const all=[limb([[40,97],[41,88],[42,82],[43,77]],[16,15],{start:'flat',end:'flat'}),limb([[43,80],[24,64],[25,36],[53,28]],tw(12.5,10.5),{start:'flat',end:'flat'}),limb([[50,33],[57,24],[62,16],[66,5]],tw(12,8),{start:'flat'}),limb([[42,84],[68,66],[72,40],[53,30]],tw(10,8),{start:'flat',end:'flat'})];
   const whole=soften(close(union(all),5),1);const hole=whole.filter(r=>bbox([r])[2]-bbox([r])[0]<40&&bbox([r])[0]>20);
   const hb=hole.length?hole[0]:null;let eB=[47,70],eT=[52,33];if(hb){eB=hb.reduce((a,p)=>p[1]>a[1]?p:a);eT=hb.reduce((a,p)=>p[1]<a[1]?p:a)}
   const region=[[eB[0],eB[1]],[eB[0]+22,eB[1]+12],[110,60],[eT[0]+22,eT[1]-14],[eT[0],eT[1]],[ (eB[0]+eT[0])/2+4,(eB[1]+eT[1])/2]];
   const clay=inter(whole,[region]);return {a:diff(whole,clay),b:clay}}},
 elbow:{name:'Elbow',line:'Old wood turns; a new shoot goes straight up from the knuckle. The growth that keeps going and the one that just began.',stroke:16,heft:1.3,
  geo:()=>build([chain([[[30,97],[31,80],[33,64],[42,54]],[[42,54],[52,43],[68,40],[90,30]]],t=>t<.45?21-4*t/.45:17-10*Math.pow((t-.45)/.55,0.9))],
               [limb([[45,53],[46,40],[44,24],[37,8]],tw(11,6),{start:'flat'})],{fil:4})},
 grownin:{name:'Grown in',line:'The Lean, as wood: the clay limb leans on the ink one and has grown into it. Two unlike growths, one tree.',stroke:17,heft:1.3,
  geo:()=>build([limb([[40,97],[35,66],[36,36],[46,7]],tw(19,10.5,.9),{start:'flat'})],[limb([[80,97],[73,76],[58,58],[40,46]],tw(14.5,10),{start:'flat',end:'round'})],{fil:4})},
 graft:{name:'Graft',line:'A clay scion set on an ink stock, the seam still showing. Two unlike things joined to grow as one.',stroke:17,heft:1.3,
  geo:()=>{const S0=[44,66],S1=[60,58];const stock=inter([limb([[42,97],[42,84],[43,74],[46,58]],[18,17],{start:'flat',end:'flat'})],[half(S0,S1,1)]);
   const scion=inter([limb([[45,72],[47,52],[58,30],[78,12]],tw(16,8.5),{start:'flat'})],[half(S0,S1,-1)]);
   const bud=limb([[53,43],[49,37],[46,32],[45,25]],tw(6,3),{start:'flat',end:'round'});
   const ink=soften(stock,0.6);const clay=diff(dropHoles(soften(close(union([...scion,bud,ell(51.5,41.5,4.5,4.5,0)]),2.5),0.6),300),ink);return {a:ink,b:clay}}},
};
export function geo(k){setHeft(MARKS[k].heft||1);const g=MARKS[k].geo();return {a:g.a,b:g.b,da:toPath(g.a),db:toPath(g.b),bb:bbox([...g.a,...g.b])}}
