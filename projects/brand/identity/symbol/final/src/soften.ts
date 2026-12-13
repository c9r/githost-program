// Soften terminals: straight segments about one stroke long (the cut ends of strokes) become shallow convex curves,
// bulging outward by `k` of their length: the same gentle curvature as the stones' crowns.
const flat=(cmds)=>{const cs=[];let cur=[];let p=[0,0],st=[0,0];for(const c of cmds){if(c.type==='M'){if(cur.length)cs.push(cur);cur=[[c.x,c.y]];p=[c.x,c.y];st=p}else if(c.type==='L'){cur.push([c.x,c.y]);p=[c.x,c.y]}else if(c.type==='Q'){for(let t=.25;t<=1;t+=.25){const u=1-t;cur.push([u*u*p[0]+2*u*t*c.x1+t*t*c.x,u*u*p[1]+2*u*t*c.y1+t*t*c.y])}p=[c.x,c.y]}else if(c.type==='C'){for(let t=.25;t<=1;t+=.25){const u=1-t;cur.push([u*u*u*p[0]+3*u*u*t*c.x1+3*u*t*t*c.x2+t*t*t*c.x,u*u*u*p[1]+3*u*u*t*c.y1+3*u*t*t*c.y2+t*t*t*c.y])}p=[c.x,c.y]}}if(cur.length)cs.push(cur);return cs};
const inside=(cs,x,y)=>{let c=false;for(const P of cs)for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
export function soften(path,{min=6,max=17,k=0.16,skipFlat=null}={}){const cmds=path.commands;const cs=flat(cmds);let p=[0,0],start=[0,0];const out=[];
  for(const c of cmds){
    if(c.type==='M'){start=[c.x,c.y];p=start;out.push(c);continue}
    let tx=c.type==='Z'?start[0]:c.x,ty=c.type==='Z'?start[1]:c.y;
    if(c.type==='L'||c.type==='Z'){const dx=tx-p[0],dy=ty-p[1],L=Math.hypot(dx,dy);
      const horizontal=Math.abs(dy)<0.01*L,onLine=skipFlat&&horizontal&&skipFlat.some(y=>Math.abs(ty-y)<0.6);
      if(L>=min&&L<=max&&!onLine){const mx=(p[0]+tx)/2,my=(p[1]+ty)/2,nx=-dy/L,ny=dx/L;const s=inside(cs,mx+nx*0.8,my+ny*0.8)?-1:1;
        out.push({type:'Q',x1:mx+s*nx*L*k*2,y1:my+s*ny*L*k*2,x:tx,y:ty});if(c.type==='Z')out.push({type:'Z'});p=[tx,ty];continue}}
    out.push(c);if(c.type!=='Z')p=[c.x,c.y];else p=start;}
  const f=v=>+v.toFixed(2);return out.map(c=>c.type==='M'||c.type==='L'?`${c.type}${f(c.x)} ${f(c.y)}`:c.type==='Q'?`Q${f(c.x1)} ${f(c.y1)} ${f(c.x)} ${f(c.y)}`:c.type==='C'?`C${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ${f(c.x)} ${f(c.y)}`:'Z').join('');}
