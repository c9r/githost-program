// 16px drawings in a 16-unit grid, pixel-snapped
export const N='#141A36',Y='#F7B21B',P='#F7F3EA';
const cap=(cx,cy,r,yc)=>{const dy=yc-cy,hx=Math.sqrt(r*r-dy*dy);return `M${(cx-hx).toFixed(2)} ${yc}A${r} ${r} 0 0 1 ${(cx+hx).toFixed(2)} ${yc}Z`};
const body=(cx,cy,r,yc)=>{const dy=yc-cy,hx=Math.sqrt(r*r-dy*dy);return `M${(cx+hx).toFixed(2)} ${yc}A${r} ${r} 0 1 1 ${(cx-hx).toFixed(2)} ${yc}Z`};
export function fav16(kind,{tile=N,capC=P,bodyC=Y,rx=3.5}={}){
  const r=4.7,cy=8.7,yc=7,s=2.1;
  const g= kind=='gap'?0.9:0;
  const t=`<rect width="16" height="16" rx="${rx}" fill="${tile}"/>`;
  if(kind=='notch') return t+`<path d="${cap(8-s,cy,r,yc)}" fill="${bodyC}"/><path d="${body(8+s,cy,r,yc)}" fill="${bodyC}"/>`;
  return t+`<path d="${cap(8-s,cy,r,yc-g/2)}" fill="${capC}"/><path d="${body(8+s,cy,r,yc+g/2)}" fill="${bodyC}"/>`;
}
export const svg16=(inner,px)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${px}" height="${px}" style="flex:none">${inner}</svg>`;
// hand-drawn pixel version for 16px exactly (1x). rows: [y, x0, x1, color]
export function pix16(){const P_='#F7F3EA',Y_='#F7B21B',N_='#141A36';
 const rows=[[4,4,8,P_],[5,3,9,P_],[6,2,10,P_],[8,6,14,Y_],[9,6,14,Y_],[10,6,14,Y_],[11,7,13,Y_],[12,8,12,Y_]];
 let s=`<path d="M2 0H14V1H15V2H16V14H15V15H14V16H2V15H1V14H0V2H1V1H2Z" fill="${N_}"/>`;
 for(const [y,a,b,c] of rows)s+=`<rect x="${a}" y="${y}" width="${b-a+1}" height="1" fill="${c}"/>`;
 return `<g shape-rendering="crispEdges">${s}</g>`;}
