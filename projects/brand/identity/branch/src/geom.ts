import {createRequire} from 'node:module';const require=createRequire(process.env.TMPDIR+'/tools/');const CL=require('clipper-lib');
const SC=1000;const bz=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
const bzd=(p,t)=>{const u=1-t;return [0,1].map(i=>3*u*u*(p[1][i]-p[0][i])+6*u*t*(p[2][i]-p[1][i])+3*t*t*(p[3][i]-p[2][i]))};
// polygon for a tapered limb; w: [w0,w1] or fn; caps: flat|round|tip
export let HEFT=1;export const setHeft=h=>{HEFT=h};
export function limb(p,w,{start='flat',end='round',n=80,tipLen=1.6}={}){const W0=typeof w=='function'?w:t=>w[0]+(w[1]-w[0])*t;const W=t=>W0(t)*HEFT;const L=[],R=[];
 for(let i=0;i<=n;i++){const t=i/n,c=bz(p,t),d=bzd(p,t),m=Math.hypot(...d)||1,nx=-d[1]/m,ny=d[0]/m,h=W(t)/2;L.push([c[0]+nx*h,c[1]+ny*h]);R.push([c[0]-nx*h,c[1]-ny*h])}
 const cap=(c,dir,h,kind)=>{const out=[];if(kind=='round'){const a0=Math.atan2(dir[1],dir[0]);for(let i=1;i<20;i++){const a=a0+Math.PI/2-Math.PI*i/20;out.push([c[0]+Math.cos(a)*h,c[1]+Math.sin(a)*h])}}else if(kind=='tip'){out.push([c[0]+dir[0]*h*tipLen,c[1]+dir[1]*h*tipLen])}return out};
 const d1=bzd(p,1),m1=Math.hypot(...d1),d0=bzd(p,0),m0=Math.hypot(...d0);
 // L is on the +normal side; going L forward then end cap (sweeping from L to R) then R back then start cap
 const e=cap(bz(p,1),[d1[0]/m1,d1[1]/m1],W(1)/2,end);const s=cap(bz(p,0),[-d0[0]/m0,-d0[1]/m0],W(0)/2,start);
 // fix sweep direction: cap goes from +normal to -normal; with a0+90 -> a0-90. +normal = (-dy,dx) = angle a0+90. ok.
 return [...L,...e,...R.reverse(),...s];}
export const blob=(pts)=>pts; // raw polygon
const toC=pp=>pp.map(r=>r.map(([x,y])=>({X:Math.round(x*SC),Y:Math.round(y*SC)})));const fromC=pp=>pp.map(r=>r.map(p=>[p.X/SC,p.Y/SC]));
function bool(type,a,b){const c=new CL.Clipper();c.AddPaths(toC(a),CL.PolyType.ptSubject,true);if(b)c.AddPaths(toC(b),CL.PolyType.ptClip,true);const sol=new CL.Paths();c.Execute(type,sol,CL.PolyFillType.pftNonZero,CL.PolyFillType.pftNonZero);return fromC(sol)}
export const union=(...ps)=>bool(CL.ClipType.ctUnion,ps.flat(),null);
export const diff=(a,b)=>bool(CL.ClipType.ctDifference,a,b);
export const inter=(a,b)=>bool(CL.ClipType.ctIntersection,a,b);
export function offset(pp,r){const co=new CL.ClipperOffset(2,0.05*SC);co.AddPaths(toC(pp),CL.JoinType.jtRound,CL.EndType.etClosedPolygon);const sol=new CL.Paths();co.Execute(sol,r*SC);return fromC(sol)}
export const close=(pp,r)=>offset(offset(pp,r),-r);   // fillets concave corners (crotches)
export const soften=(pp,r)=>offset(offset(pp,-r),r);  // rounds convex corners
// simplify (RDP, closed) then fit closed Catmull-Rom cubics
function rdp(pts,tol){if(pts.length<3)return pts;let dmax=0,idx=0;const [a,b]=[pts[0],pts[pts.length-1]];const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9;
 for(let i=1;i<pts.length-1;i++){const d=Math.abs((b[0]-a[0])*(a[1]-pts[i][1])-(a[0]-pts[i][0])*(b[1]-a[1]))/L;if(d>dmax){dmax=d;idx=i}}
 if(dmax>tol){const l=rdp(pts.slice(0,idx+1),tol),r=rdp(pts.slice(idx),tol);return [...l.slice(0,-1),...r]}return [a,b]}
const f=n=>+n.toFixed(2);
export function toPath(pp,tol=0.12){return pp.filter(r=>r.length>2).map(r=>{let far=0;r.forEach((p,i)=>{if(p[0]+p[1]>r[far][0]+r[far][1])far=i});const rr=[...r.slice(far),...r.slice(0,far),r[far]];const mid=Math.floor(rr.length/2);let s=[...rdp(rr.slice(0,mid+1),tol).slice(0,-1),...rdp(rr.slice(mid),tol)];s=s.slice(0,-1);const n=s.length;
 let d=`M${f(s[0][0])},${f(s[0][1])}`;for(let i=0;i<n;i++){const p0=s[(i-1+n)%n],p1=s[i],p2=s[(i+1)%n],p3=s[(i+2)%n];
  // tension limited by neighbor distance to avoid overshoot
  const d12=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);const t1=Math.min(1/6,d12/(3*Math.hypot(p2[0]-p0[0],p2[1]-p0[1])||1)*1),t2=Math.min(1/6,d12/(3*Math.hypot(p3[0]-p1[0],p3[1]-p1[1])||1));
  d+=`C${f(p1[0]+(p2[0]-p0[0])*t1)},${f(p1[1]+(p2[1]-p0[1])*t1)} ${f(p2[0]-(p3[0]-p1[0])*t2)},${f(p2[1]-(p3[1]-p1[1])*t2)} ${f(p2[0])},${f(p2[1])}`}return d+'Z'}).join('')}
export const bbox=pp=>{let a=[1e9,1e9,-1e9,-1e9];pp.flat().forEach(([x,y])=>{a=[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)]});return a};
export const xf=(pp,fn)=>pp.map(r=>r.map(fn));
// chain of cubic segments as one tapered stroke; w over global t in [0,1]
export function chain(segs,w,opts={}){const W0=typeof w=='function'?w:t=>w[0]+(w[1]-w[0])*t;const W=t=>W0(t)*HEFT;const per=opts.n||60;const pts=[],ders=[];
 segs.forEach((p,si)=>{for(let i=(si?1:0);i<=per;i++){const t=i/per;pts.push(bz(p,t));ders.push(bzd(p,t))}});
 const N=pts.length-1;const L=[],R=[];pts.forEach((c,i)=>{const d=ders[i],m=Math.hypot(...d)||1,nx=-d[1]/m,ny=d[0]/m,h=W(i/N)/2;L.push([c[0]+nx*h,c[1]+ny*h]);R.push([c[0]-nx*h,c[1]-ny*h])});
 const cap=(c,dir,h,kind)=>{const out=[];if(kind=='round'){const a0=Math.atan2(dir[1],dir[0]);for(let i=1;i<20;i++){const a=a0+Math.PI/2-Math.PI*i/20;out.push([c[0]+Math.cos(a)*h,c[1]+Math.sin(a)*h])}}else if(kind=='tip'){out.push([c[0]+dir[0]*h*1.6,c[1]+dir[1]*h*1.6])}return out};
 const de=ders[N],me=Math.hypot(...de),d0=ders[0],m0=Math.hypot(...d0);
 return [...L,...cap(pts[N],[de[0]/me,de[1]/me],W(1)/2,opts.end||'round'),...R.reverse(),...cap(pts[0],[-d0[0]/m0,-d0[1]/m0],W(0)/2,opts.start||'flat')]}
const area=r=>{let a=0;for(let i=0;i<r.length;i++){const [x1,y1]=r[i],[x2,y2]=r[(i+1)%r.length];a+=x1*y2-x2*y1}return a/2};
export const dropHoles=(pp,min=30)=>pp.filter(r=>Math.abs(area(r))>=min);
