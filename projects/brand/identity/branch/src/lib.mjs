// Tapered-branch drawing: a centerline cubic, widths along it, outline fitted with smooth cubics.
export const INK='#1d1a17',CLAY='#c2492f',CLAYD='#d0573c',SAND='#f1ece2',PAPER='#f4f1ea',DARK='#151311',PAPERINK='#ece8e1';
const bz=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
const bzd=(p,t)=>{const u=1-t;return [0,1].map(i=>3*u*u*(p[1][i]-p[0][i])+6*u*t*(p[2][i]-p[1][i])+3*t*t*(p[3][i]-p[2][i]))};
const f=n=>+n.toFixed(2);
// Catmull-Rom (open) through points -> cubic segments string (no M)
function cr(pts,k=1/6){let s='';for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
 const c1=[p1[0]+(p2[0]-p0[0])*k,p1[1]+(p2[1]-p0[1])*k],c2=[p2[0]-(p3[0]-p1[0])*k,p2[1]-(p3[1]-p1[1])*k];s+=`C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`}return s}
// w: function t->width, or [w0,w1] linear; ends: 'flat'|'round'|'tip'
export function limb(p,w,{start='flat',end='round',n=10}={}){const W=typeof w=='function'?w:(t)=>w[0]+(w[1]-w[0])*t;
 const L=[],R=[];for(let i=0;i<=n;i++){const t=i/n,c=bz(p,t),d=bzd(p,t),m=Math.hypot(...d)||1,nx=-d[1]/m,ny=d[0]/m,h=W(t)/2;L.push([c[0]+nx*h,c[1]+ny*h]);R.push([c[0]-nx*h,c[1]-ny*h])}
 const e=bz(p,1),d1=bzd(p,1),m1=Math.hypot(...d1),tx=d1[0]/m1,ty=d1[1]/m1,he=W(1)/2;
 const s=bz(p,0),d0=bzd(p,0),m0=Math.hypot(...d0),sx=-d0[0]/m0,sy=-d0[1]/m0,hs=W(0)/2;
 let path=`M${f(L[0][0])},${f(L[0][1])}`+cr(L);
 const capE=end=='round'?`C${f(L[n][0]+tx*he*1.1)},${f(L[n][1]+ty*he*1.1)} ${f(R[n][0]+tx*he*1.1)},${f(R[n][1]+ty*he*1.1)} ${f(R[n][0])},${f(R[n][1])}`:end=='tip'?`L${f(e[0]+tx*he*2)},${f(e[1]+ty*he*2)}L${f(R[n][0])},${f(R[n][1])}`:`L${f(R[n][0])},${f(R[n][1])}`;
 path+=capE+cr([...R].reverse()).replace(/^/,'');
 path+=start=='round'?`C${f(R[0][0]+sx*hs*1.1)},${f(R[0][1]+sy*hs*1.1)} ${f(L[0][0]+sx*hs*1.1)},${f(L[0][1]+sy*hs*1.1)} ${f(L[0][0])},${f(L[0][1])}Z`:'Z';
 return path}
export const svg=(body,{vb='0 0 100 100',w,h}={})=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${w?` width="${w}" height="${h??w}"`:''}>${body}</svg>`;
export const P=(d,fill)=>`<path d="${d}" fill="${fill}" fill-rule="nonzero"/>`;
