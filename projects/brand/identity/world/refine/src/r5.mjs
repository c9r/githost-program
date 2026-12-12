import fs from 'node:fs';import {lockA} from './lockA.mjs';import {tileIcon} from './r3.mjs';import {pix16,fav16,svg16} from './fav.mjs';import {slide} from '../w/slide.mjs';
const N='#141A36',Y='#F7B21B',P='#F7F3EA',H='#A7AED6';
const fv=process.env.TMPDIR+'/tools/node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2';
const head=fs.readFileSync(process.env.TMPDIR+'/w/b13.html','utf8').split('</style>')[0]+`@font-face{font-family:Schib;src:url(file://${fv})}</style>`;
let h=head+`<div class=bh><h1 style="font-family:Schib!important;font-weight:700!important">Refine 5 · the recommendation, whole</h1><p>The slide in marigold night, refined: a drawn wordmark (Schibsted Grotesk with a saffron half-disk for the i's dot), Schibsted for display in place of Bricolage, the lifted night tile, a pixel-drawn 16px favicon, and indigo kept to the header and the brand. The hero carries the platform's line.</p></div>
<div style="padding:0 56px"><div style="position:relative;background:${N};height:640px;border-radius:8px;overflow:hidden;color:${P}">
<div style="position:absolute;right:-150px;top:70px"><svg viewBox="9 19 84 62" width="880" height="649">${slide({c:-8,g:2.5,s:24,r:29,top:'#232B5C',bot:Y})}</svg></div>
<div style="display:flex;align-items:center;gap:28px;padding:26px 44px;font:500 15px RHT;position:relative">${lockA('dark',26)}<span style="margin-left:28px">Product</span><span>Docs</span><span>Pricing</span><span>Changelog</span><span style="margin-left:auto">Sign in</span></div>
<div style="position:absolute;left:44px;top:140px;width:820px"><div style="font:700 88px/0.98 Schib;letter-spacing:-.035em">Room to try.<br>A record to trust.</div>
<div style="font:400 20px/1.5 RHT;color:${H};margin:26px 0 32px;max-width:580px">githost is where people and agents do real work together, in the open. Every step is visible, credited to whoever took it, and kept in git.</div>
<div style="display:flex;gap:14px;font:600 16px RHT"><span style="background:${Y};color:${N};padding:13px 22px;border-radius:8px">Get started</span><span style="border:1.5px solid ${P};padding:12px 22px;border-radius:8px">Read the docs</span></div></div></div></div>
<div style="display:grid;grid-template-columns:auto 1fr 1fr auto;gap:16px;padding:16px 56px 56px;align-items:stretch">
<div style="background:#ECE9E3;border-radius:6px;padding:24px;display:flex;gap:14px;align-items:flex-end">${tileIcon(128,'lift','l1')}${tileIcon(64,'lift','l2')}${svg16(fav16('gap'),32)}${svg16(pix16(),16)}</div>
<div style="background:#fff;border-radius:6px;display:grid;place-items:center">${lockA('light',56)}</div>
<div style="background:${N};border-radius:6px;display:grid;place-items:center">${lockA('dark',56)}</div>
<div style="background:#0A0B0F;border-radius:6px;padding:24px;display:grid;place-items:center">${tileIcon(96,'lift','l3')}</div></div>`;
fs.writeFileSync('r5.html',h);
