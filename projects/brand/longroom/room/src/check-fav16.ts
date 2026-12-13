// The curl-G's 16px favicon: the full drawing (what lands) against the old heavier small drawing, at true 1x
// pixels in light and dark tabs, then enlarged with nearest-neighbor so every pixel shows.
// usage: NM=<node_modules> node src/check-fav16.ts
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { page, render } from './lib.ts';
import { curl3 } from '../../../mark/lr-room/src/marks.ts';
import { inkBox, vb } from '../../../mark/lr-room/src/trim.ts';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const sq = (small: boolean) => { const b = inkBox(curl3('day', { small }), true), s = Math.max(b.w, b.h); return { x: b.x + b.w / 2 - s / 2, y: b.y + b.h / 2 - s / 2, w: s, h: s }; };
const icon = (g: 'day' | 'night', small: boolean, px: number) => `<svg viewBox="${vb(sq(small))}" width="${px}" height="${px}" style="display:block"><g transform="translate(100,0) scale(-1,1)">${curl3(g, { small })}</g></svg>`;
const tab = (g: 'day' | 'night', small: boolean) => `<div style="display:flex;align-items:center;gap:6px;height:28px;padding:0 8px;background:${g === 'day' ? '#fff' : '#35363a'};color:${g === 'day' ? '#1f1f1f' : '#e8eaed'};font:12px system-ui">${icon(g, small, 16)}<span>githost</span></div>`;
const body = `<div style="display:grid;grid-template-columns:repeat(4,90px);gap:6px;padding:6px;background:#dfe1e5">${[false, true].map((s) => tab('day', s) + tab('night', s)).join('')}${[false, true].map((s) => `<div style="display:flex;gap:4px;background:#fbfaf7;padding:4px">${icon('day', s, 20)}${icon('day', s, 16)}</div><div style="display:flex;gap:4px;background:#201d1a;padding:4px">${icon('night', s, 20)}${icon('night', s, 16)}</div>`).join('')}</div>`;
const out = path.join(HERE, '..', 'boards', 'fav16.webp');
await render(page(body, 'body{width:390px}'), out, 390, 110, 1);
execFileSync('magick', [out, '-filter', 'point', '-resize', '400%', out]);
console.log('rendered');
