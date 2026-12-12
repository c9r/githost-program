import {stone} from './stone.mjs';
export function samples(st,n=200){const out=[];for(const [p0,c1,c2,p1] of st.curves){for(let i=0;i<n;i++){const t=i/n,u=1-t;
  const x=u*u*u*p0[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*p1[0],y=u*u*u*p0[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*p1[1];out.push(st.T(x,y));}}return out;}
export const bbox=st=>{const s=samples(st,60);const xs=s.map(p=>p[0]),ys=s.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
export function gap(a,b){const A=samples(a,80),B=samples(b,80);let m=1e9,at=null;for(const p of A)for(const q of B){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<m){m=d;at=[(p[0]+q[0])/2,(p[1]+q[1])/2]}}return {m,at};}
// place b (params) so that min gap == g, sliding along x; then ground both on baseline
export function compose(pa,pb,{g=3,base=null}={}){
  let a=stone(pa); if(base!=null){const bb=bbox(a);pa={...pa,y:pa.y+base-bb[3]};a=stone(pa);}
  let lo=-40,hi=40;for(let i=0;i<30;i++){const mid=(lo+hi)/2;const b=stone({...pb,x:pb.x+mid,...(base!=null?{}:{})});
    let bb=b;if(base!=null){const k=bbox(b);bb=stone({...pb,x:pb.x+mid,y:pb.y+base-k[3]});}
    const G=gap(a,bb).m; const inside=G<0.01; if(G>g)hi=mid;else lo=mid;}
  let fb={...pb,x:pb.x+(lo+hi)/2};if(base!=null){const k=bbox(stone(fb));fb.y+=base-k[3];}
  const b=stone(fb);return {a,b,pa,pb:fb,gap:gap(a,b)};
}
// center the pair in 100 box with given height
export function center(pa,pb,{h=76,w=84}={}){const A=bbox(stone(pa)),B=bbox(stone(pb));const x0=Math.min(A[0],B[0]),y0=Math.min(A[1],B[1]),x1=Math.max(A[2],B[2]),y1=Math.max(A[3],B[3]);
  const s=Math.min(h/(y1-y0),w/(x1-x0));const cx=(x0+x1)/2,cy=(y0+y1)/2;const tr=p=>({...p,x:50+(p.x-cx)*s,y:50+(p.y-cy)*s,t:p.t*s,b:p.b*s,l:p.l*s,r:p.r*s,skew:(p.skew||0)*s});return [tr(pa),tr(pb),{w:(x1-x0)*s}];}
