import {oklch,fromOklch,cr,lum,dE} from './col.mjs';
const PAPER='#f6f3ec',DPAGE='#151311',DCANVAS='#201d1a',DTXT='#ece8e1';
const fit=(C,H,target)=>{let lo=.2,hi=.9;for(let i=0;i<40;i++){const m=(lo+hi)/2;lum(fromOklch(m,C,H))<target?lo=m:hi=m}return fromOklch((lo+hi)/2,C,H)};
const LIGHT={umber:'#6e5443',graphite:'#3b3835',steel:'#3f6582',indigo:'#4a5180'};
const [mossC,mossH,roseC,roseH,dk]=JSON.parse(process.argv[2]);
const avgLum=Object.values(LIGHT).filter((_,i)=>i!=1).reduce((s,h)=>s+lum(h),0)/3;
LIGHT.moss=fit(mossC,mossH,avgLum);LIGHT.rose=fit(roseC,roseH,avgLum);
const DT=.131;const DARK={};for(const [n,[C,H]] of Object.entries(dk))DARK[n]=fit(C,H,n=='graphite'?.125:DT);
const order=['slate→moss','indigo','umber','graphite','steel','taupe→rose'];const names=['moss','indigo','umber','graphite','steel','rose'];
for(const n of names){const l=LIGHT[n],d=DARK[n];console.log(n.padEnd(9),l,oklch(l).map(x=>x.toFixed(3)).join(' '),'paper',cr(l,PAPER).toFixed(2),'| dark',d,oklch(d).map(x=>x.toFixed(3)).join(' '),'txt',cr(d,DTXT).toFixed(2),'page',cr(d,DPAGE).toFixed(2))}
const S={green:['#1f7a3d','#6dd08a'],red:['#b8302a','#ff8a7e'],amber:['#8a5200','#e8b05a'],plum:['#7c3b77','#d9a3d3'],clay:['#c2492f','#d0573c']};
let mn=[9];for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const a=names[i],b=names[j],e=dE(LIGHT[a],LIGHT[b]),f=dE(DARK[a],DARK[b]);if(e<.07||f<.07)console.log('  close',a,b,e.toFixed(3),f.toFixed(3));mn=Math.min(e,f)<mn[0]?[Math.min(e,f),a+'/'+b]:mn}
console.log('min pair',mn[0].toFixed(3),mn[1]);for(const n of ['moss','rose'])console.log('  nearest state',n,Object.entries(S).map(([k,v])=>[k,dE(LIGHT[n],v[0])]).sort((a,b)=>a[1]-b[1])[0].map(x=>typeof x=='number'?x.toFixed(3):x).join(' '));
console.log(JSON.stringify(names.map(n=>[n,LIGHT[n],DARK[n]])));
