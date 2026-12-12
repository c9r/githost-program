import {mk,VF} from './mark.mjs';import {samples} from './fit.mjs';
const g=+(process.argv[2]||6),inner=+(process.argv[3]||.8),dy=+(process.argv[4]||0);
const st=mk(VF,g);
const poly=s=>samples(s,60).map(([x,y])=>[50+(x-50)*inner,50+(y-50)*inner+dy]);
const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!=(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
const P=st.map(poly);const N=8;
for(let r=0;r<16;r++){let line='';for(let c=0;c<16;c++){const cov=[0,0];for(let a=0;a<N;a++)for(let b=0;b<N;b++){const x=(c+(b+.5)/N)*100/16,y=(r+(a+.5)/N)*100/16;P.forEach((p,i)=>{if(inP(p,x,y))cov[i]++})}
 const k=Math.round(cov[0]/N/N*9),s=Math.round(cov[1]/N/N*9);line+=k>0?(k>=7?'K':k>=3?'k':'·'):s>0?(s>=7?'S':s>=3?'s':'·'):'C';}console.log(line)}
