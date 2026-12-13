// Round 7 board: by day, lit (D8). D6's luminous paper drawing with D7's approachability. usage: NM=<node_modules> node src/boards8.ts
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { page, render, NM } from './lib.ts';
import { avatar, type Kind } from './avatar.ts';
import { repoMark, orgMark, type Member } from './creature.ts';
import { colony, glowFilter, NIGHT, TOON, hash, type Pt } from './colony.ts';
import { squircle } from './lito.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const PAPER = '#fbfaf6', INK = '#1b2a3a', SHALLOWS = '#bfe5f0', DEEP = '#03050a', TILE = '#071019';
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
.cap{font-size:12px;color:#8a867e;margin-top:8px}
.mono{font-family:'JetBrains Mono';font-size:12.5px}
.serif{font-family:'Instrument Serif';font-style:italic}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}`;
const WORD = (size: number, color: string) => `<span class="serif" style="font-size:${size}px;letter-spacing:-0.005em;color:${color};line-height:1;padding-right:.08em">Longroom</span>`;

// stills from the day loops
const STILLS = path.join(process.env.TMPDIR ?? '/tmp', 'lr-stills');
fs.mkdirSync(STILLS, { recursive: true });
const MOTION = path.join(HERE, '..', 'motion');
for (let i = 0; i < 4; i++) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(0.1 + i * 0.2), '-i', path.join(MOTION, 'colony-lit-mark.mp4'), '-frames:v', '1', path.join(STILLS, `lit-mark-${i}.png`)]);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', '1.5', '-i', path.join(MOTION, 'colony-lit-hero.mp4'), '-frames:v', '1', path.join(STILLS, 'lit-hero.png')]);
const still = (f: string) => 'file://' + path.join(STILLS, f);

const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const HOOK_S: Pt[] = [[36, 14], [32, 32], [38, 52], [56, 66], [74, 60], [76, 44], [64, 40]];
const MEM = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
const BASE = { seed: 4, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7, glass: true, spread: 0.42, t: 0.35 };
const SMALL = { bells: 3, groups: 5, scale: 1.5, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.2 };
const FIT = 'translate(50,50) scale(.84) translate(-47,-41)';
let uid = 0;
/** The mark by day, lit: on a tile of shallows (or free on paper). Line weight set in pixels. */
function dayMark(size: number, tile = true) {
  const id = 'dm' + uid++;
  const px = size >= 64 ? 1.6 : size >= 32 ? 1.25 : 1;
  const o = { ...BASE, ...(size < 40 ? SMALL : {}), ctrl: size < 40 ? HOOK_S : HOOK, lit: true, glow: true, members: MEM, wash: !tile && size >= 100, lightGlow: size < 40 ? 2.4 : 1.8, glowBlend: tile ? 'normal' : 'multiply', lineW: (100 / size) * px / (tile ? 0.84 : 1) };
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block;overflow:visible"><defs>${glowFilter(size > 60 ? 2.4 : size > 30 ? 1.6 : 1.2).replace('lr-glow', id)}</defs>${tile ? `<path d="${squircle(50, 50, 50, 50, 4.6)}" fill="${SHALLOWS}"/>` : ''}<g transform="${tile ? FIT : ''}">${colony(o as any).replace(/lr-glow\b/g, id)}</g></svg>`;
}
/** The two earlier daylight attempts, for the record. */
function attempt(kind: 'paper' | 'toon', size: number) {
  const id = 'at' + uid++;
  const o = kind === 'toon' ? { ...BASE, ctrl: HOOK, toon: true, members: MEM, wash: false, bold: true, lineW: (100 / size) * 1.8 / 0.84 } : { ...BASE, ctrl: HOOK, paper: true, glow: true, wash: false };
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block"><defs>${glowFilter(2.2).replace('lr-glow', id)}</defs><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="${kind === 'toon' ? '#a9dcec' : PAPER}" stroke="#dedcd6"/><g transform="${FIT}">${colony(o as any).replace(/lr-glow\b/g, id)}</g></svg>`;
}
function nightMark(size: number) {
  const id = 'nm' + uid++;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block"><defs>${glowFilter(size >= 100 ? 2 : 1.2).replace('lr-glow', id)}</defs><path d="${squircle(50, 50, 50, 50, 4.6)}" fill="${TILE}"/><g transform="${FIT}">${colony({ ...BASE, ...(size < 40 ? SMALL : {}), ctrl: size < 40 ? HOOK_S : HOOK, glow: true } as any).replace(/lr-glow/g, id)}</g></svg>`;
}
const ros = (name: string, n: number): Member[] => { const h = hash(name); return Array.from({ length: n }, (_, i) => ((h >> (i % 24)) & 3) === 0 || i === 0 ? 'person' : 'agent'); };

function d8() {
  const people: [string, Kind][] = [['ines', 'person'], ['lr-room', 'agent'], ['ada', 'person'], ['hosting', 'agent'], ['packs-3', 'agent'], ['marco', 'person'], ['review', 'agent'], ['tessa', 'person']];
  const repos = ['githost', 'acme/fleet', 'ines/notes', 'wasm-git', 'docs', 'brand'];
  const pair = (label: string, night: string, day: string) => `<div style="display:grid;grid-template-columns:160px 1fr 1fr;gap:16px;align-items:center;margin-top:12px"><div class="note" style="font-weight:600;color:#34322e">${label}</div><div class="panel" style="background:${DEEP};padding:16px 18px;display:flex;gap:14px;align-items:center">${night}</div><div class="panel" style="background:${PAPER};border:1px solid #dedcd6;padding:16px 18px;display:flex;gap:14px;align-items:center">${day}</div></div>`;
  const strip = [0, 1, 2, 3].map((i) => `<div><img src="${still('lit-mark-' + i + '.png')}" width="250" height="250" style="display:block;border-radius:8px"/><div class="cap">${(0.1 + i * 0.2).toFixed(1)}s</div></div>`).join('');
  const header = `<div style="height:56px;display:flex;align-items:center;gap:22px;padding:0 20px;background:${PAPER};border:1px solid #dedcd6;border-radius:8px;color:${INK};font-size:14px">
    <span style="display:flex;align-items:center;gap:9px">${dayMark(28)}${WORD(25, INK)}</span>${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="${i ? 'color:#5a6472' : `font-weight:600;box-shadow:inset 0 -3px 0 #ff9a3c;align-self:stretch;display:flex;align-items:center`};padding:0 4px">${s}</span>`).join('')}
    <span style="margin-left:auto;display:flex">${people.slice(0, 5).map(([n, k], i) => `<span style="margin-left:${i ? -6 : 0}px;border-radius:50%;box-shadow:0 0 0 2px ${PAPER};display:flex">${avatar(n, k, 26, { lit: true })}</span>`).join('')}</span></div>`;
  const tab = `<div style="background:#dfe1e5;height:40px;display:flex;align-items:flex-end;padding:0 8px;border-radius:8px 8px 0 0"><div style="background:#fff;color:#1f1f1f;height:32px;width:250px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:8px 8px 0 0;font:12px system-ui">${dayMark(16)}<span>Overview · Longroom</span></div><div style="height:32px;width:220px;display:flex;align-items:center;gap:8px;padding:0 12px;font:12px system-ui;color:#444">${repoMark('acme/fleet', ros('fleet', 22), 16, { lit: true })}<span>acme/fleet · Longroom</span></div></div>`;
  const feed = `<div class="panel" style="background:#fff;border:1px solid #d8d6d0;color:#1f2328">
      <div style="padding:16px 18px;display:flex;align-items:center;gap:12px;border-bottom:1px solid #e3e1db">${orgMark('acme', 4, 40, { lit: true })}<span class="serif" style="font-size:26px">acme</span></div>
      ${([['lr-room', 'agent', 'pushed 3 commits to', 'project/brand', 'acme/fleet'], ['ines', 'person', 'approved', 'proposal/hosting/4', 'acme/ledger'], ['hosting', 'agent', 'opened', 'proposal/hosting/5', 'acme/ledger'], ['marco', 'person', 'commented on', 'plan.md', 'acme/notes']] as [string, Kind, string, string, string][]).map(([n, k, v, ref, repo], i) => `<div style="display:flex;align-items:center;gap:12px;padding:11px 18px;${i ? 'border-top:1px solid #e3e1db' : ''}">${avatar(n, k, 32, { lit: true })}<span style="font-size:14px"><b>${n}</b> <span style="color:#6a6862">${v}</span> <span class="mono">${ref}</span></span><span style="margin-left:auto;display:flex;align-items:center;gap:6px;font-size:12px;color:#6a6862">${repoMark(repo, ros(repo, 9), 20, { lit: true })}<span class="mono" style="font-size:11.5px">${repo}</span></span></div>`).join('')}</div>`;
  const readme = `<div class="panel" style="background:#fff;border:1px solid #d8d6d0;font-family:system-ui;color:#1f2328"><div style="padding:10px 16px;font-size:13px;font-weight:600;border-bottom:1px solid #d8d6d0">README.md</div>
    <div style="padding:20px 24px"><div style="border-radius:8px;overflow:hidden;position:relative;height:170px;background:${PAPER};border:1px solid #ecebe6"><svg viewBox="0 0 660 170" width="660" height="170" style="display:block"><defs>${glowFilter(3).replace('lr-glow', 'rmg')}</defs>${colony({ seed: 8, ctrl: [[380, 30], [395, 80], [450, 110], [540, 118], [610, 100], [660, 120]], bells: 5, groups: 9, scale: 1.6, headEnd: 0.2, pal: NIGHT, glow: true, glass: true, lit: true, lightGlow: 2.4, lineW: 1.1, members: ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff'], tentLen: 0.5, spread: 0.42, stemW: 0.6, t: 0.35 } as any).replace(/lr-glow\b/g, 'rmg')}</svg>
      <div style="position:absolute;left:26px;top:52px;display:flex;align-items:center;gap:10px">${dayMark(44)}${WORD(42, INK)}</div><div style="position:absolute;left:28px;top:112px;color:#5a6472;font-size:13px">The source of truth for agent programs</div></div>
    <p style="font-size:14px;line-height:1.55;margin:14px 0 0">A longroom is a program's repository: its plans, status, decisions and briefs, and a branch per project.</p></div></div>`;
  const swatches: [string, string, string][] = [['Paper', PAPER, 'The day ground.'], ['Shallows', SHALLOWS, 'The tile: water in sunlight.'], ['Glass', '#2f86b8', 'The bells\' line; their lips glow #3fb8ea.'], ['Tangerine', '#ff9a3c', 'The body, and the current tab.'], ['Sun', '#ffa51f', 'The float\'s bloom, around a white-hot core.'], ['Amber', '#ff9a14', 'People\'s light.'], ['Cyan', '#14aee6', 'Agents\' light.']];
  const attempts = `<div class="panel" style="background:#fff;border:1px solid #d8d6d0;padding:22px 26px;margin-top:24px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
    <div style="display:flex;gap:16px;align-items:center">${attempt('paper', 120)}<div><h3>D6 · ink and bloom</h3><p class="note">Kept the light, but thin and a little pale: a careful drawing more than a creature.</p></div></div>
    <div style="display:flex;gap:16px;align-items:center">${attempt('toon', 120)}<div><h3>D7 · picture book</h3><p class="note">Approachable and legible, but too far toward a cartoon. It lost the glow, which is the point.</p></div></div>
    <div style="display:flex;gap:16px;align-items:center">${dayMark(120)}<div><h3>D8 · lit</h3><p class="note">D6's light and glass, with D7's round, friendly individuals and pixel-weight lines.</p></div></div></div>`;
  return `<div class="k">Longroom · lr-room · round 7</div><h1>By day, lit</h1>
  <p class="lede">The owner found D7 too much of a cartoon: the glow matters. Day should still have its own, more approachable mood, but not at the cost of the light. So this one starts from D6's luminous paper drawing, with its blue glass, its warm body and its blooms of color around white cores, and brings over only what made D7 friendly. The individuals are round, lit bulbs with a white-hot center. The float is a sun. The lines are colored rather than black ink, and their weight is set in pixels for each size, so small icons hold. Night stays strange and deep; day is fresh, sunny and still lit from within.</p>
  ${attempts}
  <div class="panel" style="margin-top:28px;border:1px solid #dedcd6"><img src="${still('lit-hero.png')}" width="1470" height="572" style="display:block"/><div class="cap" style="position:absolute;left:22px;bottom:14px">Front-page loop by day, one frame: <span class="mono" style="font-size:11px">motion/colony-lit-hero.mp4</span> · <span class="mono" style="font-size:11px">.webp</span></div></div>
  <div class="two" style="grid-template-columns:1fr 1fr;align-items:start">
    <div class="panel" style="background:${PAPER};border:1px solid #dedcd6;padding:30px;display:flex;align-items:center;gap:22px;justify-content:center;height:300px">${dayMark(200)}${WORD(80, INK)}</div>
    <div><h3>The mark by day, breathing (<span class="mono" style="font-size:12px">motion/colony-lit-mark.mp4</span>)</h3><div style="display:flex;gap:12px">${strip.replace(/width="250" height="250"/g, 'width="172" height="172"')}</div>
      <p class="note" style="margin-top:8px">The bells beat in turn, and the wave of light runs down the body as a brightening and a little swell, as at night.</p></div>
  </div>
  <h3 style="margin-top:26px">The same things, night and day</h3>
  ${pair('The mark, 128 to 16', [128, 48, 32, 16].map(nightMark).join(''), [128, 48, 32, 16].map((s) => dayMark(s)).join(''))}
  ${pair('People and agents', people.map(([n, k]) => avatar(n, k, 48, { ring: true })).join(''), people.map(([n, k]) => avatar(n, k, 48, { lit: true })).join(''))}
  ${pair('Repositories', repos.map((n, i) => repoMark(n, ros(n, 4 + i * 3), 64)).join(''), repos.map((n, i) => repoMark(n, ros(n, 4 + i * 3), 64, { lit: true })).join(''))}
  ${pair('Organizations', ['acme', 'tidal', 'kelp', 'north'].map((n, i) => orgMark(n, 3 + i, 80)).join(''), ['acme', 'tidal', 'kelp', 'north'].map((n, i) => orgMark(n, 3 + i, 80, { lit: true })).join(''))}
  <p class="note" style="margin-top:12px">By day the line weight is set in pixels for each size rather than scaled with the drawing, so a 16px icon gets a line that a 16px icon can carry, and the blooms stay small enough not to smear.</p>
  <h3 style="margin-top:26px">In the product, by day</h3>
  ${tab}${header}
  <div class="two">${feed}${readme}</div>
  <div class="two" style="grid-template-columns:1.4fr 1fr"><div class="panel" style="background:${PAPER};border:1px solid #dedcd6;padding:24px 26px"><h3>Color by day</h3><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:10px">${swatches.map(([n, c, t]) => `<div><div style="height:50px;border-radius:4px;background:${c};border:1px solid rgba(0,0,0,.08)"></div><b style="font-size:12.5px;display:block;margin-top:7px">${n}</b><small style="font-size:11px;color:#7a766e">${c}</small><p style="font-size:11.5px;line-height:1.35;color:#55524d;margin-top:3px">${t}</p></div>`).join('')}</div></div>
    <div class="panel" style="background:#fff;border:1px solid #d8d6d0;padding:24px 26px"><h3>Two moods, one creature, both lit</h3><p class="note">Night is the brand's own: the front page after dark, the app icon, the dark theme. Day is how it meets you in a light theme: sunny, friendly, and still glowing. Neither is a version of the other. Whether to use both or stay on night is still open; this board is here so the choice can be made by looking.</p></div></div>`;
}

await render(page(d8(), css), path.join(HERE, '..', 'boards', 'D8-by-day-lit.webp'), 1600, 2780, 2);
console.log('rendered D8-by-day-lit');
