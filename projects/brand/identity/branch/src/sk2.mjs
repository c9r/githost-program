import {limb,svg,INK,CLAY,CLAYD,SAND,PAPER,DARK,PAPERINK} from './lib.mjs';import fs from 'node:fs';
const tw=(a,b,e=1)=>t=>a+(b-a)*Math.pow(t,e);
// body as list of [d, role] role 'a' (ink) or 'b' (clay)
const S=[
['A1 rejoin, clay limb',[[limb([[46,98],[46,86],[46,78],[47,70]],[16,15],{end:'flat'}),'a'],[limb([[48,72],[24,60],[26,34],[48,28]],tw(13,10),{end:'flat'}),'a'],[limb([[47,30],[53,24],[58,16],[64,4]],tw(12,8)),'a'],[limb([[47,72],[70,60],[68,38],[49,29]],tw(10,7),{end:'tip'}),'b']]],
['A2 rejoin, leaning',[[limb([[38,98],[40,86],[42,80],[45,72]],[16,15],{end:'flat'}),'a'],[limb([[46,74],[26,66],[30,38],[56,30]],tw(13,10),{end:'flat'}),'a'],[limb([[55,32],[64,26],[72,18],[84,10]],tw(12,8)),'a'],[limb([[45,73],[66,64],[72,44],[56,31]],tw(10,7),{end:'tip'}),'b']]],
['A3 rejoin, one wood',[[limb([[46,98],[46,86],[46,78],[47,70]],[16,15],{end:'flat'}),'a'],[limb([[48,72],[24,60],[26,34],[48,28]],tw(13,10),{end:'flat'}),'a'],[limb([[47,30],[53,24],[58,16],[64,4]],tw(12,8)),'a'],[limb([[47,72],[66,60],[66,40],[49,29]],tw(9,8),{end:'flat'}),'a']]],
['B1 elbow, shoot',[[limb([[36,98],[36,72],[38,58],[44,50]],[19,16],{end:'round'}),'a'],[limb([[42,52],[52,40],[66,38],[84,34]],tw(16,10)),'a'],[limb([[43,50],[44,38],[42,26],[38,12]],tw(10,6)),'b']]],
['B2 knuckle, two shoots',[[limb([[14,70],[34,70],[46,64],[54,52]],[18,15],{end:'round',start:'flat'}),'a'],[limb([[54,54],[56,38],[54,24],[48,10]],tw(12,7)),'a'],[limb([[55,54],[66,46],[76,44],[88,40]],tw(10,7)),'b']]],
['B3 elbow, low shoot',[[limb([[30,98],[30,70],[34,50],[50,38]],[19,15],{end:'round'}),'a'],[limb([[48,40],[60,32],[72,32],[86,26]],tw(15,9)),'a'],[limb([[34,66],[48,60],[58,58],[70,60]],tw(9,5)),'b']]],
['C1 two into one',[[limb([[28,98],[30,80],[40,62],[49,50]],tw(14,13),{end:'flat'}),'a'],[limb([[49,52],[50,38],[50,24],[52,6]],tw(15,9)),'a'],[limb([[72,98],[70,80],[60,62],[50,52]],tw(13,10),{end:'flat'}),'b']]],
['C2 the lean, grown in',[[limb([[38,98],[38,70],[38,40],[42,6]],tw(18,11,.9)),'a'],[limb([[80,96],[74,76],[58,58],[42,46]],tw(14,9),{end:'tip'}),'b']]],
['C3 lean grown, fused high',[[limb([[36,98],[36,70],[38,40],[44,6]],tw(18,11,.9)),'a'],[limb([[78,98],[76,70],[62,44],[42,30]],tw(14,8),{end:'tip'}),'b']]],
['E1 graft, slant seam',[[limb([[40,98],[40,80],[42,66],[46,56]],[17,15],{end:'flat'}),'a'],[limb([[46,56],[50,44],[58,28],[72,10]],tw(15,8),{start:'flat'}),'b']]],
['E2 graft, cleft',[[ 'M33,98 L33,58 C33,54 36,50 40,50 L50,58 L60,50 C64,50 67,54 67,58 L67,98Z','a'],[limb([[50,60],[51,42],[56,26],[66,10]],tw(12,7),{start:'tip'}),'b']]],
['F brush fork, one ink',[[limb([[24,96],[34,70],[52,44],[80,10]],t=>15*(1-t)+3*t,{start:'round',end:'round'}),'a'],[limb([[42,60],[46,46],[42,34],[32,22]],t=>9*(1-t)+3*t,{start:'round',end:'round'}),'a']]],
];
const C={paper:{a:INK,b:CLAY},clay:{a:INK,b:SAND},dark:{a:PAPERINK,b:CLAYD},sand:{a:INK,b:CLAY}};
const body=(L,g)=>L.map(([d,r])=>`<path d="${d}" fill="${C[g][r]}"/>`).join('');
const tile=(L,px,g,bg)=>`<div style="width:${px}px;height:${px}px;border-radius:${px*.22}px;background:${bg};display:flex;align-items:center;justify-content:center;overflow:hidden">${svg(body(L,g),{w:px*.8})}</div>`;
let cells=S.map(([n,L])=>`<div class="c"><div class="big">${svg(body(L,'paper'),{w:170})}</div><div class="row">${tile(L,56,'clay',CLAY)}${tile(L,32,'dark',DARK)}${tile(L,16,'clay',CLAY)}${svg(body(L,'paper'),{w:16})}</div><div class="n">${n}</div></div>`).join('');
fs.writeFileSync('sk2.html',`<html><head><style>@font-face{font-family:H;src:url(${process.env.TMPDIR}/tools/node_modules/@fontsource/host-grotesk/files/host-grotesk-latin-500-normal.woff2)}body{margin:0;background:${PAPER};font-family:H;color:${INK};padding:36px}.g{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}.c{background:#faf8f3;border-radius:10px;padding:12px}.big{display:flex;justify-content:center}.row{display:flex;gap:10px;align-items:center;margin-top:8px}.n{font-size:13px;margin-top:8px}</style></head><body><div class="g">${cells}</div></body></html>`);
export {S,C,body};
