// Round 9 board: by day, clear, on white (D10). No pale-blue tile; small sizes redrawn; a quiet pearl tile where one is wanted.
// usage: NM=<node_modules> node src/boards10.ts
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { page, render, NM } from './lib.ts';
import { avatar, type Kind } from './avatar.ts';
import { repoMark, orgMark, type Member } from './creature.ts';
import { colony, glowFilter, NIGHT, hash, type Pt } from './colony.ts';
import { squircle } from './lito.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const WHITE = '#ffffff', PEARL = '#f1f5f7', INK = '#1b2a3a', DEEP = '#03050a', TILE = '#071019';
const ff = (n: string, p: string, file: string, style = 'normal') => `@font-face{font-family:'${n}';src:url('file://${path.join(NM, p, 'files', file)}');font-style:${style}}`;
const SERIF = ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2') + ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'italic');
const css = SERIF + `
body{font-family:'Instrument Sans';width:1600px;padding:64px 64px 72px;background:#e9e7e2}
.k{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#6d6a63;margin-bottom:10px}
h1{font-family:'Instrument Serif';font-weight:400;font-size:58px;letter-spacing:-.01em;line-height:1.06;margin-bottom:14px}
.lede{font-size:17.5px;line-height:1.58;color:#34322e;max-width:1060px}
h3{font-weight:600;font-size:15px;margin:0 0 10px}
.note{font-size:13.5px;line-height:1.55;color:#55524b}
.panel{border-radius:8px;overflow:hidden;position:relative}
.white{background:#fff;border:1px solid #dedcd6}
.cap{font-size:12px;color:#8a867e;margin-top:8px}
.mono{font-family:'JetBrains Mono';font-size:12.5px}
.serif{font-family:'Instrument Serif';font-style:italic}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}`;
const WORD = (size: number, color: string) => `<span class="serif" style="font-size:${size}px;letter-spacing:-0.005em;color:${color};line-height:1;padding-right:.08em">Longroom</span>`;

const STILLS = path.join(process.env.TMPDIR ?? '/tmp', 'lr-stills');
fs.mkdirSync(STILLS, { recursive: true });
const MOTION = path.join(HERE, '..', 'motion');
for (let i = 0; i < 4; i++) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(0.1 + i * 0.2), '-i', path.join(MOTION, 'colony-clear-mark.mp4'), '-frames:v', '1', path.join(STILLS, `cw-mark-${i}.png`)]);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', '1.5', '-i', path.join(MOTION, 'colony-clear-hero.mp4'), '-frames:v', '1', path.join(STILLS, 'cw-hero.png')]);
const still = (f: string) => 'file://' + path.join(STILLS, f);

const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const HOOK_S: Pt[] = [[36, 14], [32, 32], [38, 52], [56, 66], [74, 60], [76, 44], [64, 40]];
const HOOK_T: Pt[] = [[40, 14], [36, 34], [44, 54], [62, 62], [72, 50], [64, 40]];
const MEM = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
const BASE = { seed: 4, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.8, stemW: 0.7, glass: true, spread: 0.42, t: 0.35, members: MEM, clear: true, wash: false };
let uid = 0;
/** The day mark, clear: free on white, or on a quiet pearl tile. Below 48px it's redrawn: fewer, tinted bells, a pixel rim, bigger lights. */
function dayMark(size: number, tile = false) {
  const id = 'dm' + uid++;
  const tiny = size < 28, small = size < 48;
  const o = tiny ? { bells: 2, groups: 4, scale: 1.9, headEnd: 0.38, bellScale: 1.6, stemW: 1.4, lightGlow: 2.6, ctrl: HOOK_T, bold: true }
    : small ? { bells: 3, groups: 5, scale: 1.55, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.4, ctrl: HOOK_S, bold: true } : { ctrl: HOOK };
  const px = size >= 32 ? 1.1 : 1.25;
  const fit = small ? 'translate(50,50) scale(1.02) translate(-50,-42)' : tile ? 'translate(50,50) scale(.84) translate(-47,-41)' : 'translate(50,50) scale(.9) translate(-49,-41)';
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block;overflow:visible"><defs>${glowFilter(size > 60 ? 2.4 : size > 30 ? 1.5 : 1.1).replace('lr-glow', id)}<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafb"/><stop offset="1" stop-color="#e9f0f3"/></linearGradient></defs>${tile ? `<path d="${squircle(50, 50, 50, 50, 4.6)}" fill="url(#${id}t)" stroke="rgba(20,60,80,.07)" stroke-width="${f1(100 / size)}"/>` : ''}<g transform="${fit}">${colony({ ...BASE, ...o, glowBlend: tile ? 'normal' : 'multiply', lineW: small ? (100 / size) * px : undefined } as any).replace(/lr-glow\b/g, id)}</g></svg>`;
}
const f1 = (n: number) => n.toFixed(2);
function nightMark(size: number) {
  const id = 'nm' + uid++;
  const S = { bells: 3, groups: 5, scale: 1.5, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.2 };
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block"><defs>${glowFilter(size >= 100 ? 2 : 1.2).replace('lr-glow', id)}</defs><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="${TILE}"/><g transform="translate(50,50) scale(.84) translate(-47,-41)">${colony({ ...BASE, clear: false, members: undefined, ...(size < 40 ? S : {}), ctrl: size < 40 ? HOOK_S : HOOK } as any).replace(/lr-glow/g, id)}</g></svg>`;
}
const ros = (name: string, n: number): Member[] => { const h = hash(name); return Array.from({ length: n }, (_, i) => ((h >> (i % 24)) & 3) === 0 || i === 0 ? 'person' : 'agent'); };
const people: [string, Kind][] = [['ines', 'person'], ['lr-room', 'agent'], ['ada', 'person'], ['hosting', 'agent'], ['packs-3', 'agent'], ['marco', 'person'], ['review', 'agent'], ['tessa', 'person']];
const repos = ['githost', 'acme/fleet', 'ines/notes', 'wasm-git', 'docs', 'brand'];

function d10() {
  const sizes = [128, 64, 48, 32, 24, 16];
  const zoom = (f: (s: number) => string) => `<div style="display:flex;gap:18px;align-items:center">${[32, 24, 16].map((s) => `<div style="width:${s * 3}px;height:${s * 3}px;display:flex;align-items:center;justify-content:center"><div style="transform:scale(3);transform-origin:center">${f(s)}</div></div>`).join('')}</div>`;
  const row = (label: string, bg: string, f: (s: number) => string) => `<div style="display:grid;grid-template-columns:170px 1fr 330px;gap:18px;align-items:center;padding:16px 20px;background:${bg};border-top:1px solid ${bg === DEEP ? '#111' : '#eeece6'}"><div class="note" style="font-weight:600;color:${bg === DEEP ? '#cfd8e3' : '#34322e'}">${label}</div><div style="display:flex;gap:22px;align-items:center">${sizes.map(f).join('')}</div>${zoom(f)}</div>`;
  const strip = [0, 1, 2, 3].map((i) => `<img src="${still('cw-mark-' + i + '.png')}" width="172" height="172" style="display:block"/>`).join('');
  const tab = (tile: boolean) => `<div style="background:#dfe1e5;height:40px;display:flex;align-items:flex-end;padding:0 8px;border-radius:8px 8px 0 0"><div style="background:#fff;color:#1f1f1f;height:32px;width:250px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:8px 8px 0 0;font:12px system-ui">${dayMark(16, tile)}<span>Overview · Longroom</span></div><div style="height:32px;width:230px;display:flex;align-items:center;gap:8px;padding:0 12px;font:12px system-ui;color:#444">${repoMark('acme/fleet', ros('fleet', 22), 16, { clear: true, ground: tile ? PEARL : WHITE })}<span>acme/fleet · Longroom</span></div></div>`;
  const header = `<div style="height:56px;display:flex;align-items:center;gap:22px;padding:0 20px;background:#fff;border:1px solid #dedcd6;border-top:0;color:${INK};font-size:14px">
    <span style="display:flex;align-items:center;gap:9px">${dayMark(30)}${WORD(25, INK)}</span>${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="${i ? 'color:#5a6472' : `font-weight:600;box-shadow:inset 0 -2px 0 #ff9a14;align-self:stretch;display:flex;align-items:center`};padding:0 4px">${s}</span>`).join('')}
    <span style="margin-left:auto;display:flex;gap:4px">${people.slice(0, 5).map(([n, k]) => avatar(n, k, 26, { clear: true, ground: WHITE })).join('')}</span></div>`;
  const feed = `<div class="panel white" style="color:#1f2328">
      <div style="padding:16px 18px;display:flex;align-items:center;gap:12px;border-bottom:1px solid #eeece6">${orgMark('acme', 4, 44, { clear: true, ground: WHITE })}<span class="serif" style="font-size:26px">acme</span></div>
      ${([['lr-room', 'agent', 'pushed 3 commits to', 'project/brand', 'acme/fleet'], ['ines', 'person', 'approved', 'proposal/hosting/4', 'acme/ledger'], ['hosting', 'agent', 'opened', 'proposal/hosting/5', 'acme/ledger'], ['marco', 'person', 'commented on', 'plan.md', 'acme/notes']] as [string, Kind, string, string, string][]).map(([n, k, v, ref, repo], i) => `<div style="display:flex;align-items:center;gap:12px;padding:11px 18px;${i ? 'border-top:1px solid #eeece6' : ''}">${avatar(n, k, 32, { clear: true, ground: WHITE })}<span style="font-size:14px"><b>${n}</b> <span style="color:#6a6862">${v}</span> <span class="mono">${ref}</span></span><span style="margin-left:auto;display:flex;align-items:center;gap:6px;font-size:12px;color:#6a6862">${repoMark(repo, ros(repo, 9), 22, { clear: true, ground: WHITE })}<span class="mono" style="font-size:11.5px">${repo}</span></span></div>`).join('')}</div>`;
  const readme = `<div class="panel white" style="font-family:system-ui;color:#1f2328"><div style="padding:10px 16px;font-size:13px;font-weight:600;border-bottom:1px solid #eeece6">README.md</div>
    <div style="padding:20px 24px"><div style="position:relative;height:170px"><svg viewBox="0 0 660 170" width="660" height="170" style="display:block"><defs>${glowFilter(3).replace('lr-glow', 'rmg')}</defs>${colony({ seed: 8, ctrl: [[380, 30], [395, 80], [450, 110], [540, 118], [610, 100], [660, 120]], bells: 5, groups: 9, scale: 1.6, headEnd: 0.2, pal: NIGHT, glow: true, glass: true, clear: true, taper: true, lightGlow: 2.4, members: MEM, tentLen: 0.5, spread: 0.42, stemW: 0.6, t: 0.35 } as any).replace(/lr-glow\b/g, 'rmg')}</svg>
      <div style="position:absolute;left:10px;top:52px;display:flex;align-items:center;gap:10px">${dayMark(48)}${WORD(42, INK)}</div><div style="position:absolute;left:12px;top:112px;color:#5a6472;font-size:13px">The source of truth for agent programs</div></div>
    <p style="font-size:14px;line-height:1.55;margin:14px 0 0">A longroom is a program's repository: its plans, status, decisions and briefs, and a branch per project.</p></div></div>`;
  const swatches: [string, string, string][] = [['White', WHITE, 'The page.'], ['Pearl', PEARL, 'The quiet tile, graded to #e9f0f3; only where an icon needs a shape.'], ['Glass rim', '#19648c', 'A hairline; a pixel when small.'], ['Caustic', '#8fd0e8', 'Daylight through the bells.'], ['Body', '#d98a45', 'Slender and warm.'], ['Amber', '#ff9a14', 'People, and the float\'s bloom.'], ['Cyan', '#14aee6', 'Agents.']];
  return `<div class="k">Longroom · lr-room · round 9</div><h1>By day, clear, on white</h1>
  <p class="lede">The owner liked the clear daylight colony but not the pale-blue tile, so here it swims straight on the white page. Where something does need a shape, as an app icon or a favicon among others, it gets the day's version of the night tile: pearl, a near-white barely cooler than the page, as quiet against white as the deep tile is against the night. Small sizes are redrawn rather than shrunk, the way the night mark is. Below 48px the bells are fewer and tinted, their rim is a single soft pixel, the lights are bigger, and the body is a warmer line. There's no outline and no cartoon at any size.</p>
  <div class="panel white" style="margin-top:28px"><img src="${still('cw-hero.png')}" width="1470" height="572" style="display:block"/><div class="cap" style="position:absolute;left:22px;bottom:14px">Front-page loop on white, one frame: <span class="mono" style="font-size:11px">motion/colony-clear-hero.mp4</span> · <span class="mono" style="font-size:11px">.webp</span></div></div>
  <div class="two" style="align-items:start">
    <div class="panel white" style="padding:30px;display:flex;align-items:center;gap:14px;justify-content:center;height:300px">${dayMark(220)}${WORD(80, INK)}</div>
    <div><h3>The mark on white, breathing (<span class="mono" style="font-size:12px">motion/colony-clear-mark.mp4</span>)</h3><div class="panel white" style="display:flex;gap:4px;padding:6px">${strip}</div>
      <p class="note" style="margin-top:8px">Free on the page, with no tile. The bells beat in turn, the light runs down the body, and the caustics move with the bells.</p></div>
  </div>
  <h3 style="margin-top:28px">Small sizes: free on white, on pearl, and the night tile for comparison (right, three times enlarged)</h3>
  <div class="panel" style="border:1px solid #dedcd6">${row('Free on white', WHITE, (s) => dayMark(s))}${row('On a pearl tile', WHITE, (s) => dayMark(s, true))}${row('Night tile', DEEP, nightMark)}</div>
  <p class="note" style="margin-top:10px">Free on white, the mark holds down to 24px. At 16 it's a soft glass head with a sun and a few lights, about as legible as the night mark at that size, and gentler. Pearl adds a shape when the mark sits among other icons. It's quiet enough to vanish on a white page, which is the point.</p>
  <h3 style="margin-top:26px">People, repositories and organizations on white</h3>
  <div class="panel white" style="padding:18px 20px;display:flex;gap:30px;align-items:center;flex-wrap:wrap">
    <div style="display:flex;gap:10px">${people.map(([n, k]) => avatar(n, k, 48, { clear: true, ground: WHITE })).join('')}</div>
    <div style="display:flex;gap:12px">${repos.map((n, i) => repoMark(n, ros(n, 4 + i * 3), 64, { clear: true, ground: WHITE })).join('')}</div>
    <div style="display:flex;gap:12px">${['acme', 'tidal', 'kelp'].map((n, i) => orgMark(n, 3 + i, 72, { clear: true, ground: WHITE })).join('')}</div></div>
  <h3 style="margin-top:26px">In the product, on white</h3>
  <div class="two" style="margin-top:0"><div>${tab(false)}${header}</div><div>${tab(true)}<div class="cap">The same tabs with pearl tiles behind the favicons.</div></div></div>
  <div class="two">${feed}${readme}</div>
  <div class="panel white" style="padding:24px 26px;margin-top:20px"><h3>Color on white</h3><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:12px">${swatches.map(([n, c, t]) => `<div><div style="height:50px;border-radius:4px;background:${c};border:1px solid rgba(0,0,0,.08)"></div><b style="font-size:12.5px;display:block;margin-top:7px">${n}</b><small style="font-size:11px;color:#7a766e">${c}</small><p style="font-size:11.5px;line-height:1.35;color:#55524d;margin-top:3px">${t}</p></div>`).join('')}</div></div>`;
}

await render(page(d10(), css), path.join(HERE, '..', 'boards', 'D10-by-day-on-white.webp'), 1600, 2700, 2);
console.log('rendered D10-by-day-on-white');
