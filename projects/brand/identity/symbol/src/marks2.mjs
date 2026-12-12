const C=(x,y,r,f='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${f}/>`;
const R=(x,y,w,h,rx=0,f='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${f}/>`;
const P=(d,f='')=>`<path d="${d}" ${f}/>`;
const S=(d,w=14,cap='round',c='currentColor')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const A='fill="var(--a)"';
const halves=(g,off,r=36,acc=false)=>P(`M${50-g/2},${50+off/2-r} A${r},${r} 0 0 0 ${50-g/2},${50+off/2+r}Z`)+P(`M${50+g/2},${50-off/2-r} A${r},${r} 0 0 1 ${50+g/2},${50-off/2+r}Z`,acc?A:'');
const cup=(by,br=13,w=14,acc=true)=>S('M18,46 A32,32 0 0 0 82,46',w,'round')+C(50,by,br,acc?A:'');
export const marks=[
['A1 halves, small step',halves(6,8)],
['A2 halves, big step',halves(6,22)],
['A3 halves, touching',halves(0,16)],
['A4 halves, one clay',halves(6,14,36,true)],
['A5 halves, horizontal',`<g transform="rotate(90 50 50)">${halves(6,14)}</g>`],
['A6 halves, 45°',`<g transform="rotate(-45 50 50)">${halves(6,14)}</g>`],
['A7 half disc + half square',P('M47,22 A36,36 0 0 0 47,94Z')+P('M53,6 H76 A10,10 0 0 1 86,16 V68 A10,10 0 0 1 76,78 H53Z')],
['A8 half square + half disc',P('M47,22 H24 A10,10 0 0 0 14,32 V84 A10,10 0 0 0 24,94 H47Z')+P('M53,6 A36,36 0 0 1 53,78Z',A)],
['A9 halves, superellipse',P('M47,20 C20,20 14,30 14,56 C14,82 20,92 47,92Z')+P('M53,8 C80,8 86,18 86,44 C86,70 80,80 53,80Z')],
['A10 three slices',P('M30,24 A34,34 0 0 0 30,84Z')+R(34,16,32,68)+P('M70,8 A34,34 0 0 1 70,76Z')],
['A11 step, outlined',`<g fill="none" stroke="currentColor" stroke-width="9">${halves(10,16,32).replace(/<path /g,'<path stroke-linejoin="round" ')}</g>`],
['A12 halves in tile',R(4,4,92,92,22)+`<g fill="var(--bg)" transform="translate(50 50) scale(.62) translate(-50 -50)">${halves(7,16)}</g>`],
['B1 pebbles, both ink',P('M20,70 C14,48 24,26 40,24 C54,22 56,40 52,58 C48,76 26,86 20,70Z')+P('M58,80 C50,62 56,36 72,32 C86,30 90,48 86,64 C82,80 66,94 58,80Z')],
['B2 pebbles, closer',P('M22,72 C14,50 22,24 40,22 C56,20 60,40 56,58 C52,76 30,90 22,72Z')+P('M52,78 C46,60 52,36 70,30 C86,26 92,46 88,62 C84,80 62,94 52,78Z',A)],
['B3 big & small',P('M14,66 C8,38 26,14 48,16 C68,18 70,44 64,64 C58,86 22,92 14,66Z')+P('M66,84 C62,72 66,58 76,56 C86,54 90,66 88,74 C86,84 72,92 66,84Z',A)],
['B4 pebbles, leaning in',`<g transform="rotate(-8 50 50)">${P('M18,72 C12,48 26,22 42,22 C56,22 56,44 52,60 C48,78 24,90 18,72Z')}</g>`+`<g transform="rotate(14 50 50)">${P('M56,80 C50,60 56,34 72,32 C86,30 90,50 86,66 C82,82 64,94 56,80Z',A)}</g>`],
['B5 three pebbles',P('M10,70 C6,52 14,36 26,36 C38,36 40,50 36,64 C32,78 14,84 10,70Z')+P('M38,76 C34,54 42,26 56,24 C70,22 72,44 68,60 C64,78 44,92 38,76Z',A)+P('M70,74 C66,60 70,46 80,46 C90,46 92,58 90,66 C88,78 74,86 70,74Z')],
['B6 pebble pair, tile',R(4,4,92,92,22)+`<g transform="translate(50 50) scale(.66) translate(-50 -50)">`+P('M20,70 C14,48 24,26 40,24 C54,22 56,40 52,58 C48,76 26,86 20,70Z','fill="var(--bg)"')+P('M58,80 C50,62 56,36 72,32 C86,30 90,48 86,64 C82,80 66,94 58,80Z',A)+`</g>`],
['C1 ball lifted',cup(22)],
['C2 ball in the bowl',cup(44)],
['C3 ball breaks the rim',cup(32,15)],
['C4 smaller ball, high',cup(16,9)],
['C5 deep bowl, ink ball',S('M16,40 A34,34 0 0 0 84,40',16)+C(50,34,12)],
['C6 flat bowl',S('M14,58 Q50,90 86,58',14)+C(50,34,14,A)],
['C7 bowl as solid',P('M12,44 H88 A38,38 0 0 1 12,44Z')+C(50,22,14,A)],
['C8 open arms',S('M14,30 C18,60 32,72 50,72 C68,72 82,60 86,30',14)+C(50,34,13,A)],
['C9 cup + ball, tile',R(4,4,92,92,22)+`<g transform="translate(50 52) scale(.64) translate(-50 -50)">${S('M18,46 A32,32 0 0 0 82,46',15,'round','var(--bg)')}${C(50,20,13,A)}</g>`],
['C10 tilted, ball rolling',`<g transform="rotate(-16 50 50)">${S('M18,50 A32,32 0 0 0 82,50',14)}</g>`+C(66,26,12,A)],
['D1 hook, softer',S('M34,14 V58 A20,20 0 0 0 74,58 V50',20)],
['D2 loop, single stroke',S('M24,78 C24,28 82,24 72,56 C64,80 32,68 42,44 C50,26 80,24 84,40',13)],
['D3 hook holds a dot',S('M30,14 V56 A20,20 0 0 0 70,56',18)+C(70,30,11,A)],
['D4 swoop up',S('M16,40 C24,82 70,84 84,22',16)],
];
