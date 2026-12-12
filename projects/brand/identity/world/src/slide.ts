// the slide: disk radius r at (cx,cy), cut at y = cy + c, gap g, top moved left by s/2, bottom right by s/2
export function slide({r=31,c=0,g=3,s=20,top,bot,ghost=null,cx=50,cy=50,id='s'}){
  const yc=cy+c;
  // top cap: chord at y=yc-g/2
  const seg=(y,upper)=>{const dy=y-cy;const hx=Math.sqrt(Math.max(0,r*r-dy*dy));const large=(upper? dy>0: dy<0)?1:0;
    return upper?`M${(cx-hx).toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${large} 1 ${(cx+hx).toFixed(2)} ${y.toFixed(2)}Z`
                :`M${(cx+hx).toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 ${large} 1 ${(cx-hx).toFixed(2)} ${y.toFixed(2)}Z`;};
  const T=seg(yc-g/2,true),B=seg(yc+g/2,false);
  return (ghost?`<path d="${T}" fill="${ghost}"/>`:'')+`<path d="${T}" fill="${top}" transform="translate(${-s/2} 0)"/><path d="${B}" fill="${bot}" transform="translate(${s/2} 0)"/>`;
}
