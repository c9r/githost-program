// Writes the sheet for one or more marks as HTML: the header by day and by night (the mark at 20px beside
// "githost" in Red Hat Text 600, the nav, a critter avatar), a browser tab at 16px, the app icon, and the
// mark large. Render it with ../../../tools/shot.ts.
//
//   NM=<node_modules with @fontsource/red-hat-text> node src/sheet.ts <out.html> [tail|float ...]
import fs from 'node:fs';
import path from 'node:path';
import { lantern, INK, type Opts } from './marks.ts';
import { appIcon } from './icon.ts';
import { individual } from '../../../longroom/room/kit/colony.ts';

const [out, ...which] = process.argv.slice(2);
const NM = process.env.NM ?? 'node_modules';
const MARKS: Record<string, { draw: (o: Opts) => string; title: string; line: string }> = {
  lantern: { draw: lantern, title: 'The lantern', line: "A two-story g, so it never repeats the word's own. Above, a bowl at the type's weight with Red Hat's flat ear; below, the critters' fine line, curling in to hold a light." },
};
const font = (w: number) => `@font-face{font-family:'Red Hat Text';font-weight:${w};src:url('${path.resolve(NM, `@fontsource/red-hat-text/files/red-hat-text-latin-${w}-normal.woff2`)}') format('woff2')}`;
const GROUND = {
  day: { page: '#f4f1ea', header: '#eeebe5', canvas: '#fefdfb', line: '#dfd9d0', fg: INK.day, muted: '#4a443d', subtle: '#716a63', current: '#1d1a17', tab: '#e7e3dc', tabOn: '#fefdfb' },
  night: { page: '#151311', header: '#110f0d', canvas: '#201d1a', line: '#3b342e', fg: INK.night, muted: '#c9c2b8', subtle: '#998d80', current: '#ece8e1', tab: '#0b0a09', tabOn: '#201d1a' },
};

function header(draw: MarkDraw, mood: 'day' | 'night', px = 20) {
  const g = GROUND[mood];
  const me = individual('ines', 'person', mood, 24, { tint: true, ground: 'none' });
  const ag = individual('hosting', 'agent', mood, 20, { tint: true, ground: 'none' });
  const pe = individual('rhea', 'person', mood, 20, { tint: true, ground: 'none' });
  return `<div class="hd ${mood}" style="--bg:${g.header};--fg:${g.fg};--muted:${g.muted};--line:${g.line};--canvas:${g.canvas};--subtle:${g.subtle};--cur:${g.current}">
  <div class="bar"><span class="brand"><span class="m20">${draw({ mood, size: px, small: px < 28 })}</span><span class="name">githost</span></span>
  <nav><a class="on">Overview</a><a>Repositories</a><a>Agents</a><a>Reviews</a></nav><span class="sp"></span><span class="search">Search or jump to…<kbd>/</kbd></span><span class="av">${me}</span></div>
  <div class="row"><span class="cr">${ag}</span><b>hosting</b> <span class="agent">agent</span> pushed 3 commits to <code>main</code></div>
  <div class="row"><span class="cr">${pe}</span><b>rhea</b> <span class="person">person</span> approved <code>proposal/hosting/4</code></div></div>`;
}
type MarkDraw = (o: Opts) => string;

function tab(draw: MarkDraw, mood: 'day' | 'night', scale: number) {
  const g = GROUND[mood];
  return `<div class="tabs" style="--bg:${g.tab};--on:${g.tabOn};--fg:${g.fg};--subtle:${g.subtle};zoom:${scale}"><span class="tab on"><span class="fav">${draw({ mood, small: true, size: 16 })}</span>Overview · githost</span><span class="tab"><span class="fav dim"></span>Pull requests</span></div>`;
}

function block(key: string) {
  const m = MARKS[key];
  const sizes = [16, 20, 24, 32, 48];
  const strip = (mood: 'day' | 'night') => `<div class="strip ${mood}">${sizes.map((s) => `<span>${m.draw({ mood, size: s, small: s <= 20 })}<i>${s}</i></span>`).join('')}<span>${m.draw({ mood, size: 160 })}</span><span>${m.draw({ mono: INK[mood], size: 160 })}<i>one color</i></span></div>`;
  return `<section><h2>${m.title}</h2><p>${m.line}</p>
  <div class="pair">${header(m.draw, 'day')}${header(m.draw, 'night')}</div>
  <h3>The same at 24px</h3><div class="pair">${header(m.draw, 'day', 24)}${header(m.draw, 'night', 24)}</div>
  <div class="pair"><div><h3>Tab, 16px (shown at 1× and 3×)</h3>${tab(m.draw, 'day', 1)}${tab(m.draw, 'night', 1)}${tab(m.draw, 'day', 3)}${tab(m.draw, 'night', 3)}</div>
  <div><h3>App icon, 180 and 64</h3><div class="icons">${appIcon(m.draw, 'day', 180)}${appIcon(m.draw, 'night', 180)}${appIcon(m.draw, 'day', 64)}${appIcon(m.draw, 'night', 64)}</div></div></div>
  <div class="pair">${strip('day')}${strip('night')}</div></section>`;
}

const css = `${font(400)}${font(500)}${font(600)}
body{margin:0;padding:48px 56px;background:#f4f1ea;color:#1d1a17;font-family:'Red Hat Text';font-size:14px}
h1{font-weight:600;font-size:30px;margin:0 0 6px}h2{font-weight:600;font-size:21px;margin:40px 0 4px}h3{font-weight:500;font-size:13px;color:#716a63;margin:0 0 10px}
p{color:#4a443d;max-width:980px;margin:0 0 18px;line-height:1.45}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px}
.hd{background:var(--canvas);border:1px solid var(--line);border-radius:10px;overflow:hidden;color:var(--fg)}
.bar{display:flex;align-items:center;gap:22px;height:56px;padding:0 18px;background:var(--bg);border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:8px}.m20{display:block;line-height:0}.name{font-weight:600;font-size:19px;letter-spacing:-.005em;translate:0 -1px}
nav{display:flex;gap:18px;height:100%}nav a{display:flex;align-items:center;color:var(--muted);font-size:14px;border-bottom:2px solid transparent}nav a.on{color:var(--fg);font-weight:600;border-color:var(--cur)}
.sp{flex:1}.search{border:1px solid var(--line);border-radius:6px;padding:5px 8px;color:var(--subtle);font-size:13px;width:170px;display:flex;justify-content:space-between}kbd{font:11px monospace;border:1px solid var(--line);border-radius:4px;padding:0 4px}
.av{line-height:0}.row{display:flex;align-items:center;gap:6px;padding:12px 18px;border-bottom:1px solid var(--line);font-size:14px}.row:last-child{border:0}.cr{line-height:0;margin-right:4px}
.row code{font:13px monospace;color:${'#19648c'}}.night .row code{color:#8fe3ff}.agent,.person{font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.04em}.agent{color:#0b6e94}.person{color:#9a5200}.night .agent{color:#8fe3ff}.night .person{color:#ffc46b}
.tabs{display:inline-flex;gap:2px;padding:6px 6px 0;background:var(--bg);border-radius:8px 8px 0 0;margin:0 8px 8px 0;font-size:12px;color:var(--fg)}
.tab{display:flex;align-items:center;gap:7px;padding:7px 12px;border-radius:7px 7px 0 0;width:150px;color:var(--subtle)}.tab.on{background:var(--on);color:var(--fg)}.fav{line-height:0;width:16px;height:16px;display:block}.fav.dim{background:var(--subtle);opacity:.35;border-radius:3px}
.icons{display:flex;gap:18px;align-items:flex-end}
.strip{display:flex;align-items:flex-end;gap:22px;padding:22px;border-radius:10px}.strip.day{background:#eeebe5}.strip.night{background:#110f0d;color:#998d80}.strip span{display:flex;flex-direction:column;align-items:center;gap:6px;line-height:0}.strip i{font-style:normal;font-size:11px;line-height:1;color:#716a63}`;

const keys = which.length ? which : Object.keys(MARKS);
fs.writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>${css}</style><h1>githost: a mark from the word</h1><p>mk-word, 2026-12-12. Set where it lives: in githost's header beside the name in Red Hat Text 600, with critters in the feed and the signed-in person's critter at the right, by day and by night; the 16px tab; the app icon; then the sizes and the one-color version. Under 24px it's a separate, heavier drawing.</p>${keys.map(block).join('')}`);
