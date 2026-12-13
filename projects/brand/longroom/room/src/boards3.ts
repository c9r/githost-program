// Round 3 boards: the colony. usage: NM=<node_modules> node src/boards3.ts [prefix]
import path from 'node:path';
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, hash, type Pt } from './colony.ts';
import { squircle } from './lito.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const BOARDS = path.join(HERE, '..', 'boards');
const only = process.argv[2] ?? '';

const DEEP = '#03050a', TILE = '#071019', PAPER = '#f7f6f2', INK = '#0e1116', GLASS = '#cdeeff', LAMP = '#ffc46b', PERSON = '#ffc46b', AGENT = '#8fe3ff';
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const MARK = { bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, tentLen: 0.35, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7 };
let uid = 0;
/** The mark: the curled colony. On its deep tile for icons; free on deep grounds. */
function mark(size: number, opts: { tile?: boolean; tent?: number; seed?: number } = {}) {
  const id = 'g' + uid++;
  const g = size >= 300 ? 2.6 : size >= 100 ? 2 : size >= 40 ? 1.5 : 1.2;
  const t = opts.tile ? `<path d="${squircle(50, 50, 50, 50, 4.6)}" fill="${TILE}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><defs>${glowFilter(g).replace('lr-glow', id)}</defs>${t}${colony({ ...MARK, seed: opts.seed ?? 4, ctrl: HOOK, tentacles: opts.tent ?? 0 }).replace(/lr-glow/g, id)}</svg>`;
}
/** A long colony across a wide field: the illustration. */
function wide(W: number, H: number, ctrl: Pt[], o: Partial<typeof MARK> & { seed: number; groups: number; bells?: number; scale: number; members?: string[]; tentacles?: number }, bg = DEEP) {
  const id = 'w' + uid++;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="background:${bg};display:block"><defs>${glowFilter(o.scale * 2.6).replace('lr-glow', id)}</defs>${colony({ ...MARK, bells: 8, headEnd: 0.16, bellScale: 1, lightGlow: 2.4, stemW: 0.5, tentLen: 1, tentacles: undefined, ...o, ctrl } as any).replace(/lr-glow/g, id)}</svg>`;
}
/** Motes: distant colonies and drifting specks, for depth. */
function motes(W: number, H: number, n: number, seed: number) {
  let s = seed, out = '';
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) out += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${(0.5 + r() * 1.2).toFixed(2)}" fill="${r() > 0.7 ? LAMP : GLASS}" opacity="${(0.15 + r() * 0.35).toFixed(2)}"/>`;
  return out;
}
const WORD = (size: number, color: string) => `<span style="font-family:'Instrument Sans';font-weight:500;font-size:${size}px;letter-spacing:-0.015em;color:${color};line-height:1">Longroom</span>`;

const css = `
body{width:1600px;padding:64px 64px 72px;background:#e9e7e2}
.k{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#6d6a63;margin-bottom:10px}
h1{font-family:'Instrument Sans';font-weight:600;font-size:46px;letter-spacing:-.02em;line-height:1.06;margin-bottom:14px}
.lede{font-size:17.5px;line-height:1.58;color:#34322e;max-width:1040px}
h3{font-family:'Instrument Sans';font-weight:600;font-size:15px;margin:0 0 10px}
.note{font-size:13.5px;line-height:1.55;color:#55524b}
.panel{border-radius:8px;overflow:hidden;position:relative}
.cap{font-size:12px;color:#8a867e;margin-top:8px}
.on-deep .cap,.on-deep .note{color:#8796a8}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}`;

// ---------- C1: the colony ----------
function c1() {
  const longCtrl: Pt[] = [[110, 90], [140, 190], [260, 270], [470, 300], [650, 250], [860, 270], [1080, 340], [1300, 330], [1420, 290]];
  const roster = Array.from({ length: 26 }, (_, i) => (i % 3 === 0 ? PERSON : AGENT));
  const body = `<div class="k">Longroom · lr-room · round 3 · 1 of 3</div><h1>The colony</h1>
  <p class="lede">The longest animal on Earth isn't one animal. A siphonophore is a colony: thousands of individuals, each with its own work. Some swim, some feed, some keep watch, and they move as one long body through the dark, lit from within. Nobody is in charge of it and nothing in it is a servant; it holds together because each part can sense the others. That's what a program is at its best: many people and agents, one long body, room for more, going a long way. And it's a creature you want to look at.</p>
  <div class="panel" style="margin-top:28px">${wide(1472, 640, longCtrl, { seed: 21, groups: 26, scale: 4.2, members: roster, bells: 8 }).replace('</svg>', `${motes(1472, 640, 90, 5)}</svg>`)}<div class="cap" style="position:absolute;left:22px;bottom:16px;color:#8796a8">A colony of twenty-six: a head of glass swimming bells, and a long body of individuals, each with its own light. Warm lights are people; cool lights are agents. The threads below are how it touches the world.</div></div>
  <div class="two" style="grid-template-columns:600px 1fr">
    <div class="panel" style="background:${DEEP};height:600px;display:flex;align-items:center;justify-content:center">${mark(540, { tent: 1 })}</div>
    <div style="padding:8px 8px 0 12px"><h3>The mark: the colony, curled</h3>
      <p class="note">Coiled, a long body fits in a small space, the way a long-running program fits in one repository. The head is four glass bells around a glowing float; it's the face people will remember. The body curls under it and tapers to a thread, carrying its lights.</p>
      <p class="note" style="margin-top:12px">It's drawn, not diagrammed. It says nothing literal about git, rooms or windows, and it doesn't need to. What it carries is a feeling: something alive, luminous and many, at home in the dark and making its own light.</p>
      <h3 style="margin-top:24px">Why it's of now, and not a bank</h3>
      <p class="note">Bioluminescence is the oldest light there is and looks like the future: cold glass, warm sparks, deep blue-black. It's generative by nature, since no two colonies are alike, and it moves. Nothing in it is wood, brass or stone.</p>
      <h3 style="margin-top:24px">Never servitude</h3>
      <p class="note">In a colony no part owns another. People and agents are individuals in one body, each lit, each with its own work. The record (the stem) is what joins them.</p></div>
  </div>`;
  return page(body, css);
}

// ---------- C2: the mark and the name ----------
function c2() {
  const tab = (dark: boolean) => `<div style="background:${dark ? '#1f2023' : '#dfe1e5'};height:40px;display:flex;align-items:flex-end;padding:0 8px"><div style="background:${dark ? '#35363a' : '#fff'};color:${dark ? '#e8eaed' : '#1f1f1f'};height:32px;width:250px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:8px 8px 0 0;font:12px system-ui">${mark(16, { tile: true })}<span>Overview · Longroom</span></div></div>`;
  const header = (dark: boolean) => `<div style="height:56px;display:flex;align-items:center;gap:22px;padding:0 20px;background:${dark ? '#0a0c10' : '#efeee9'};border-bottom:1px solid ${dark ? '#22262d' : '#dedcd6'};color:${dark ? '#eef3f8' : INK};font-size:14px">
    <span style="display:flex;align-items:center;gap:9px">${mark(26, { tile: true })}${WORD(19, dark ? '#eef3f8' : INK)}</span>
    ${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="${i ? `color:${dark ? '#9aa6b4' : '#5a5853'}` : `font-weight:600;box-shadow:inset 0 -2px 0 ${LAMP};align-self:stretch;display:flex;align-items:center`};padding:0 4px">${s}</span>`).join('')}</div>`;
  const body = `<div class="k">Longroom · lr-room · round 3 · 2 of 3</div><h1>The mark and the name</h1>
  <p class="lede">The colony lives in the deep, so it always carries a little of the deep with it. On dark grounds it swims free. On light grounds it sits in its own tile of deep water, a window onto where it lives. The wordmark stays quiet so the creature can be the character: Instrument Sans 500, set plainly.</p>
  <div class="two" style="grid-template-columns:1fr 1fr">
    <div class="panel on-deep" style="background:${DEEP};height:420px;display:flex;align-items:center;justify-content:center;gap:28px">${mark(250)}${WORD(76, '#eef3f8')}</div>
    <div class="panel" style="background:${PAPER};height:420px;display:flex;align-items:center;justify-content:center;gap:28px">${mark(170, { tile: true })}${WORD(76, INK)}</div>
  </div>
  <div class="two" style="grid-template-columns:1.2fr 1fr">
    <div class="panel on-deep" style="background:${DEEP};padding:28px 30px"><h3 style="color:#cfd8e3">Sizes, free and on the tile</h3>
      <div style="display:flex;align-items:flex-end;gap:30px">${[160, 96, 64].map((s) => mark(s)).join('')}${[48, 32, 24, 16].map((s) => mark(s, { tile: true })).join('')}</div>
      <p class="note" style="margin-top:14px">Below 48px the mark always sits on its tile, and at 16px the colony is a lit curl with a bright head. It's still recognizably the creature, because the silhouette is a head and a curl, not its detail.</p></div>
    <div class="panel" style="background:linear-gradient(135deg,#c9d6e3,#e9e2d6);padding:28px 30px;display:flex;align-items:center;justify-content:center;gap:28px">${mark(180, { tile: true })}<div style="display:flex;flex-direction:column;gap:16px">${mark(96, { tile: true })}${mark(60, { tile: true })}</div><div class="cap" style="position:absolute;left:22px;bottom:14px;color:#55606c">App icon on a light wallpaper</div></div>
  </div>
  <h3 style="margin-top:26px">In the product: favicon and header, day and night</h3>
  <div class="two">${tab(false)}${tab(true)}</div>
  <div style="margin-top:14px;display:grid;gap:12px">${header(false)}${header(true)}</div>
  <div class="two" style="grid-template-columns:1.3fr 1fr">
    <div class="panel" style="background:${PAPER};padding:26px 28px"><h3>Color</h3><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px">
      ${[['Deep', DEEP, 'The ground the colony lives in; the tile.'], ['Glass', GLASS, 'The swimming bells: cool, clear, precise.'], ['Lamp', LAMP, 'Warm light: people, and the current tab.'], ['Spark', AGENT, 'Cool light: agents.'], ['Paper · Ink', PAPER, 'The product\'s day grounds, unchanged in spirit.']].map(([n, c, t]) => `<div><div style="height:56px;border-radius:4px;background:${c};border:1px solid rgba(0,0,0,.08)"></div><b style="font-size:13px;display:block;margin-top:8px">${n}</b><small style="font-size:11px;color:#7a766e">${c}</small><p style="font-size:12px;line-height:1.4;color:#55524d;margin-top:4px">${t}</p></div>`).join('')}</div>
      <p class="note" style="margin-top:12px">Glow is allowed here because it's the subject: bioluminescence. The glow belongs to the creature only. The UI itself stays flat paper and ink, with Lamp as its single accent.</p></div>
    <div class="panel" style="background:${PAPER};padding:26px 28px"><h3>Type</h3><div style="font-family:'Instrument Sans';font-weight:500;font-size:44px;letter-spacing:-.02em;line-height:1.05;margin:4px 0 10px">Many lights, one long body.</div><p class="note">Instrument Sans for the wordmark and display: plain and exact, so that it leaves the character to the creature. Red Hat Text stays in the UI.</p></div>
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
    <div style="position:absolute;inset:0">${wide(1472, 560, [[700, 120], [720, 210], [820, 280], [1000, 300], [1160, 250], [1330, 280], [1460, 360]], { seed: 33, groups: 20, scale: 3.6, members: Array.from({ length: 20 }, (_, i) => (i % 3 ? AGENT : PERSON)) }).replace('</svg>', `${motes(1472, 560, 70, 9)}</svg>`)}</div>
    <div style="position:absolute;left:56px;top:40px;display:flex;align-items:center;gap:10px">${mark(30, { tile: true })}${WORD(22, '#eef3f8')}</div>
    <div style="position:absolute;left:56px;top:150px;width:600px;color:#eef3f8"><div style="color:${LAMP};font-weight:600;font-size:14px;margin-bottom:16px">The source of truth for agent programs</div>
    <div style="font-family:'Instrument Sans';font-weight:500;font-size:60px;line-height:1.02;letter-spacing:-.025em">Every agent has a window. Longroom is the room.</div>
    <p style="color:#9aa6b4;font-size:17px;line-height:1.55;margin-top:20px;max-width:520px">The status, plans and decision logs you keep so agents don't lose the thread, in one repository.</p>
    <div style="margin-top:26px;display:flex;gap:22px;align-items:center;font-weight:600"><span style="background:#eef3f8;color:${INK};padding:13px 20px;border-radius:3px">Create a longroom</span><span style="border-bottom:2px solid #eef3f8;padding-bottom:3px">Read the docs</span></div></div></div>`;
  const heroDay = `<div class="panel" style="height:520px;background:${PAPER}">
    <div style="position:absolute;left:56px;top:40px;display:flex;align-items:center;gap:10px">${mark(30, { tile: true })}${WORD(22, INK)}</div>
    <div style="position:absolute;left:56px;top:140px;width:560px;color:${INK}"><div style="color:#9a5a00;font-weight:600;font-size:14px;margin-bottom:16px">The source of truth for agent programs</div>
    <div style="font-family:'Instrument Sans';font-weight:500;font-size:56px;line-height:1.02;letter-spacing:-.025em">Every agent has a window. Longroom is the room.</div>
    <div style="margin-top:28px;display:flex;gap:22px;align-items:center;font-weight:600"><span style="background:${INK};color:${PAPER};padding:13px 20px;border-radius:3px">Create a longroom</span><span style="border-bottom:2px solid ${INK};padding-bottom:3px">Read the docs</span></div></div>
    <div style="position:absolute;right:40px;top:40px;width:760px;height:440px;border-radius:14px;overflow:hidden">${wide(760, 440, [[150, 70], [170, 150], [260, 220], [420, 240], [560, 200], [700, 240], [760, 300]], { seed: 33, groups: 14, scale: 2.8, members: Array.from({ length: 14 }, (_, i) => (i % 3 ? AGENT : PERSON)) }).replace('</svg>', `${motes(760, 440, 40, 3)}</svg>`)}</div></div>`;
  const readme = (dark: boolean) => `<div class="panel" style="background:${dark ? '#0d1117' : '#fff'};border:1px solid ${dark ? '#30363d' : '#d8d6d0'};font-family:system-ui;color:${dark ? '#e6edf3' : '#1f2328'}">
    <div style="padding:10px 16px;font-size:13px;font-weight:600;border-bottom:1px solid ${dark ? '#30363d' : '#d8d6d0'}">README.md</div>
    <div style="padding:20px 24px"><div style="border-radius:8px;overflow:hidden;position:relative;height:170px;background:${DEEP}">${wide(660, 170, [[380, 30], [395, 80], [450, 110], [540, 118], [610, 100], [660, 120]], { seed: 8, groups: 9, scale: 1.6, members: [PERSON, AGENT, AGENT, PERSON, AGENT, AGENT, AGENT, PERSON, AGENT], bells: 5, tentLen: 0.5 })}
      <div style="position:absolute;left:26px;top:52px;display:flex;align-items:center;gap:10px">${mark(40)}${WORD(34, '#eef3f8')}</div><div style="position:absolute;left:28px;top:110px;color:#9aa6b4;font-size:13px">The source of truth for agent programs</div></div>
    <p style="font-size:14px;line-height:1.55;margin:14px 0 0">A longroom is a program's repository: its plans, status, decisions and briefs, and a branch per project.</p></div></div>`;
  const body = `<div class="k">Longroom · lr-room · round 3 · 3 of 3</div><h1>How it lives</h1>
  <p class="lede">Every longroom grows its own colony. Each person and each agent in the program is one individual on the body: a warm light for a person, a cool one for an agent. The colony is drawn from the roster and seeded by the program's name, so it's the same every time you look and different from every other. A small team is a short colony. A fleet trails a long curtain of light. A program that has run for years is very long. The front page swims through the deep; a light page holds the deep in a window.</p>
  <div class="two" style="grid-template-columns:1fr 1fr">${program('ines/notes', 2, 3, [[120, 60], [130, 130], [190, 190], [300, 210], [420, 190]], 700, 300, 2.8)}${program('acme/fleet', 6, 30, [[80, 60], [100, 130], [180, 180], [330, 190], [480, 150], [620, 190], [690, 250]], 700, 300, 2.2)}</div>
  <h3 style="margin-top:26px">Front page, night</h3>${heroNight}
  <h3 style="margin-top:22px">Front page, day: the deep held in a window</h3>${heroDay}
  <h3 style="margin-top:22px">README header</h3><div class="two">${readme(false)}${readme(true)}</div>`;
  return page(body, css);
}

const jobs: [string, () => string, number, number][] = [
  ['C1-colony', c1, 1600, 1560],
  ['C2-mark-name', c2, 1600, 1590],
  ['C3-how-it-lives', c3, 1600, 2170],
];
for (const [name, fn, w, h] of jobs) {
  if (only && !name.startsWith(only)) continue;
  await render(fn(), path.join(BOARDS, name + '.webp'), w, h, 2);
  console.log('rendered', name);
}
