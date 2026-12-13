// The header check for the trimmed marks: each G set at the wordmark's ascender height beside "githost" in
// Red Hat Text 600 at 18px, at 1x and 2x, day and night; the favicon in a tab; and the kit's rebuilt lockup.
// usage: NM=<node_modules> node src/trim-sheet.ts
import fs from 'node:fs';
import path from 'node:path';
import { page, render } from '../../../longroom/room/src/lib.ts';
import { individual } from '../../../longroom/room/kit/colony.ts';
import { wordmark } from '../../../longroom/room/kit/wordmark.ts';
import { GROUND, type Ground } from './marks.ts';
import { MARKS, set, vb } from './trim.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const KIT = path.join(HERE, '..', '..', '..', 'longroom', 'room', 'kit', 'assets');
const SIZE = 18, w = await wordmark('githost', SIZE);
const ASC = w.ink; // px: baseline to the top of h and t in Red Hat Text 600 at 18px
const mk = (key: string, g: Ground, h: number) => { const M = MARKS[key], s = set(key), small = h <= 20, b = small ? s.small : s.big; return `<svg viewBox="${vb(b)}" height="${h.toFixed(2)}" width="${(h * b.w / b.h).toFixed(2)}" style="display:inline-block;vertical-align:baseline;flex-shrink:0">${M.draw(g, { small })}</svg>`; };
const header = (g: Ground, key: string | null, scale: number) => { const c = GROUND[g]; return `<div style="zoom:${scale};height:52px;display:flex;align-items:center;gap:20px;padding:0 18px;background:${c.paper};border-bottom:1px solid ${g === 'day' ? '#e7e4de' : '#36312b'};color:${c.ink}">
  <span style="font:600 ${SIZE}px 'Red Hat Text';letter-spacing:-.01em;white-space:nowrap">${key ? mk(key, g, ASC) + '<span style="margin-left:6px"></span>' : ''}githost</span>
  ${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="font:${i ? 400 : 600} 14px 'Red Hat Text';${i ? 'opacity:.7' : ''}">${s}</span>`).join('')}
  <span style="margin-left:auto;display:flex;gap:12px;align-items:center"><span style="font:13px 'Red Hat Text';opacity:.7">Search</span>${individual('ines', 'person', g, 26, { ground: 'none', tint: true })}</span></div>`; };
const tab = (g: Ground, key: string) => { const s = set(key); return `<div style="display:flex;align-items:flex-end;background:${g === 'day' ? '#dfe1e5' : '#1f2023'};height:42px;padding:0 8px;border-radius:8px 8px 0 0"><div style="display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;border-radius:8px 8px 0 0;background:${g === 'day' ? '#fff' : '#35363a'};color:${g === 'day' ? '#1f1f1f' : '#e8eaed'};font:12px system-ui;width:230px"><img width="16" height="16" style="${g === 'night' ? 'display:none' : ''}" src="data:image/svg+xml,${encodeURIComponent(s.files['favicon-16.svg'].replace(/@media[^}]*}}/, g === 'night' ? '.d{display:none}.n{display:inline}' : ''))}"/>${g === 'night' ? `<img width="16" height="16" src="data:image/svg+xml,${encodeURIComponent(s.files['favicon-16.svg'].replace(/\.n\{display:none\}@media[^}]*}}/, '.d{display:none}'))}"/>` : ''}<span>Overview · githost</span></div></div>`; };
const both = (fn: (g: Ground) => string) => `<div class="two">${fn('day')}${fn('night')}</div>`;
const row = (key: string, label: string) => `<h2>${label}</h2>
${both((g) => `<div class="frame">${header(g, key, 1)}</div>`)}${both((g) => `<div class="frame">${header(g, key, 2)}</div>`)}
<div class="two">${(['day', 'night'] as Ground[]).map((g) => `<div style="display:flex;gap:16px;align-items:center">${tab(g, key)}<div style="background:${GROUND[g].paper};padding:10px 14px;border-radius:10px;display:flex;gap:14px;align-items:center">${[64, 32, 20, 16].map((h) => mk(key, g, h)).join('')}<span style="outline:1px dashed #c0bcb4;display:inline-flex">${mk(key, g, 20)}</span></div><img src="data:image/svg+xml,${encodeURIComponent(set(key).files[`app-icon-${g}.svg`])}" width="72" height="72"/></div>`).join('')}</div>`;
const img = (f: string, wd: number) => `<img src="data:image/svg+xml,${encodeURIComponent(fs.readFileSync(path.join(KIT, f), 'utf8'))}" style="width:${wd}px;display:block"/>`;
const body = `<h1>The G, trimmed to its ink</h1>
<p class="lede">Each G's viewBox is now its ink plus a hair of overshoot, so a 20px box (dashed) holds 20px of G. In the header it's set ${ASC.toFixed(1)}px tall, the ascender height of "githost" in Red Hat Text 600 at 18px, standing on the baseline. At 20px and under it switches to its small drawing. The wordmark is plain ink throughout.</p>
${row('mirror', 'The mirror: H3 flipped, its inner turn kept (g-mirror/)')}
${row('g', 'The drawn G: the float as terminal, the tail as the bar (g/)')}
<h2>Wordmark alone, for comparison</h2>${both((g) => `<div class="frame">${header(g, null, 1)}</div>`)}
<h2>The kit, rebuilt: wordmark in Red Hat Text 600, plain ink</h2><div class="two"><div style="background:#fff;padding:16px;border-radius:10px">${img('wordmark-day.svg', 180)}</div><div style="background:#201d1a;padding:16px;border-radius:10px">${img('wordmark-night.svg', 180)}</div></div>
<div class="two" style="margin-top:10px">${img('readme-header-day.svg', 700)}${img('readme-header-night.svg', 700)}</div>`;
const css = `body{font-family:'Red Hat Text';width:1500px;padding:40px;background:#e9e7e2}
h1{font-weight:600;font-size:28px;margin-bottom:6px}h2{font-weight:600;font-size:16px;margin:22px 0 8px}.lede{font-size:15px;line-height:1.5;color:#34322e;max-width:1150px}
.frame{border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,.1)}.two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:10px}`;
await render(page(body, css), path.join(HERE, '..', 'g', 'trimmed.webp'), 1500, 1320, 2);
console.log('ascender', ASC.toFixed(2));
