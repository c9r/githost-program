// Writes direction G (the colony curled into a G) as SVG files and renders its sheet: the header by day and night beside a
// person's critter, the tab at 16px, the app icon, and the one-color silhouette.
// usage: NM=<node_modules> node mark/lr-room/src/build.ts
import fs from 'node:fs';
import path from 'node:path';
import { page, render } from '../../../longroom/room/src/lib.ts';
import { individual } from '../../../longroom/room/kit/colony.ts';
import { squircleless, GROUND, type Ground } from './marks.ts';
import { gcurl } from './g.ts';
const swoop = (g: Ground | 'ink', o: { small?: boolean } = {}) => gcurl(g, { ...o, v: 'c' });

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, '..', 'g');
fs.mkdirSync(OUT, { recursive: true });
const file = (inner: string, label = 'githost') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" role="img" aria-label="${label}">${inner}</svg>`;
fs.writeFileSync(path.join(OUT, 'mark-day.svg'), file(swoop('day')));
fs.writeFileSync(path.join(OUT, 'mark-night.svg'), file(swoop('night')));
fs.writeFileSync(path.join(OUT, 'mark-mono.svg'), file(swoop('ink')));
fs.writeFileSync(path.join(OUT, 'favicon-16.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="16" height="16"><style>.n{display:none}@media (prefers-color-scheme:dark){.d{display:none}.n{display:inline}}</style><g class="d">${swoop('day', { small: true })}</g><g class="n">${swoop('night', { small: true })}</g></svg>`);
for (const g of ['day', 'night'] as Ground[]) fs.writeFileSync(path.join(OUT, `app-icon-${g}.svg`), squircleless(g, swoop(g)));
console.log('wrote', fs.readdirSync(OUT).join(' '));

const svg = (inner: string, s: number, color?: string) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block;flex-shrink:0;${color ? `color:${color}` : ''}">${inner}</svg>`;
const header = (g: Ground, scale = 1, withMark = true) => { const c = GROUND[g]; return `<div style="zoom:${scale};height:52px;display:flex;align-items:center;gap:20px;padding:0 18px;background:${c.paper};border-bottom:1px solid ${g === 'day' ? '#e7e4de' : '#36312b'};color:${c.ink}">
  <span style="display:flex;align-items:center;gap:8px">${withMark ? svg(swoop(g), 20) : ''}<span style="font:600 18px 'Red Hat Text';letter-spacing:-.01em">githost</span></span>
  ${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="font:${i ? 400 : 600} 14px 'Red Hat Text';${i ? 'opacity:.7' : ''}">${s}</span>`).join('')}
  <span style="margin-left:auto;display:flex;gap:12px;align-items:center"><span style="font:13px 'Red Hat Text';opacity:.7">Search</span>${individual('ines', 'person', g, 26, { ground: 'none', tint: true })}</span></div>`; };
const tab = (g: Ground) => `<div style="display:flex;align-items:flex-end;background:${g === 'day' ? '#dfe1e5' : '#1f2023'};height:42px;padding:0 8px;border-radius:8px 8px 0 0"><div style="display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;border-radius:8px 8px 0 0;background:${g === 'day' ? '#fff' : '#35363a'};color:${g === 'day' ? '#1f1f1f' : '#e8eaed'};font:12px system-ui;width:230px">${svg(swoop(g, { small: true }), 16)}<span>Overview · githost</span></div><div style="display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;font:12px system-ui;color:${g === 'day' ? '#444' : '#bdc1c6'}">${individual('ines', 'person', g, 16, { ground: 'none' })}<span>ines · githost</span></div></div>`;
const body = `<h1>githost's mark: the colony curled into a G</h1>
<p class="lede">Drawn as a capital G, not a mirror of the curl: the lit float is the G's top terminal, the body runs counterclockwise round the bowl, climbs the right side and turns in as the bar, where the tail ends. Solid, as before; the one light is moved to the lower left of the bowl, lit from the upper left like the critters. In one color it's one shape with its lights as holes.</p>
<p class="sub">With the wordmark: the G stutters ("G githost"), as the lantern's g did.</p>
<div class="two"><div class="frame">${header('day', 2)}</div><div class="frame">${header('night', 2)}</div></div>
<p class="sub">Wordmark alone in the header; the G only as favicon and app icon.</p>
<div class="two"><div class="frame">${header('day', 2, false)}</div><div class="frame">${header('night', 2, false)}</div></div>
<div class="two" style="margin-top:16px"><div class="frame">${header('day', 1, false)}</div><div class="frame">${header('night', 1, false)}</div></div>
<div class="two" style="margin-top:16px"><div>${tab('day')}</div><div>${tab('night')}</div></div>
<div style="display:flex;gap:22px;align-items:center;margin-top:22px">
  ${(['day', 'night'] as Ground[]).map((g) => `<img src="file://${path.join(OUT, `app-icon-${g}.svg`)}" width="180" height="180"/>`).join('')}
  ${(['day', 'night'] as Ground[]).map((g) => `<div style="background:${GROUND[g].paper};padding:16px;border-radius:12px;display:flex;gap:16px;align-items:center">${[64, 32, 20, 16].map((s) => svg(s > 20 ? swoop(g) : swoop(g, { small: true }), s)).join('')}</div>`).join('')}
  <div style="display:flex;gap:16px;align-items:center;padding:16px">${svg(swoop('ink'), 96, '#1f2328')}${svg(swoop('ink'), 32, '#1f2328')}${svg(swoop('ink', { small: true }), 16, '#1f2328')}</div></div>
<p class="note">Left to right: app icons (day and night, full bleed, as the OS shapes them), the mark at 64/32 and the small drawing at 20/16, and the one-color silhouette.</p>`;
const css = `body{font-family:'Red Hat Text';width:1500px;padding:48px;background:#e9e7e2}
h1{font-weight:600;font-size:30px;margin-bottom:8px}.lede{font-size:15.5px;line-height:1.55;color:#34322e;max-width:1100px;margin-bottom:18px}
.frame{border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,.1)}.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}.sub{font-size:14px;color:#34322e;margin:16px 0 8px;font-weight:600}.note{font-size:13px;color:#55524b;margin-top:10px}`;
await render(page(body, css), path.join(OUT, 'sheet.webp'), 1500, 830, 2);
console.log('rendered sheet-g');
