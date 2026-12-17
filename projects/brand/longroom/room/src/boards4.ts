// Round 4 boards: the colony alive, glass head, the name in italic. usage: NM=<node_modules> node src/boards4.ts [prefix]
import path from 'node:path';
import fs from 'node:fs';
import { page, render, NM } from './lib.ts';
import { sign, SIGN_NIGHT, SIGN_DAY } from './sign.ts';
import { colony, glowFilter, NIGHT, hash, type Pt } from './colony.ts';
import { squircle } from './lito.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const BOARDS = path.join(HERE, '..', 'boards');
const only = process.argv[2] ?? '';

const DEEP = '#03050a', TILE = '#071019', PAPER = '#f7f6f2', INK = '#0e1116', GLASS = '#cdeeff', LAMP = '#ffc46b', PERSON = '#ffc46b', AGENT = '#8fe3ff';
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const MARK = { bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, tentLen: 0.35, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7, glass: true, spread: 0.42, t: 0.35 };
// below 40px: fewer, larger bells and a thicker body, so the head and the curl survive
const HOOK_S: Pt[] = [[36, 14], [32, 32], [38, 52], [56, 66], [74, 60], [76, 44], [64, 40]];
const SMALL = { bells: 3, groups: 5, scale: 1.5, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.2 };
/** On its tile the colony is drawn at 0.84 and centered by eye, so there's as much deep water above the head as below the lights. */
const TILE_FIT = 'translate(50,50) scale(.84) translate(-47,-41)';
let uid = 0;
/** The mark: the curled colony. On its deep tile for icons; free on deep grounds. */
function mark(size: number, opts: { tile?: boolean; tent?: number; seed?: number } = {}) {
  const id = 'g' + uid++;
  const g = size >= 300 ? 2.6 : size >= 100 ? 2 : size >= 40 ? 1.5 : 1.2;
  const t = opts.tile ? `<path d="${squircle(50, 50, 50, 50, 4.6)}" fill="${TILE}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><defs>${glowFilter(g).replace('lr-glow', id)}</defs>${t}<g transform="${opts.tile ? TILE_FIT : ''}">${colony({ ...MARK, ...(size < 40 ? SMALL : {}), seed: opts.seed ?? 4, ctrl: size < 40 ? HOOK_S : HOOK, tentacles: opts.tent ?? 0 } as any).replace(/lr-glow/g, id)}</g></svg>`;
}
/** A long colony across a wide field: the illustration. */
function wide(W: number, H: number, ctrl: Pt[], o: Partial<typeof MARK> & { seed: number; groups: number; bells?: number; scale: number; members?: string[]; tentacles?: number }, bg = DEEP) {
  const id = 'w' + uid++;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="background:${bg};display:block"><defs>${glowFilter(o.scale * 2.6).replace('lr-glow', id)}</defs>${colony({ ...MARK, bells: 7, headEnd: 0.2, bellScale: 1.1, spread: 0.6, lightGlow: 2.4, stemW: 0.5, tentLen: 1, tentacles: undefined, ...o, ctrl } as any).replace(/lr-glow/g, id)}</svg>`;
}
/** Motes: distant colonies and drifting specks, for depth. */
function motes(W: number, H: number, n: number, seed: number) {
  let s = seed, out = '';
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) out += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(0.5 + r() * 1.2).toFixed(2)}" fill="${r() > 0.7 ? LAMP : GLASS}" opacity="${(0.15 + r() * 0.35).toFixed(2)}"/>`;
  return out;
}
const ff = (n: string, p: string, file: string, style = 'normal', w = '400') => `@font-face{font-family:'${n}';src:url('file://${path.join(NM, p, 'files', file)}');font-style:${style};font-weight:${w}}`;
const SERIF = ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2') + ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'italic');
/** The wordmark: Instrument Serif italic, a hair tight. Its swing is the creature's swim. */
const WORD = (size: number, color: string) => `<span style="font-family:'Instrument Serif';font-style:italic;font-size:${size}px;letter-spacing:-0.005em;color:${color};line-height:1;padding-right:.08em">Longroom</span>`;
const STILLS = path.join(process.env.TMPDIR ?? '/tmp', 'lr-stills');
const still = (f: string) => 'file://' + path.join(STILLS, f);
// frames from the committed loops: hero at 0.5s, 1.5s… and the mark at 0.1s, 0.3s…
{
  const { execFileSync } = await import('node:child_process');
  fs.mkdirSync(STILLS, { recursive: true });
  const MOTION = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'motion');
  for (let i = 0; i < 4; i++) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(i + 0.5), '-i', path.join(MOTION, 'colony-hero.mp4'), '-frames:v', '1', path.join(STILLS, `hero-${i}.png`)]);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(0.1 + i * 0.2), '-i', path.join(MOTION, 'colony-mark.mp4'), '-frames:v', '1', path.join(STILLS, `mark-${i}.png`)]);
  }
}

const css = SERIF + `
body{font-family:'Instrument Sans';width:1600px;padding:64px 64px 72px;background:#e9e7e2}
.k{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#6d6a63;margin-bottom:10px}
h1{font-family:'Instrument Serif';font-weight:400;font-size:58px;letter-spacing:-.01em;line-height:1.06;margin-bottom:14px}
.lede{font-size:17.5px;line-height:1.58;color:#34322e;max-width:1040px}
h3{font-family:'Instrument Sans';font-weight:600;font-size:15px;margin:0 0 10px}
.note{font-size:13.5px;line-height:1.55;color:#55524b}
.panel{border-radius:8px;overflow:hidden;position:relative}
.cap{font-size:12px;color:#8a867e;margin-top:8px}
.on-deep .cap,.on-deep .note{color:#8796a8}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}`;

// ---------- D1: alive ----------
function d1() {
  const strip = [0, 1, 2, 3].map((i) => `<div><img src="${still('mark-' + i + '.png')}" width="340" height="340" style="display:block;border-radius:8px"/><div class="cap" style="color:#8796a8">${(0.1 + i * 0.2).toFixed(1)}s</div></div>`).join('');
  const body = `<div class="k">Longroom · lr-room · round 4 · 1 of 3</div><h1>The colony, alive</h1>
  <p class="lede">A siphonophore is never still. Its bells pulse one after another, each a breath behind the last, so the colony swims by taking turns. Light travels down the body from the head to the last individual and starts again. Nothing in it waits for an order. The colony now does all of this, on a four-second loop that's small enough for a front page and calm enough to leave running.</p>
  <div class="panel" style="margin-top:28px"><img src="${still('hero-1.png')}" width="1472" height="572" style="display:block"/><div class="cap" style="position:absolute;left:22px;bottom:16px;color:#8796a8">Front-page loop, one frame: <span style="font-family:'JetBrains Mono';font-size:11px">motion/colony-hero.mp4</span> · <span style="font-family:'JetBrains Mono';font-size:11px">.webp</span>. Two farther colonies drift behind, out of focus (other programs), through marine snow.</div></div>
  <h3 style="margin-top:26px">The mark breathing: the bells take turns, light runs down the body</h3>
  <div class="panel on-deep" style="background:${DEEP};padding:22px 18px 14px;display:flex;justify-content:space-between">${strip}</div>
  <div class="cap"><span style="font-family:'JetBrains Mono';font-size:11px">motion/colony-mark.mp4</span> · <span style="font-family:'JetBrains Mono';font-size:11px">.webp</span>, 600 × 600, four-second loop. Still everywhere that motion would distract, and still under prefers-reduced-motion.</div>
  <div class="two" style="grid-template-columns:1fr 1fr;margin-top:30px">
    <div><h3>The head, in glass</h3><div class="panel" style="background:${DEEP};height:420px;display:flex;align-items:center;justify-content:center">${mark(400)}</div>
      <p class="note" style="margin-top:12px">The swimming bells are glass now: clear in the middle and bright at the rim, with fine ridges and one specular arc. You see the body through them. The float above them is the colony's lamp. The body is one smooth tapering line, and each individual hangs from it as a soft light in a faint flask.</p></div>
    <div><h3>Mark or illustration? Both, and the same drawing</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div class="panel" style="background:${DEEP};height:200px;display:flex;align-items:center;justify-content:center">${mark(180)}</div>
        <div class="panel" style="background:${DEEP};height:200px;display:flex;align-items:center;justify-content:center;opacity:.9">${sign(SIGN_NIGHT, 170, 'sgA')}</div>
        <div class="cap" style="margin-top:0">Kept: the colony, curled</div><div class="cap" style="margin-top:0">Tried and set aside: a distilled sign</div></div>
      <p class="note" style="margin-top:12px">I tried distilling it into a flat sign of a float, two bells and a curl. It stopped being the creature: at a glance it read as a palm tree with a snail's tail, and it lost exactly what made the colony land: that it's alive, luminous and rewards a second look. So the mark is the colony itself, curled into a square, and the illustration is the same creature uncurled. What reads at a glance is the silhouette, a bright head over a curl of lights, and that survives down to 16px (next board).</p>
      <p class="note" style="margin-top:12px">That's how the octocat works too. It's a character first, and it's the same character on a sticker, in a header and in a favicon. There's no geometry that stands in for it.</p></div>
  </div>`;
  return page(body, css);
}

// ---------- C2: the mark and the name ----------
function c2() {
  const tab = (dark: boolean) => `<div style="background:${dark ? '#1f2023' : '#dfe1e5'};height:40px;display:flex;align-items:flex-end;padding:0 8px"><div style="background:${dark ? '#35363a' : '#fff'};color:${dark ? '#e8eaed' : '#1f1f1f'};height:32px;width:250px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:8px 8px 0 0;font:12px system-ui">${mark(16, { tile: true })}<span>Overview · Longroom</span></div></div>`;
  const header = (dark: boolean) => `<div style="height:56px;display:flex;align-items:center;gap:22px;padding:0 20px;background:${dark ? '#0a0c10' : '#efeee9'};border-bottom:1px solid ${dark ? '#22262d' : '#dedcd6'};color:${dark ? '#eef3f8' : INK};font-size:14px">
    <span style="display:flex;align-items:center;gap:9px">${mark(28, { tile: true })}${WORD(25, dark ? '#eef3f8' : INK)}</span>
    ${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="${i ? `color:${dark ? '#9aa6b4' : '#5a5853'}` : `font-weight:600;box-shadow:inset 0 -2px 0 ${LAMP};align-self:stretch;display:flex;align-items:center`};padding:0 4px">${s}</span>`).join('')}</div>`;
  const body = `<div class="k">Longroom · lr-room · round 4 · 2 of 3</div><h1>The mark and the name</h1>
  <p class="lede">The colony lives in the deep, so it always carries a little of the deep with it. On dark grounds it swims free. On light grounds it sits in its own tile of deep water, a window onto where it lives. The name is set in Instrument Serif italic. It has a long, quick, slightly leaning hand: a contemporary display face with the swing of something swimming, not the stiffness of a ledger. Its two o's and the double-o of room give it a rhythm of small round bodies in a row, which is the colony again, in letters.</p>
  <div class="two" style="grid-template-columns:1fr 1fr">
    <div class="panel on-deep" style="background:${DEEP};height:420px;display:flex;align-items:center;justify-content:center;gap:0">${mark(290)}${WORD(76, '#eef3f8')}</div>
    <div class="panel" style="background:${PAPER};height:420px;display:flex;align-items:center;justify-content:center;gap:28px">${mark(170, { tile: true })}${WORD(76, INK)}</div>
  </div>
  <div class="two" style="grid-template-columns:1.2fr 1fr">
    <div class="panel on-deep" style="background:${DEEP};padding:28px 30px"><h3 style="color:#cfd8e3">Sizes, free and on the tile</h3>
      <div style="display:flex;align-items:flex-end;gap:30px">${[160, 96, 64].map((s) => mark(s)).join('')}${[48, 32, 24, 16].map((s) => mark(s, { tile: true })).join('')}</div>
      <p class="note" style="margin-top:14px">Below 48px the mark always sits on its tile. Below 40px it's redrawn, not shrunk: three larger bells and a thicker body, so at 16px it's a lit curl with a bright head. It's still recognizably the creature, because the silhouette is a head and a curl, not its detail.</p></div>
    <div class="panel" style="background:linear-gradient(135deg,#c9d6e3,#e9e2d6);padding:28px 30px;display:flex;align-items:center;justify-content:center;gap:28px">${mark(180, { tile: true })}<div style="display:flex;flex-direction:column;gap:16px">${mark(96, { tile: true })}${mark(60, { tile: true })}</div><div class="cap" style="position:absolute;left:22px;bottom:14px;color:#55606c">App icon on a light wallpaper</div></div>
  </div>
  <h3 style="margin-top:26px">In the product: favicon and header, day and night</h3>
  <div class="two">${tab(false)}${tab(true)}</div>
  <div style="margin-top:14px;display:grid;gap:12px">${header(false)}${header(true)}</div>
  <div class="two" style="grid-template-columns:1.3fr 1fr">
    <div class="panel" style="background:${PAPER};padding:26px 28px"><h3>Color</h3><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px">
      ${[['Deep', DEEP, 'The ground the colony lives in; the tile.'], ['Glass', GLASS, 'The swimming bells: cool, clear, precise.'], ['Lamp', LAMP, 'Warm light: people, and the current tab.'], ['Spark', AGENT, 'Cool light: agents.'], ['Paper · Ink', PAPER, 'The product\'s day grounds, unchanged in spirit.']].map(([n, c, t]) => `<div><div style="height:56px;border-radius:4px;background:${c};border:1px solid rgba(0,0,0,.08)"></div><b style="font-size:13px;display:block;margin-top:8px">${n}</b><small style="font-size:11px;color:#7a766e">${c}</small><p style="font-size:12px;line-height:1.4;color:#55524d;margin-top:4px">${t}</p></div>`).join('')}</div>
      <p class="note" style="margin-top:12px">Glow is allowed here because it's the subject: bioluminescence. The glow belongs to the creature only. The UI itself stays flat paper and ink, with Lamp as its single accent.</p></div>
    <div class="panel" style="background:${PAPER};padding:26px 28px"><h3>Type</h3><div style="font-family:'Instrument Serif';font-size:50px;letter-spacing:-.01em;line-height:1.02;margin:4px 0 6px">Many lights, <i>one long body.</i></div><div style="font-family:'Instrument Sans';font-weight:500;font-size:17px;margin-bottom:10px">Instrument Sans for interface and labels<br><span style="font-family:'JetBrains Mono';font-size:14px">JetBrains Mono for refs</span></div><p class="note">Instrument Serif, in roman and italic, is the voice for the name and for display; Instrument Sans is its sibling for everything people read at work. They come from the same studio and were made to sit together, so the switch from a headline to a list doesn't jar. All three are open fonts.</p></div>
  </div>`;
  return page(body, css);
}

// ---------- C3: how it lives ----------
function c3() {
  const program = (name: string, people: number, agents: number, ctrl: Pt[], W = 700, H = 360, scale = 2.6) => {
    // people and agents share one body: spread the people along it, seeded by the program's name
    const n = people + agents, step = n / people, off = hash(name) % Math.max(1, Math.floor(step));
    const roster = Array.from({ length: n }, (_, i) => (Math.floor((i - off) / step) !== Math.floor((i - off - 1) / step) && i >= off ? PERSON : AGENT));
    return `<div class="panel" style="background:${DEEP}">${wide(W, H, ctrl, { seed: hash(name) % 1000, groups: people + agents, scale, members: roster, bells: Math.min(8, 3 + Math.round((people + agents) / 6)), tentLen: 0.6 })}<div class="cap" style="position:absolute;left:18px;bottom:12px;color:#8796a8"><b style="color:#cfd8e3">${name}</b> · ${people} people, ${agents} agents</div></div>`;
  };
  const heroNight = `<div class="panel" style="height:560px;background:${DEEP}">
    <div style="position:absolute;inset:0">${wide(1472, 560, [[680, 140], [740, 220], [840, 280], [1000, 300], [1160, 250], [1330, 280], [1460, 360]], { seed: 33, groups: 20, scale: 3.6, members: Array.from({ length: 20 }, (_, i) => (i % 3 ? AGENT : PERSON)) }).replace('</svg>', `${motes(1472, 560, 70, 9)}</svg>`)}</div>
    <div style="position:absolute;left:56px;top:40px;display:flex;align-items:center;gap:10px">${mark(32, { tile: true })}${WORD(29, '#eef3f8')}</div>
    <div style="position:absolute;left:56px;top:150px;width:600px;color:#eef3f8"><div style="color:${LAMP};font-weight:600;font-size:14px;margin-bottom:16px">The source of truth for agent programs</div>
    <div style="font-family:'Instrument Serif';font-size:72px;line-height:.98;letter-spacing:-.012em">Many lights,<br><i>one long body.</i></div>
    <p style="color:#9aa6b4;font-size:17px;line-height:1.55;margin-top:20px;max-width:520px">People and agents in one program, each with its own work, joined by one record: the plans, status and decisions that keep everyone on the thread.</p>
    <div style="margin-top:26px;display:flex;gap:22px;align-items:center;font-weight:600"><span style="background:#eef3f8;color:${INK};padding:13px 20px;border-radius:3px">Create a longroom</span><span style="border-bottom:2px solid #eef3f8;padding-bottom:3px">Read the docs</span></div></div></div>`;
  const heroDay = `<div class="panel" style="height:520px;background:${PAPER}">
    <div style="position:absolute;left:56px;top:40px;display:flex;align-items:center;gap:10px">${mark(32, { tile: true })}${WORD(29, INK)}</div>
    <div style="position:absolute;left:56px;top:140px;width:560px;color:${INK}"><div style="color:#9a5a00;font-weight:600;font-size:14px;margin-bottom:16px">The source of truth for agent programs</div>
    <div style="font-family:'Instrument Serif';font-size:66px;line-height:.98;letter-spacing:-.012em">Many lights,<br><i>one long body.</i></div>
    <div style="margin-top:28px;display:flex;gap:22px;align-items:center;font-weight:600"><span style="background:${INK};color:${PAPER};padding:13px 20px;border-radius:3px">Create a longroom</span><span style="border-bottom:2px solid ${INK};padding-bottom:3px">Read the docs</span></div></div>
    <div style="position:absolute;right:40px;top:40px;width:760px;height:440px;border-radius:14px;overflow:hidden">${wide(760, 440, [[130, 90], [190, 160], [280, 220], [420, 240], [560, 200], [700, 240], [760, 300]], { seed: 33, groups: 14, scale: 2.8, members: Array.from({ length: 14 }, (_, i) => (i % 3 ? AGENT : PERSON)) }).replace('</svg>', `${motes(760, 440, 40, 3)}</svg>`)}</div></div>`;
  const readme = (dark: boolean) => `<div class="panel" style="background:${dark ? '#0d1117' : '#fff'};border:1px solid ${dark ? '#30363d' : '#d8d6d0'};font-family:system-ui;color:${dark ? '#e6edf3' : '#1f2328'}">
    <div style="padding:10px 16px;font-size:13px;font-weight:600;border-bottom:1px solid ${dark ? '#30363d' : '#d8d6d0'}">README.md</div>
    <div style="padding:20px 24px"><div style="border-radius:8px;overflow:hidden;position:relative;height:170px;background:${DEEP}">${wide(660, 170, [[380, 30], [395, 80], [450, 110], [540, 118], [610, 100], [660, 120]], { seed: 8, groups: 9, scale: 1.6, members: [PERSON, AGENT, AGENT, PERSON, AGENT, AGENT, AGENT, PERSON, AGENT], bells: 5, tentLen: 0.5 })}
      <div style="position:absolute;left:26px;top:52px;display:flex;align-items:center;gap:10px">${mark(44)}${WORD(42, '#eef3f8')}</div><div style="position:absolute;left:28px;top:110px;color:#9aa6b4;font-size:13px">The source of truth for agent programs</div></div>
    <p style="font-size:14px;line-height:1.55;margin:14px 0 0">A longroom is a program's repository: its plans, status, decisions and briefs, and a branch per project.</p></div></div>`;
  const body = `<div class="k">Longroom · lr-room · round 4 · 3 of 3</div><h1>How it lives</h1>
  <p class="lede">Every longroom grows its own colony. Each person and each agent in the program is one individual on the body: a warm light for a person, a cool one for an agent. The colony is drawn from the roster and seeded by the program's name, so it's the same every time you look and different from every other. A small team is a short colony. A fleet trails a long curtain of light. A program that has run for years is very long. The front page swims through the deep; a light page holds the deep in a window.</p>
  <div class="two" style="grid-template-columns:1fr 1fr">${program('ines/notes', 2, 3, [[120, 60], [130, 130], [190, 190], [300, 210], [420, 190]], 700, 300, 2.8)}${program('acme/fleet', 6, 30, [[80, 60], [100, 130], [180, 180], [330, 190], [480, 150], [620, 190], [690, 250]], 700, 300, 2.2)}</div>
  <h3 style="margin-top:26px">Front page, night</h3>${heroNight}
  <h3 style="margin-top:22px">Front page, day: the deep held in a window</h3>${heroDay}
  <h3 style="margin-top:22px">README header</h3><div class="two">${readme(false)}${readme(true)}</div>`;
  return page(body, css);
}

const jobs: [string, () => string, number, number][] = [
  ['D1-alive', d1, 1600, 1990],
  ['D2-mark-name', c2, 1600, 1640],
  ['D3-how-it-lives', c3, 1600, 2170],
];
for (const [name, fn, w, h] of jobs) {
  if (only && !name.startsWith(only)) continue;
  await render(fn(), path.join(BOARDS, name + '.webp'), w, h, 2);
  console.log('rendered', name);
}
