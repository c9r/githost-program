export const rad = a => a*Math.PI/180;
export const pt = (cx,cy,r,a) => [+(cx+r*Math.cos(rad(a))).toFixed(2), +(cy+r*Math.sin(rad(a))).toFixed(2)];
export function arc(cx,cy,r,a0,a1){const [x0,y0]=pt(cx,cy,r,a0),[x1,y1]=pt(cx,cy,r,a1);const large=Math.abs(a1-a0)>180?1:0;const sw=a1>a0?1:0;return `M${x0} ${y0}A${r} ${r} 0 ${large} ${sw} ${x1} ${y1}`;}
export function arcTo(cx,cy,r,a0,a1){const [x1,y1]=pt(cx,cy,r,a1);const large=Math.abs(a1-a0)>180?1:0;const sw=a1>a0?1:0;return `A${r} ${r} 0 ${large} ${sw} ${x1} ${y1}`;}
export const S=(d,c,w,cap='round',extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round" ${extra}/>`;
export const P=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
export const C=(cx,cy,r,c,extra='')=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${extra}/>`;
export const R=(x,y,w,h,rx,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" ${extra}/>`;
export const G=(t,inner)=>`<g transform="${t}">${inner}</g>`;
export const svg=(inner,size=100,vb='0 0 100 100')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}">${inner}</svg>`;
