import fs from 'node:fs';import {load,word} from './wm.mjs';
import {slide} from '../w/slide.mjs';
const N='#141A36',Y='#F7B21B',P='#F7F3EA';
const contours=d=>d.split(/(?=M)/).filter(Boolean);
const bbox=c=>{const n=c.match(/-?\d+(\.\d+)?/g).map(Number);let xs=[],ys=[];for(let i=0;i+1<n.length;i+=2){xs.push(n[i]);ys.push(n[i+1])}return {x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}};
// option builders return {svg, w, h} at size S with ink color
const S=100;
function optA(ink,cap){ // Schibsted, tittle as a slid half-disk
 const f=load('schibsted-grotesk',600);const W=word(f,'githost',S,0,S*0.95,-0.025);let out='';
 for(const g of W.glyphs){let d=g.path.toPathData(2);if(g.ch=='i'){const cs=contours(d);const bb=cs.map(bbox);let k=bb.reduce((m,b,i)=>b.y0<bb[m].y0?i:m,0);const t=bb[k];cs.splice(k,1);d=cs.join('');const r=(t.x1-t.x0)*0.62,cx=(t.x0+t.x1)/2-r*0.35,cy=t.y1;out+=`<path d="M${cx-r} ${cy}A${r} ${r} 0 0 1 ${cx+r} ${cy}Z" fill="${cap}"/>`;}out+=`<path d="${d}" fill="${ink}"/>`;}
 return {svg:out,w:W.w,h:S*1.2};}
function optB(ink,top,bot){ // Albert Sans, the o is the slide
 const f=load('albert-sans',600);const W=word(f,'githost',S,0,S*0.95,-0.02);let out='';
 for(const g of W.glyphs){const d=g.path.toPathData(2);if(g.ch=='o'){const bb=bbox(d);const r=(bb.y1-bb.y0)/2*1.0;const cx=(bb.x0+bb.x1)/2,cy=(bb.y0+bb.y1)/2;const k=Math.min(r/29,(bb.x1-bb.x0)*1.08/81);out+=`<g transform="translate(${cx-50*k} ${cy-50*k}) scale(${k})">${slide({c:-8,g:3.2,s:20,r:29,top,bot})}</g>`;}else out+=`<path d="${d}" fill="${ink}"/>`;}
 return {svg:out,w:W.w,h:S*1.2};}
function optC(ink,id){ // Funnel Sans, the word cut once and stepped
 const f=load('funnel-sans',600);const base=S*0.95;const W=word(f,'githost',S,0,base,-0.02);const d=W.glyphs.map(g=>g.path.toPathData(2)).join('');
 const yc=base-W.xh*0.64,gap=W.xh*0.055,st=W.xh*0.075;
 return {svg:`<defs><clipPath id="${id}t"><rect x="-50" y="-50" width="2000" height="${yc-gap/2+50}"/></clipPath><clipPath id="${id}b"><rect x="-50" y="${yc+gap/2}" width="2000" height="500"/></clipPath></defs><g clip-path="url(#${id}t)"><path d="${d}" fill="${ink}" transform="translate(${-st} 0)"/></g><g clip-path="url(#${id}b)"><path d="${d}" fill="${ink}" transform="translate(${st} 0)"/></g>`,w:W.w,h:S*1.2};}
const MK=(top,bot,h)=>{const k=h/62;return `<svg viewBox="9 19 84 62" width="${84*k}" height="${h}" style="flex:none">${slide({c:-8,g:2.5,s:24,r:29,top,bot})}</svg>`};
const show=(o,h)=>`<svg viewBox="-6 0 ${o.w+12} ${o.h}" height="${h}" width="${(o.w+12)*h/o.h}" style="flex:none">${o.svg}</svg>`;
const opts=[
 ['A · Schibsted Grotesk, drawn','Sturdy and editorial, with a double-story g that nobody in the category uses. The dot on the i is a half-disk, the mark’s cap stepped left. The word is plain and only the dot carries the cut, so it reads at any size.',m=>m=='l'?optA(N,Y):optA(P,Y)],
 ['B · Albert Sans, the o is the slide','Open and friendly, and its o is the mark itself. It reads instantly as one family. But the joke wears thin at small sizes, and every name has to have an o: githost and longroom do, stet doesn’t.',m=>m=='l'?optB(N,N,Y):optB(P,P,Y)],
 ['C · Funnel Sans, cut once','The whole word is cut where the mark is cut and stepped a hairline. It’s the strongest family link, and it’s striking at hero sizes. Below about 28px the cut closes and the word goes fuzzy, so it needs a second drawing for small sizes. Worse, seen cold, a line through a word reads as a strikethrough: deleted.',m=>optC(m=='l'?N:P,'c'+m+Math.random().toString(36).slice(2,6))]];
const head=fs.readFileSync(process.env.TMPDIR+'/w/b13.html','utf8').split('</style>')[0]+'</style>';
let h=head+`<div class=bh><h1>Refine 2 · the wordmark, drawn</h1><p>Not Bricolage: three of four designers chose it. I surveyed eight less-seen open grotesques and drew three wordmarks, each tied to the mark's cut-and-step in a different way. Each is shown large, in the lockup by day and night, and at header size.</p></div>`;
for(const [t,d,fn] of opts){const L=fn('l'),D=fn('d');
 h+=`<div style="display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:16px;padding:0 56px 16px"><div style="background:${P};border-radius:6px;padding:26px 30px"><div style="font:620 19px Brico">${t}</div><div style="font-size:14px;color:#3B4270;margin:6px 0 16px">${d}</div>${show(L,130)}</div>
 <div style="background:#fff;border-radius:6px;display:flex;flex-direction:column;justify-content:center;gap:26px;padding:24px"><div style="display:flex;align-items:center;gap:14px">${MK(N,Y,46)}${show(L,66)}</div><div style="display:flex;align-items:center;gap:8px;border-top:1px solid #E3DDD0;padding-top:20px">${MK(N,Y,15)}${show(L,22)}<span style="font:500 13px RHT;margin-left:16px">Overview</span></div></div>
 <div style="background:${N};border-radius:6px;display:flex;flex-direction:column;justify-content:center;gap:26px;padding:24px"><div style="display:flex;align-items:center;gap:14px">${MK(P,Y,46)}${show(D,66)}</div><div style="display:flex;align-items:center;gap:8px;border-top:1px solid #2E3770;padding-top:20px">${MK(P,Y,15)}${show(D,22)}<span style="font:500 13px RHT;margin-left:16px;color:${P}">Overview</span></div></div></div>`;}
h+=`<div style="margin:4px 56px 48px;background:#141A36;color:#F7F3EA;border-radius:6px;padding:20px 26px;font:400 16px RHT"><b style="font:620 19px Brico;color:#F7B21B">Chosen: A.</b> The word stays plain and readable at 12px, and the cut lives in one small saffron half-disk where the i’s dot would be: the sun, at the size of a letter. It carries over to any name with an i or a j, and where there isn’t one, the word stands plain beside the mark. Schibsted Grotesk is open (OFL) and rarely seen in developer tools.</div>`;fs.writeFileSync('r2.html',h);
export {optA,optB,optC};
