// 16px favicon, placed by hand. K ink, S sand, C clay, k ink/clay 50%, s sand/clay 50%, c clay at 50% alpha (corner), . clear
export const FAV16=[
'.cCCCCCCCCCCCCc.',
'cCCCCCCCCCCCCCCc',
'CCCCCCCCCCCCCCCC',
'CCCCkkCCCCCCCCCC',
'CCCkKKkCCCCCCCCC',
'CCkKKKKCCssCCCCC',
'CCKKKKKCsSSSsCCC',
'CCKKKKKCSSSSSsCC',
'CCKKKKKCsSSSSSCC',
'CCKKKKKCCSSSSSCC',
'CCkKKKkCCsSSSSCC',
'CCCkKkCCCCsSSsCC',
'CCCCCCCCCCCssCCC',
'CCCCCCCCCCCCCCCC',
'cCCCCCCCCCCCCCCc',
'.cCCCCCCCCCCCCc.'];
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export function pixSVG(grid,{ink='#1d1a17',sand='#f1ece2',clay='#c2492f',bg=null}={}){const P={K:[ink,1],S:[sand,1],C:[clay,1],k:[mix(ink,clay,.5),1],s:[mix(sand,clay,.5),1],c:[clay,.5]};let r='';
 grid.forEach((row,y)=>[...row].forEach((ch,x)=>{if(P[ch])r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${P[ch][0]}"${P[ch][1]<1?` fill-opacity="${P[ch][1]}"`:''}/>`}));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges">${r}</svg>`;}
