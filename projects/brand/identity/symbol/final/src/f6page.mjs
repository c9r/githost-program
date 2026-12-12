// F6: a round-3 route set on githost.ai: hero, migration line directly under it, the first section, and the sign-off. Copy verbatim from messaging/routes.md.
import fs from 'fs';import {execFileSync} from 'child_process';import {lockupB} from './lock2.mjs';import {mk,VF,INK,CLAY} from './mark.mjs';import {ground,standMark} from './pattern.mjs';
const [,,routes,key,dev,br]=process.argv;const mobile=dev==='m';const W=mobile?390:1440;const md=fs.readFileSync(routes,'utf8');
const ty=t=>t.replace(/(\w)'(\w)/g,'$1’$2');const code=t=>t.split(/(`[^`]+`)/).map(x=>x.startsWith('`')?`<code>${x.slice(1,-1)}</code>`:ty(x)).join('');
const mig=md.match(/\*\*Directly under every hero[^\n]*\n> (.*)/)[1];
const sec=md.split(new RegExp(`### ${key}\\. `))[1];const h=sec.match(/^([^*\n]*?)\s*(\*|\n)/)[1].trim();const sub=sec.match(/\n> (.*)/)[1];
const r1=md.split('### R3-1. ')[1];const fsT=r1.match(/\*\*First section: "([^"]+)"\*\*/)[1];const fsB=r1.match(/\*\*First section:[^\n]*\n> (.*)/)[1];
const H1=br?br.split('|').join('<br>'):h;if(H1.replace(/<br>/g,' ')!==h)throw new Error('break changed copy: '+H1+' vs '+h);
const st=mk(VF);const pad=mobile?22:64;
const signoff=mobile?`<section style="padding:72px 22px 0"><h2 class=so>Room to try.<br>A record to trust.</h2><span class=b1x>Get started</span></section><svg viewBox="0 -150 390 150" width="390" height="150" style="display:block;margin-top:-40px"><line x1="0" x2="390" y1="-.5" y2="-.5" stroke="${INK}" stroke-opacity=".22"/>${standMark(st,140,390-22,[INK,CLAY])}</svg>`
 :`<section style="padding:120px 64px 0"><h2 class=so>Room to try.<br>A record to trust.</h2><span class=b1x>Get started</span></section><svg viewBox="0 -240 1440 240" width="1440" height="240" style="display:block;margin-top:-170px"><line x1="0" x2="1440" y1="-.5" y2="-.5" stroke="${INK}" stroke-opacity=".22"/>${ground({x0:820,x1:1150,h:46,seed:31,palette:['#d9d2c6','#b8ad9c','#8a8178','#1d1a17']})}${standMark(st,230,1440-64,[INK,CLAY])}</svg>`;
const footer=`<footer>${lockupB('host',{h:20,gapStone:.75,ink:INK,stones:[INK,CLAY],tittle:CLAY})}<div>${mobile?'<a>Docs</a><a>Pricing</a><a>Terms</a>':'<a>Docs</a><a>Pricing</a><a>Status</a><a>Privacy</a><a>Terms</a>'}</div></footer>`;
const css=`<style>.mig{padding:${mobile?'8px 22px 30px':'6px 64px 36px'};font:${mobile?'16px/1.55':'18px/1.6'} RHT;color:#4a443d;border-bottom:1px solid #1d1a1720}.mig p{margin:0;max-width:${mobile?'346px':'980px'}}
.fs{padding:${mobile?'60px 22px 0':'112px 64px 0'};display:${mobile?'block':'grid'};grid-template-columns:520px 1fr;gap:64px}.fs h2{font:600 ${mobile?'34px/1.05':'52px/1.02'} HG;letter-spacing:-.025em;margin:0 0 ${mobile?'20px':'0'};text-wrap:balance}.fs p{margin:0;font:${mobile?'17px/1.6':'20px/1.6'} RHT;color:#2e2a26;max-width:640px}
.so{font:600 ${mobile?'40px/1':'76px/1'} HG;letter-spacing:-.03em;margin:0}.b1x{display:inline-block;margin-top:${mobile?28:40}px;background:${INK};color:#f4f1ea;font:600 16px RHT;padding:15px 24px}
footer{display:flex;justify-content:space-between;align-items:center;padding:${mobile?'22px 22px 30px':'28px 64px 40px'};font-size:14px;color:#4a443d}footer a{margin-left:${mobile?18:28}px;color:#4a443d}</style>`;
const EXTRA=`${css}<div class=mig><p>${code(mig)}</p></div><section class=fs><h2>${fsT}</h2><p>${code(fsB)}</p></section>${signoff}${footer}`;
process.stdout.write(execFileSync('node',['hero.mjs','paper',dev],{env:{...process.env,H1:ty(H1),SUB:code(sub),EXTRA,H1W:process.env.H1W||'780px'}}));
