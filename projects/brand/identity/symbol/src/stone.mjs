// A stone: four extrema nodes, handles set per quadrant, then rotated/placed. Every curve is a single cubic per quadrant.
// q: [top-right, right-bottom, bottom-left, left-top] handle factors (0.552 = circle; higher = fuller/squarer)
export function stone({x=50,y=50,rot=0,t=30,b=30,l=18,r=18,q=[.56,.56,.56,.56],skew=0}){
  const a=rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  const T=(px,py)=>[x+px*c-py*s,y+px*s+py*c].map(v=>+v.toFixed(2));
  // nodes: top shifted by skew (stone leans its crown)
  const N=[[skew,-t],[r,0],[-skew*0.3,b],[-l,0]];
  const seg=(p0,p1,k0,k1,dir)=>{ // dir indicates tangent orientation
    return [p0,p1,k0,k1];
  };
  const [tp,rp,bp,lp]=N;
  const curves=[
    [tp,[tp[0]+q[0]*(r-tp[0]),tp[1]],[rp[0],rp[1]-q[0]*t],rp],
    [rp,[rp[0],rp[1]+q[1]*b],[bp[0]+q[1]*(r-bp[0]),bp[1]],bp],
    [bp,[bp[0]-q[2]*(l+bp[0]),bp[1]],[lp[0],lp[1]+q[2]*b],lp],
    [lp,[lp[0],lp[1]-q[3]*t],[tp[0]-q[3]*(l+tp[0]),tp[1]],tp],
  ];
  let d=`M${T(...tp)}`;for(const [,c1,c2,p] of curves)d+=`C${T(...c1)} ${T(...c2)} ${T(...p)}`;
  return {d:d+'Z',curves,T};
}
export function construction(st,col='#2a7fff'){
  const {curves,T}=st;let o='';
  for(const [p0,c1,c2,p1] of curves){const a=T(...p0),b=T(...c1),cc=T(...c2),e=T(...p1);
    o+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width=".35"/><line x1="${e[0]}" y1="${e[1]}" x2="${cc[0]}" y2="${cc[1]}" stroke="${col}" stroke-width=".35"/><circle cx="${b[0]}" cy="${b[1]}" r=".9" fill="${col}"/><circle cx="${cc[0]}" cy="${cc[1]}" r=".9" fill="${col}"/><rect x="${a[0]-1.2}" y="${a[1]-1.2}" width="2.4" height="2.4" fill="#fff" stroke="${col}" stroke-width=".4"/>`;}
  return o;
}
