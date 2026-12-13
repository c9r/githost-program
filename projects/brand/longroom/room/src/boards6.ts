// Round 5 boards: a creature for everything (D5), and the colony on paper (D6). usage: NM=<node_modules> node src/boards6.ts [D5|D6]
import path from 'node:path';
import { page, render, NM } from './lib.ts';
import { avatar, type Kind } from './avatar.ts';
import { repoMark, orgMark, type Member } from './creature.ts';
import { colony, glowFilter, NIGHT, hash, type Pt } from './colony.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const only = process.argv[2] ?? '';
const DEEP = '#03050a', PAPER = '#f7f6f2', INK = '#0e1116', LAMP = '#ffc46b', AGENT = '#8fe3ff';
const ff = (n: string, p: string, file: string, style = 'normal') => `@font-face{font-family:'${n}';src:url('file://${path.join(NM, p, 'files', file)}');font-style:${style}}`;
const SERIF = ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2') + ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'italic');
const css = SERIF + `
body{font-family:'Instrument Sans';width:1600px;padding:64px 64px 72px;background:#e9e7e2}
.k{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#6d6a63;margin-bottom:10px}
h1{font-family:'Instrument Serif';font-weight:400;font-size:58px;letter-spacing:-.01em;line-height:1.06;margin-bottom:14px}
.lede{font-size:17.5px;line-height:1.58;color:#34322e;max-width:1040px}
h3{font-weight:600;font-size:15px;margin:0 0 10px}
.note{font-size:13.5px;line-height:1.55;color:#55524b}
.on-deep .note{color:#8796a8}
.panel{border-radius:8px;overflow:hidden;position:relative}
.cap{font-size:12px;color:#8a867e;margin-top:8px}
.mono{font-family:'JetBrains Mono';font-size:12.5px}
.serif{font-family:'Instrument Serif';font-style:italic}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}`;
const WORD = (size: number, color: string) => `<span class="serif" style="font-size:${size}px;letter-spacing:-0.005em;color:${color};line-height:1;padding-right:.08em">Longroom</span>`;
const ros = (name: string, n: number): Member[] => { const h = hash(name); return Array.from({ length: n }, (_, i) => ((h >> (i % 24)) & 3) === 0 || i === 0 ? 'person' : 'agent'); };
const who = (name: string): Kind => (['ines', 'marco', 'ada', 'ruth', 'kenji', 'sol', 'tessa'].includes(name) ? 'person' : 'agent');

// ---------- D5: a creature for everything ----------
function d5() {
  const org = 'acme';
  const repos: [string, number, string][] = [['fleet', 22, 'The fleet of build agents and their runbooks'], ['ledger', 9, 'Accounts, spend and the record of every run'], ['notes', 4, 'Plans, status and decisions'], ['wasm-git', 13, 'Git in Rust, compiled to WebAssembly']];
  const family = `<div class="panel on-deep" style="background:${DEEP};padding:34px 40px;display:grid;grid-template-columns:240px 1fr;gap:40px;align-items:center">
    <div style="text-align:center">${orgMark(org, 4, 220)}<div style="color:#dfe7ef;margin-top:12px"><span class="serif" style="font-size:28px">acme</span></div><div class="note">an organization: a school of colonies</div></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:22px">${repos.map(([n, k]) => `<div style="text-align:center">${repoMark(org + '/' + n, ros(n, k), 150)}<div class="mono" style="color:#cfd8e3;margin-top:8px">${org}/${n}</div><div class="note" style="font-size:12px">${k} members: a colony</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:10px">${ros(n, Math.min(k, 8)).map((m, i) => avatar(`${n}-${i}`, m, 26)).join('')}</div></div>`).join('')}</div></div>`;
  const names = ['githost', 'program', 'packs', 'ines/notes', 'acme/fleet', 'wasm-git', 'docs', 'brand', 'ledger', 'mirror', 'bench', 'auth', 'tidal/charts', 'kelp/forest', 'north/wind', 'atlas'];
  const grid = `<div class="panel on-deep" style="background:${DEEP};padding:30px 36px;display:grid;grid-template-columns:repeat(8,1fr);row-gap:20px">${names.map((n, i) => `<div style="display:flex;flex-direction:column;align-items:center;gap:7px">${repoMark(n, ros(n, 3 + ((i * 5) % 18)), 104)}<span class="mono" style="color:#bfcad6;font-size:11.5px">${n}</span></div>`).join('')}</div>`;
  const orgs = `<div class="panel on-deep" style="background:${DEEP};padding:26px 30px;display:flex;justify-content:space-between;align-items:center">${['acme', 'tidal', 'kelp', 'north', 'atlas', 'ines'].map((n, i) => `<div style="text-align:center">${orgMark(n, 3 + i, 118)}<div class="serif" style="color:#dfe7ef;font-size:20px;margin-top:6px">${n}</div></div>`).join('')}</div>`;
  const grow = `<div class="panel on-deep" style="background:${DEEP};padding:26px 30px;display:flex;gap:24px;align-items:center;justify-content:center">${[3, 8, 16].map((k) => `<div style="text-align:center">${repoMark('acme/ledger', ros('ledger', k), 130)}<div class="note" style="font-size:12px">${k} members</div></div>`).join('')}</div>`;
  const list = (dark: boolean) => {
    const fg = dark ? '#e6edf3' : '#1f2328', mut = dark ? '#8b98a8' : '#6a6862', line = dark ? '#22272e' : '#e3e1db';
    return `<div class="panel" style="background:${dark ? '#0d1117' : '#fff'};border:1px solid ${dark ? '#30363d' : '#d8d6d0'};color:${fg}">
      <div style="padding:18px 20px;display:flex;align-items:center;gap:14px;border-bottom:1px solid ${line}">${orgMark(org, 4, 48)}<span class="serif" style="font-size:30px">acme</span><span style="margin-left:auto;font-size:13px;color:${mut}">4 repositories · 48 members</span></div>
      ${repos.map(([n, k, d], i) => `<div style="display:flex;align-items:center;gap:14px;padding:13px 20px;${i ? `border-top:1px solid ${line}` : ''}">${repoMark(org + '/' + n, ros(n, k), 40)}<div><div class="mono" style="font-size:14px;font-weight:600;color:${fg}">${org}/${n}</div><div style="font-size:13px;color:${mut};margin-top:2px">${d}</div></div>
        <span style="margin-left:auto;display:flex">${ros(n, Math.min(k, 5)).map((m, j) => `<span style="margin-left:${j ? -6 : 0}px;border-radius:50%;box-shadow:0 0 0 2px ${dark ? '#0d1117' : '#fff'};display:flex">${avatar(`${n}-${j}`, m, 22)}</span>`).join('')}</span><span style="font-size:12px;color:${mut};width:40px;text-align:right">${k}</span></div>`).join('')}</div>`;
  };
  return `<div class="k">Longroom · lr-room · round 5 · 1 of 2</div><h1>A creature for everything</h1>
  <p class="lede">Longroom's own mark is one colony among many. Every repository grows its own, curled into its own square: its posture (a hook, a wave, a loop, a long arc), its heading and its head come from its name, and its lights from its members, warm and cool. It grows when people and agents join. An organization is a school of colonies swimming the same way. Every person and agent is one individual. Nothing is picked by hand and no two are alike, so across a whole host, a creature is how you know where you are.</p>
  <h3 style="margin-top:28px">One organization, its repositories, their members</h3>${family}
  <h3 style="margin-top:24px">Sixteen repositories</h3>${grid}
  <div class="two" style="grid-template-columns:1.25fr 1fr"><div><h3>Six organizations</h3>${orgs}</div><div><h3>A repository growing as people and agents join</h3>${grow}</div></div>
  <h3 style="margin-top:24px">At work: an organization's repositories, day and night</h3><div class="two" style="margin-top:0">${list(false)}${list(true)}</div>`;
}

// ---------- D6: on paper ----------
function d6() {
  const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
  const MARK = { seed: 4, ctrl: HOOK, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7, glass: true, spread: 0.42, t: 0.35 };
  let n = 0;
  const mk = (size: number, paper: boolean, tile = false) => { const id = 'd6m' + n++; const g = size > 60 ? 2.2 : 1.3; const t = tile ? `<rect width="100" height="100" rx="22" fill="#071019"/>` : ''; const fit = tile ? 'translate(50,50) scale(.84) translate(-47,-41)' : ''; return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block;overflow:visible"><defs>${glowFilter(g).replace('lr-glow', id)}</defs>${t}<g transform="${fit}">${colony({ ...MARK, paper: paper && !tile } as any).replace(/lr-glow\b/g, id)}</g></svg>`; };
  const ctrl: Pt[] = [[90, 70], [120, 150], [220, 210], [380, 220], [520, 185], [650, 215], [720, 260]];
  const mem = Array.from({ length: 18 }, (_, i) => (i % 3 ? AGENT : LAMP));
  const wide = (paper: boolean, W = 720, H = 330, c = ctrl, sc = 3) => { const id = 'd6w' + n++; return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block"><defs>${glowFilter(sc * 2.4).replace('lr-glow', id)}</defs>${colony({ seed: 21, ctrl: c, bells: 6, groups: 18, scale: sc, headEnd: 0.2, pal: NIGHT, glow: true, members: mem, glass: true, spread: 0.6, taper: true, stemW: 0.5, lightGlow: 2.4, bellScale: 1.1, tentLen: 0.8, soft: true, bracts: false, t: 0.35, paper } as any).replace(/lr-glow\b/g, id)}</svg>`; };
  const hero = `<div class="panel" style="height:540px;background:${PAPER}">
    <div style="position:absolute;right:0;top:40px">${wide(true, 900, 480, [[110, 60], [160, 150], [290, 220], [470, 235], [620, 200], [770, 235], [900, 300]], 3.4)}</div>
    <div style="position:absolute;left:56px;top:40px;display:flex;align-items:center;gap:10px">${mk(34, false, true)}${WORD(29, INK)}</div>
    <div style="position:absolute;left:56px;top:150px;width:560px;color:${INK}"><div style="color:#9a5a00;font-weight:600;font-size:14px;margin-bottom:16px">The source of truth for agent programs</div>
    <div style="font-family:'Instrument Serif';font-size:66px;line-height:.98;letter-spacing:-.012em">Many lights,<br><i>one long body.</i></div>
    <div style="margin-top:28px;display:flex;gap:22px;align-items:center;font-weight:600"><span style="background:${INK};color:${PAPER};padding:13px 20px;border-radius:3px">Create a longroom</span><span style="border-bottom:2px solid ${INK};padding-bottom:3px">Read the docs</span></div></div></div>`;
  const people: [string, Kind][] = [['ines', 'person'], ['lr-room', 'agent'], ['ada', 'person'], ['hosting', 'agent'], ['packs-3', 'agent'], ['marco', 'person'], ['review', 'agent'], ['tessa', 'person']];
  return `<div class="k">Longroom · lr-room · round 5 · 2 of 2</div><h1>On paper, without the deep</h1>
  <p class="lede">The owner asked whether the colony can sit straight on paper, without its tile of deep water. Put on paper as it is, it vanishes: its light is lighter than the page. Inverted, it turns into a pinned specimen with its lights gone dark. But it can be drawn for daylight. The glass becomes blue ink, the body warm ink, and each light becomes a bloom of saturated color around a white core, the way a lamp is drawn by day. It's a daylight cousin rather than the same creature: about half the magic, but still alive and still itself, and large enough it's lovely. Small, it fails.</p>
  <div class="two" style="margin-top:28px"><div class="panel" style="background:${DEEP}">${wide(false)}</div><div class="panel" style="background:${PAPER};border:1px solid #dedcd6">${wide(true)}</div></div>
  <div class="cap">The same colony, by night and drawn for daylight.</div>
  <h3 style="margin-top:26px">Front page, day: the colony on the page itself, no window</h3>${hero}
  <div class="two" style="grid-template-columns:1.1fr 1fr">
    <div class="panel" style="background:${PAPER};border:1px solid #dedcd6;padding:24px 28px"><h3>The mark on paper, by size</h3>
      <div style="display:flex;gap:26px;align-items:flex-end">${mk(180, true)}${mk(64, true)}${mk(32, true)}${mk(16, true)}<span style="width:1px;align-self:stretch;background:#dedcd6"></span>${mk(32, false, true)}${mk(16, false, true)}</div>
      <p class="note" style="margin-top:14px">Above about 48px the paper drawing holds. Below it, the blue ink and the warm blooms fall into a scribble, while the tile (right) still reads as a lit creature at 16px. So on light grounds: the drawing at large sizes, the tile for icons and favicons.</p></div>
    <div class="panel" style="background:${PAPER};border:1px solid #dedcd6;padding:24px 28px"><h3>Individuals and repositories on paper</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap">${people.map(([nm, k]) => avatar(nm, k, 56, { paper: true, ring: false })).join('')}</div>
      <div style="display:flex;gap:12px;margin-top:10px;align-items:center">${people.map(([nm, k]) => avatar(nm, k, 32, { paper: true })).join('')}<span style="width:14px"></span>${people.map(([nm, k]) => avatar(nm, k, 24, { paper: true })).join('')}</div>
      <div style="display:flex;gap:16px;margin-top:16px">${['githost', 'acme/fleet', 'ines/notes', 'wasm-git', 'docs'].map((nm, i) => repoMark(nm, ros(nm, 5 + i * 3), 84, { paper: true })).join('')}</div>
      <p class="note" style="margin-top:12px">At 56, 32 and 24px the individuals stay recognizable on paper, better than I expected, because their shapes carry them. What they lose is the light: by day they read as small drawings, not as lamps. Where warm and cool have to be told apart at a glance, as in a dense list, the round of deep water still does it better.</p></div>
  </div>
  <div class="panel" style="background:#fff;border:1px solid #d8d6d0;margin-top:20px;padding:22px 26px"><h3>The verdict</h3><p class="note" style="font-size:15px;color:#34322e">Yes for the illustration, no for the small mark. On a light page the colony can swim on the paper itself, drawn for daylight: the front page, a README header, an empty state, print. Icons and favicons keep their deep at every size. Avatars can go either way: on paper they're drawings, on their deep round they're lights. The night version stays the true one; the daylight drawing is how it looks when you meet it by day.</p></div>`;
}

const jobs: [string, () => string, number, number][] = [['D5-a-creature-for-everything', d5, 1600, 1830], ['D6-on-paper', d6, 1600, 1860]];
for (const [name, fn, w, h] of jobs) {
  if (only && !name.startsWith(only)) continue;
  await render(page(fn(), css), path.join(HERE, '..', 'boards', name + '.webp'), w, h, 2);
  console.log('rendered', name);
}
