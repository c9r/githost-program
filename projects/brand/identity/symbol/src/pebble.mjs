// found-looking pebble: ellipse with low harmonic perturbation, smoothed by closed Catmull-Rom
export function pebble({cx=50,cy=50,rx=20,ry=30,rot=0,h=[],n=10,flat=0,flatAt=90}){
  const pts=[];
  for(let i=0;i<n;i++){const t=i/n*2*Math.PI;let k=1;for(const [a,f,ph] of h)k+=a*Math.cos(f*t+ph);
    let x=rx*k*Math.cos(t),y=ry*k*Math.sin(t);
    if(flat){const d=Math.cos(t-flatAt*Math.PI/180);if(d>0)y*= (1-flat*d*d);} // flatten one side (vertical only)
    const r=rot*Math.PI/180;pts.push([cx+x*Math.cos(r)-y*Math.sin(r),cy+x*Math.sin(r)+y*Math.cos(r)]);}
  let d=`M${pts[0].map(v=>v.toFixed(2))}`;
  for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
    const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
    d+=`C${c1.map(v=>v.toFixed(2))} ${c2.map(v=>v.toFixed(2))} ${p2.map(v=>v.toFixed(2))}`;}
  return d+'Z';
}
