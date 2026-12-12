import {pebble as pb} from './pebble.mjs';
const P=(d,f='')=>`<path d="${d}" ${f}/>`;
const A='fill="var(--a)"';
const S=(d,w=12,cap='round')=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const egg=[[0.06,1,0.4],[0.035,2,1.2],[0.02,3,2.1]];
const egg2=[[0.07,1,2.6],[0.03,2,0.3],[0.025,3,1]];
const pair=(a,b,ink2=false)=>P(pb(a))+P(pb(b),ink2?'':A);
export const marks=[
['P1 apart, upright',pair({cx:32,cy:52,rx:15,ry:28,rot:0,h:egg},{cx:68,cy:52,rx:15,ry:28,rot:0,h:egg2})],
['P2 clay leans on ink',pair({cx:34,cy:52,rx:16,ry:29,rot:0,h:egg},{cx:64,cy:54,rx:16,ry:28,rot:-22,h:egg2})],
['P3 ink leans on clay',pair({cx:36,cy:54,rx:16,ry:28,rot:22,h:egg},{cx:66,cy:52,rx:16,ry:29,rot:0,h:egg2})],
['P4 leaning together, Λ',pair({cx:36,cy:52,rx:15,ry:30,rot:16,h:egg},{cx:64,cy:52,rx:15,ry:30,rot:-16,h:egg2})],
['P5 Λ, touching at top',pair({cx:38,cy:52,rx:15,ry:31,rot:20,h:egg},{cx:62,cy:52,rx:15,ry:31,rot:-20,h:egg2})],
['P6 V, apart at top',pair({cx:36,cy:50,rx:15,ry:30,rot:-16,h:egg},{cx:64,cy:50,rx:15,ry:30,rot:16,h:egg2})],
['P7 big ink, small clay leaning',pair({cx:38,cy:50,rx:22,ry:34,rot:8,h:egg},{cx:72,cy:64,rx:12,ry:20,rot:-24,h:egg2})],
['P8 big clay, small ink',pair({cx:30,cy:62,rx:12,ry:22,rot:22,h:egg},{cx:62,cy:50,rx:22,ry:34,rot:-6,h:egg2})],
['P9 overlapping, clay in front',P(pb({cx:40,cy:50,rx:18,ry:32,rot:10,h:egg}))+P(pb({cx:60,cy:52,rx:18,ry:31,rot:-14,h:egg2}),A)],
['P10 overlap, lens knocked out',P(pb({cx:40,cy:50,rx:18,ry:32,rot:10,h:egg}))+P(pb({cx:60,cy:52,rx:18,ry:31,rot:-14,h:egg2}),A)+`<clipPath id="k10"><path d="${pb({cx:40,cy:50,rx:18,ry:32,rot:10,h:egg})}"/></clipPath><path clip-path="url(#k10)" d="${pb({cx:60,cy:52,rx:18,ry:31,rot:-14,h:egg2})}" fill="var(--bg)"/>`],
['P11 cheek to cheek',pair({cx:34,cy:50,rx:18,ry:26,rot:28,h:egg},{cx:66,cy:50,rx:18,ry:26,rot:-28,h:egg2})],
['P12 rounder, nestled',pair({cx:36,cy:56,rx:22,ry:24,rot:0,h:egg},{cx:68,cy:40,rx:16,ry:18,rot:0,h:egg2})],
['P13 a tall one, a low one',pair({cx:36,cy:48,rx:15,ry:34,rot:4,h:egg},{cx:66,cy:66,rx:17,ry:18,rot:-10,h:egg2})],
['P14 heads together',pair({cx:34,cy:54,rx:16,ry:28,rot:26,h:egg},{cx:64,cy:46,rx:16,ry:28,rot:-34,h:egg2})],
['P15 on a common ground',pair({cx:34,cy:52,rx:16,ry:30,rot:10,h:egg,flat:0.25,flatAt:90},{cx:64,cy:56,rx:15,ry:26,rot:-18,h:egg2,flat:0.25,flatAt:90})],
['P16 both ink, Λ',pair({cx:37,cy:52,rx:15,ry:30,rot:18,h:egg},{cx:63,cy:52,rx:15,ry:30,rot:-18,h:egg2},true)],
['P17 Λ, tile',`<rect x="4" y="4" width="92" height="92" rx="22"/><g transform="translate(50 50) scale(.66) translate(-50 -50)">`+P(pb({cx:37,cy:52,rx:15,ry:30,rot:18,h:egg}),'fill="var(--bg)"')+P(pb({cx:63,cy:52,rx:15,ry:30,rot:-18,h:egg2}),A)+`</g>`],
['P18 lean, clay tile',`<rect x="4" y="4" width="92" height="92" rx="22" fill="var(--a)"/><g transform="translate(50 50) scale(.66) translate(-50 -50)">`+P(pb({cx:34,cy:52,rx:16,ry:29,rot:0,h:egg}))+P(pb({cx:64,cy:54,rx:16,ry:28,rot:-22,h:egg2}),'fill="var(--bg)"')+`</g>`],
['P19 wide stones, stacked side',pair({cx:38,cy:60,rx:26,ry:16,rot:-14,h:egg},{cx:64,cy:38,rx:20,ry:14,rot:18,h:egg2})],
['P20 one pebble, a bite of light',P(pb({cx:50,cy:50,rx:30,ry:36,rot:-8,h:egg}))+P(pb({cx:66,cy:36,rx:10,ry:14,rot:-30,h:egg2}),A)],
// loops
['L1 open loop (66)',S('M20,80 C20,30 80,30 70,58 C62,80 30,70 40,44 C48,24 84,20 86,40',11)],
['L2 loop, heavier',S('M18,82 C18,30 82,28 72,58 C64,82 30,72 40,44 C48,24 84,20 86,40',16)],
['L3 one round loop',S('M14,74 C34,74 70,66 70,44 C70,26 50,22 44,34 C36,50 60,74 88,74',14)],
['L4 loop rising',S('M14,84 C30,84 46,74 54,56 C62,36 58,18 46,20 C34,22 34,44 54,58 C68,68 80,66 88,58',13)],
['L5 loop, contrast',P('M14,80 C20,40 48,22 66,30 C82,38 76,64 56,66 C40,68 36,52 46,44 C50,41 52,46 48,50 C44,56 52,60 60,56 C70,50 70,38 62,36 C48,32 30,50 24,84Z')],
['L6 figure of two counters',S('M50,86 C24,86 18,60 30,46 C42,32 64,32 70,46 C80,66 64,86 50,70 C40,58 50,30 50,14',12)],
['L7 loop with clay end',S('M20,80 C20,30 80,30 70,58 C62,80 30,70 40,44 C48,26 70,22 80,30',13)+`<circle cx="84" cy="34" r="8" fill="var(--a)"/>`],
['L8 lasso round',S('M12,60 C30,62 46,60 54,50 M54,50 C64,36 84,40 84,56 C84,74 58,78 52,62 C48,50 58,34 72,22',13)],
['L9 loop in tile',`<rect x="4" y="4" width="92" height="92" rx="22"/><g transform="translate(50 50) scale(.7) translate(-50 -50)"><path d="M20,80 C20,30 80,30 70,58 C62,80 30,70 40,44 C48,24 84,20 86,40" fill="none" stroke="var(--bg)" stroke-width="15" stroke-linecap="round"/></g>`],
['L10 two pebbles, one line',S('M30,84 C10,74 14,30 34,24 C50,20 54,44 50,60 C46,76 52,88 64,84 C84,78 92,46 76,34 C64,26 54,40 52,52',11)],
['L11 tight knot',S('M16,70 C40,70 64,62 64,44 C64,30 48,26 42,36 C36,46 46,58 60,62 C72,66 84,60 86,46',15)],
['L12 open loop, upright',S('M66,88 C20,80 16,30 46,18 C70,10 84,36 66,52 C52,64 34,52 42,38',13)],
];
