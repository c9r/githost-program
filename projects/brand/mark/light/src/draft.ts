// mk-light, 2026-12-12. The round of sketches, every direction tried, large and in a header: node src/draft.ts <out.html>  (FONT_DIR = Red Hat Text files dir)
import { writeFileSync } from 'node:fs';
import { binary, conjunction, lens, inspiral, backlight, orbit, type Mood } from './marks.ts';
import { individual } from '../../../longroom/room/kit/colony.ts';
const font = process.env.FONT_DIR ?? '';
const dirs = { binary, conjunction, lens, inspiral, backlight, orbit } as Record<string, (m: Mood, s: number) => string>;
const G = { day: { chrome: '#e7e3dc', ink: '#1d1a17', muted: '#4a443d', page: '#f4f1ea' }, night: { chrome: '#0b0a09', ink: '#ece8e1', muted: '#c9c2b8', page: '#151311' } };
const header = (name: string, mood: 'day' | 'night') => { const g = G[mood];
  const av = individual('ines', 'person', mood, 24, { tint: true, ground: g.chrome } as never);
  return `<div class="hdr" style="background:${g.chrome};color:${g.ink}"><span class="brand">${dirs[name](mood, 20)}<b>githost</b></span><nav style="color:${g.muted}"><span class="cur" style="color:${g.ink};border-color:${g.ink}">Overview</span><span>Repositories</span><span>Agents</span><span>Reviews</span></nav><span class="sp"></span><span class="av">${av}</span></div>`; };
const tab = (name: string, mood: 'day' | 'night') => `<div class="tab ${mood}"><span>${dirs[name](mood, 16)}</span><i>githost · ines/notes</i></div>`;
let rows = '';
for (const n of Object.keys(dirs)) rows += `<section><h2>${n}</h2><div class="big"><div style="background:${G.day.page}">${dirs[n]('day', 160)}</div><div style="background:${G.night.page}">${dirs[n]('night', 160)}</div><div style="background:#fff;color:#1d1a17">${dirs[n]('mono', 160)}</div><div class="ladder" style="background:${G.day.chrome}">${[16, 20, 24, 32, 48].map((s) => dirs[n]('day', s)).join('')}</div><div class="ladder" style="background:${G.night.chrome}">${[16, 20, 24, 32, 48].map((s) => dirs[n]('night', s)).join('')}</div></div>${header(n, 'day')}${header(n, 'night')}<div class="tabs">${tab(n, 'day')}${tab(n, 'night')}</div></section>`;
writeFileSync(process.argv[2], `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:RHT;font-weight:600;src:url(${font}/red-hat-text-latin-600-normal.woff2)}@font-face{font-family:RHT;font-weight:400;src:url(${font}/red-hat-text-latin-400-normal.woff2)}@font-face{font-family:RHT;font-weight:500;src:url(${font}/red-hat-text-latin-500-normal.woff2)}
body{margin:0;padding:24px;background:#d9d4cb;font-family:RHT}h2{margin:18px 0 8px;font:600 15px RHT}
.big{display:flex;gap:10px;margin-bottom:10px}.big>div{padding:16px;border-radius:8px;display:flex;align-items:center;gap:14px}
.hdr{display:flex;align-items:center;height:56px;padding:0 16px;gap:20px;width:900px;font-size:14px}.brand{display:flex;align-items:center;gap:8px}.brand b{font:600 18px RHT;letter-spacing:-.01em}
nav{display:flex;gap:18px;align-items:center}nav .cur{font-weight:600;border-bottom:2px solid;padding:17px 0 15px}.sp{flex:1}.av{display:flex}
.tabs{display:flex;gap:10px;margin-top:10px}.tab{display:flex;align-items:center;gap:8px;padding:8px 14px;width:220px;border-radius:8px 8px 0 0;font:400 12px RHT}.tab.day{background:#fff;color:#333}.tab.night{background:#35363a;color:#ddd}.tab i{font-style:normal}
</style><body>${rows}`);
