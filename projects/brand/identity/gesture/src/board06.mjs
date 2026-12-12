import fs from 'node:fs';
import { P, M, appIcon, knownIcon, page, known } from './kit.mjs';
const row = (items, size = 96, gap = 22) => `<div style="display:flex;gap:${gap}px;align-items:center;padding:26px 28px;background:linear-gradient(#ddd6c8,#cfc7b7);border-radius:16px">${items.join('')}</div>`;
const K = (k, s = 96, o) => knownIcon(k, s, o);
const bk = { bg: '#111', fg: '#fff' };
const mine = (n, s = 96) => appIcon(n === 'leap' ? 'leapIcon' : n, P.verm, P.paper, s, n.startsWith('loop') ? .78 : .72);
const dock = (n, s) => [K('Apple', s, bk), K('Airbnb', s), K('Spotify', s), K('Figma', s, bk), mine(n, s), K('Notion', s, { bg: '#fff', fg: '#000' }), K('Stripe', s), K('Discord', s), K('Linear', s), K('Dropbox', s), K('Mastercard', s, { bg: '#fff', fg: '#EB001B' })];
const tab = (fav, title, active, dark) => `<div style="display:flex;align-items:center;gap:8px;height:34px;padding:0 14px;width:198px;border-radius:9px 9px 0 0;background:${active ? (dark ? '#35363a' : '#fff') : 'transparent'};color:${dark ? '#e8eaed' : '#202124'};font:12.5px system-ui;white-space:nowrap;overflow:hidden">${fav}<span style="overflow:hidden;text-overflow:ellipsis">${title}</span></div>`;
const kf = (k, c) => `<svg viewBox="0 0 24 24" width=16 height=16 fill="${c ?? '#' + known[k].hex}"><path d="${known[k].path}"/></svg>`;
const tile = n => `<div style="width:16px;height:16px;border-radius:4px;background:${P.verm};display:grid;place-items:center">${M(n, P.paper, 13)}</div>`;
const strip = (fav, dark) => `<div style="display:flex;gap:2px;padding:8px 8px 0;background:${dark ? '#202124' : '#dee1e6'};border-radius:10px 10px 0 0">${[tab(kf('Github', dark ? '#fff' : '#000'), 'githost/githost: a git…', 0, dark), tab(kf('Linear'), 'Linear · Issues', 0, dark), tab(fav, 'atlas · githost', 1, dark), tab(kf('Figma', dark ? '#fff' : '#000'), 'Figma · brand', 0, dark), tab(kf('Stripe'), 'Stripe Dashboard', 0, dark), tab(kf('Notion', dark ? '#fff' : '#000'), 'Notion · notes', 0, dark), tab(kf('Vercel', dark ? '#fff' : '#000'), 'Vercel', 0, dark)].join('')}</div><div style="height:10px;background:${dark ? '#35363a' : '#fff'};margin-bottom:14px"></div>`;
const html = page('Recognition', `<div class=board><h1>Recognition and memory</h1>
<p class=lede>Each mark in a crowd of marks people already know, at the sizes they'd meet it. The question isn't whether it looks good alone, but whether you find it again after looking away, and whether it holds its own beside a swoosh.</p>
<p class=cap>The leap, in a dock at 96px</p>${row(dock('leap', 96))}
<p class=cap style="margin-top:26px">The loop, in a dock at 96px</p>${row(dock('loop', 96))}
<p class=cap style="margin-top:26px">Squint test: the same rows at 44px, blurred, the way a glance sees them</p>
<div style="filter:blur(1.6px);display:flex;flex-direction:column;gap:10px">${row(dock('leapSmall', 44), 44, 14)}${row(dock('loopSmall', 44), 44, 14)}</div>
<div style="margin-top:30px"><div>
<p class=cap>Browser tabs at 16px, light: the leap, then the loop</p>${strip(M('leapFav', P.ink, 16), 0)}${strip(M('loopFav', P.ink, 16), 0)}</div><div style="margin-top:18px">
<p class=cap>Dark, on a clay tile</p>${strip(tile('leapFav'), 1)}${strip(tile('loopFav'), 1)}</div></div>
<p class=cap style="margin-top:26px">Dropped here: the return, beside the mark it turned out to be</p>
<div style="display:flex;gap:22px;align-items:center">${row([K('Nike', 96, bk), appIcon('ret', '#111', '#fff', 96, .74), appIcon('ret', P.verm, P.paper, 96, .74)])}<p class=note style="max-width:620px">Drawn with the same care, the return was the most immediately pleasing of the three, and that was the problem: next to Nike it reads as a swoosh with its tail curled. A mark that borrows another's silhouette borrows its meaning too. It stays in the exploration, not the identity.</p></div>
</div>`);
fs.writeFileSync('06-recognition.html', html);
