// Round 2 boards: Raking light (RL-*) and The lit o with windows onto one room (LO-*).
// usage: NM=<node_modules> node src/boards2.ts [only-prefix]
import fs from 'node:fs';
import path from 'node:path';
import { page, render } from './lib.ts';
import { RK, rake, rakeSvg } from './raking.ts';
import { FAV16_RAKE, pixelSvg } from './pixel.ts';
import { squircle } from './lito.ts';
import { ANCHORS, roomField } from './field.ts';
import {
  T, RKC, rkLockup, rkWord, rkFavicon, LOC, loMark, loFavicon, loWordmark,
  appHeader, tab, readme, appCss, fieldDefs, avatar, FW, FH, ROOM, type Mode, type Who,
} from './parts.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const BOARDS = path.join(HERE, '..', 'boards');
const only = process.argv[2] ?? '';
const fmt = (n: number) => +n.toFixed(2);

const boardCss = `
body{width:1600px;padding:64px 64px 72px;background:#ebe9e4}
.k{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#6d6a63;margin-bottom:10px}
h1{font-family:'Host Grotesk';font-weight:600;font-size:44px;letter-spacing:-.02em;line-height:1.08;margin-bottom:14px}
.lede{font-size:17px;line-height:1.55;color:#3d3a35;max-width:980px}
h3{font-family:'Host Grotesk';font-weight:600;font-size:15px;margin:0 0 10px;letter-spacing:.005em}
.note{font-size:13px;line-height:1.5;color:#5d5a53}
.panel{border-radius:6px;overflow:hidden;position:relative}
.cap{font-size:12px;color:#8a867e;margin-top:8px}
.d{color:#f6f3ee}.d .note,.d .cap{color:#a9a49c}
${appCss}`;

const whoDemo: (Who & { role: string })[] = [
  { name: 'ines', kind: 'person', role: 'person · owner' },
  { name: 'builder-7', kind: 'agent', role: 'agent · works for ines' },
  { name: 'marcus', kind: 'person', role: 'person' },
  { name: 'reviewer-2', kind: 'agent', role: 'agent · works for marcus' },
  { name: 'ada', kind: 'person', role: 'person' },
  { name: 'scribe', kind: 'agent', role: 'agent · works for ines' },
  { name: 'plat-git', kind: 'agent', role: 'agent · works for ada' },
  { name: 'priya', kind: 'person', role: 'person' },
];

// ================= RAKING LIGHT =================
function rkHero(mode: Mode) {
  const t = T[mode], c = RKC[mode];
  const lock = rkLockup(30, mode).svg;
  const R = rake(RK.mark);
  const bw = R.bb.x2 - R.bb.x1, bh = R.bb.y2 - R.bb.y1;
  const s = Math.min(520 / bw, 640 / bh);
  const ox = 1390 - bw * s - R.bb.x1 * s, oy = 150 - R.bb.y1 * s;
  const art = `<svg width="1440" height="900" style="position:absolute;inset:0"><g transform="translate(${fmt(ox)},${fmt(oy)}) scale(${fmt(s)})"><path d="${R.win}" fill="${c.win}"/><path d="${R.light}" fill="${c.light}"/></g></svg>`;
  return `<div class="hero" style="background:${t.ground};color:${t.ink}">${art}
  <div class="nav"><span>${lock}</span><div><span>Product</span><span>Docs</span><span>Pricing</span><span>Sign in</span></div></div>
  <div class="copy"><div class="eb" style="color:${t.accentText}">The source of truth for agent programs</div>
  <h2 style="font-family:'Funnel Display';">Every agent has a window. Longroom is the room.</h2>
  <p style="color:${t.sub}">The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom ties every change to the credential that made it, tells agents when the guidance changes or another agent is changing the same notes, and keeps what it ran itself apart from what agents report.</p>
  <div class="cta"><span class="btn" style="background:${t.ink};color:${t.ground}">Create a longroom</span><span class="lnk" style="border-color:${t.ink}">Read the docs</span></div></div></div>`;
}
const heroCss = `
.hero{width:1440px;height:900px;position:relative;overflow:hidden;font-family:'Red Hat Text'}
.hero .nav{position:absolute;left:96px;right:96px;top:44px;display:flex;align-items:center;justify-content:space-between;font-size:16px}
.hero .nav div{display:flex;gap:40px}
.hero .copy{position:absolute;left:96px;top:220px;width:700px}
.hero .eb{font-size:15px;font-weight:600;letter-spacing:.02em;margin-bottom:22px}
.hero h2{font-weight:600;font-size:76px;line-height:1.0;letter-spacing:-.03em;margin-bottom:30px}
.hero p{font-size:19px;line-height:1.55;max-width:600px;margin-bottom:38px}
.hero .cta{display:flex;align-items:center;gap:28px;font-weight:600;font-size:16px}
.hero .btn{padding:15px 24px;border-radius:3px}.hero .lnk{border-bottom:2px solid;padding-bottom:3px}
.scaled{transform-origin:0 0}`;

function rlMark() {
  const D = T.night, L = T.day;
  const R = rake(RK.mark);
  // construction: window and the same window laid down, with guides from each corner to its image
  const g = RK.mark, sc = g.s ?? 1;
  const pts: [number, number][] = [[0, 0], [g.w, 0], [g.w, g.h - g.w / 2], [0, g.h - g.w / 2], [g.w / 2, g.h]];
  const img = ([x, y]: [number, number]) => [sc * (x + g.k * y), g.gap + sc * g.m * y];
  const guides = pts.map((p) => { const [a, b] = img(p); return `<line x1="${p[0]}" y1="${-p[1]}" x2="${fmt(a)}" y2="${fmt(b)}" stroke="#8a867e" stroke-width=".35" stroke-dasharray="1.2 1.2"/><circle cx="${p[0]}" cy="${-p[1]}" r=".9" fill="#8a867e"/><circle cx="${fmt(a)}" cy="${fmt(b)}" r=".9" fill="#8a867e"/>`; }).join('');
  const pad = 8, vb = `${R.bb.x1 - pad} ${R.bb.y1 - pad} ${R.bb.x2 - R.bb.x1 + 2 * pad} ${R.bb.y2 - R.bb.y1 + 2 * pad}`;
  const construction = `<svg viewBox="${vb}" width="520"><path d="${R.win}" fill="none" stroke="#17171a" stroke-width=".5"/><path d="${R.light}" fill="none" stroke="#f26b1d" stroke-width=".5"/>${guides}
    <line x1="-6" y1="${g.gap - 0.01}" x2="${R.bb.x2 + 4}" y2="${g.gap - 0.01}" stroke="#c9c5bc" stroke-width=".3"/></svg>`;
  const ladder = (mode: Mode) => {
    const c = RKC[mode], bg = T[mode].ground;
    return `<div class="lad" style="background:${bg}">
      ${[128, 64].map((s) => `<div>${rakeSvg(RK.mark, c, s, 0.02)}<small>${s}</small></div>`).join('')}
      ${[32, 24].map((s) => `<div>${rakeSvg(RK.small, c, s, 0.02)}<small>${s} · small</small></div>`).join('')}
      <div>${rkFavicon(mode, 32)}<small>32 tile</small></div><div>${rkFavicon(mode, 16)}<small>16 pixel</small></div></div>`;
  };
  const body = `<div class="k">Longroom · lr-room · round 2 · 1 of 5</div><h1>Raking light</h1>
  <p class="lede">A tall window, and the light it lays across the floor late in the day. The light is the same window, laid down by a low sun: every point of it is a point of the window, sheared and stretched along the floor. So the mark is one form told twice: upright, and long. The window is the view each agent has; the light is what it brings into the room. <b>Long</b> is in the light itself.</p>
  <div class="grid1">
    <div class="panel big" style="background:${D.ground}">${rakeSvg(RK.mark, RKC.night, 560, 0.1)}<div class="cap" style="position:absolute;left:24px;bottom:18px">The mark on ink, Honey and Apricot: its home ground</div></div>
    <div class="col">
      <div class="panel" style="background:${L.ground};padding:22px 26px"><h3>Construction</h3>${construction}
        <p class="note">One shape, one transform: x′ = 1.25 (x + 1.1 y), y′ = 0.6 y, set a gap below the sill. The far end of the light is the window's arch, flattened, so it always ends round, never in a point. The gap between window and light is the brand's measure.</p></div>
      <div class="panel" style="background:${L.ground};padding:22px 26px"><h3>On paper</h3><div style="display:flex;gap:30px;align-items:center">${rakeSvg(RK.mark, RKC.day, 200, 0.06)}${rakeSvg(RK.mark, RKC.mono('#17171a'), 120, 0.06)}<p class="note" style="max-width:260px">By day the window is Honey and its light Apricot, both lit, never ink: the window is the brightest thing in a room. Mono (right) is for one-color printing only.</p></div></div>
    </div>
  </div>
  <h3 style="margin-top:34px">Sizes: drawn for each size, not scaled</h3>
  ${ladder('day')}${ladder('night')}
  <div class="pix"><div>${pixelSvg(FAV16_RAKE, { ground: '#0f0e0d', W: RKC.night.win, L: RKC.night.light, radius: 3 }, 160)}</div>
  <p class="note">At 32 and 24 the light is shorter and steeper (<i>small</i>), so it stays a patch of light rather than a slash. At 16 the mark is hand-placed on the pixel grid on an ink tile: four pixels of window with a rounded head, and a two-pixel band of light stepping down to a rounded end. The tile keeps it luminous on light and dark tab bars alike.</p></div>`;
  return page(body, boardCss + `
  .grid1{display:grid;grid-template-columns:760px 1fr;gap:20px;margin-top:30px}
  .big{height:760px;display:flex;align-items:center;justify-content:center}
  .col{display:grid;grid-template-rows:auto 1fr;gap:20px}
  .lad{display:flex;align-items:flex-end;gap:44px;padding:26px 30px 18px;border-radius:6px;margin-bottom:10px}
  .lad div{display:flex;flex-direction:column;align-items:center;gap:8px}.lad small{font-size:11px;color:#8a867e}
  .pix{display:flex;gap:30px;align-items:center;margin-top:16px}.pix .note{max-width:700px}`);
}

function rlWord() {
  const L = T.day, D = T.night;
  const swatch = (name: string, day: string, night: string, role: string) => `<div class="sw"><div class="chips"><i style="background:${day}"></i><i style="background:${night}"></i></div><b>${name}</b><small>${day} · ${night}</small><p>${role}</p></div>`;
  const body = `<div class="k">Longroom · lr-room · round 2 · 2 of 5</div><h1>Raking light: the name, the color, the type</h1>
  <p class="lede">The wordmark is Funnel Display 600, drawn as outlines and tracked a little tight. It's contemporary and open, precise and friendly, with a single-story g. In the lockup the mark stands a little taller than the word, from above the cap height to below the descenders, set well apart so that it reads as a symbol. Longroom in the brand and in prose; longroom on disk and in commands.</p>
  <div class="two" style="margin-top:28px">
    <div class="panel pl" style="background:${L.ground}">${rkLockup(96, 'day').svg}</div>
    <div class="panel pl" style="background:${D.ground}">${rkLockup(96, 'night').svg}</div>
  </div>
  <div class="three">
    <div class="panel pm" style="background:${L.ground}"><svg viewBox="0 -60 ${rkWord(72, L.ink).width} 80" height="80">${rkWord(72, L.ink).svg}</svg><div class="cap">The word alone, for places where the mark already stands nearby</div></div>
    <div class="panel pm" style="background:${L.ground}">${rkLockup(56, 'mono', { mono: '#17171a' }).svg}<div class="cap">Mono, one color</div></div>
    <div class="panel pm" style="background:${D.ground}">${rkLockup(56, 'mono', { mono: '#f6f3ee' }).svg}<div class="cap">Mono on ink</div></div>
  </div>
  <div class="two">
    <div class="panel ps" style="background:${L.chrome}"><div class="hs1">${rkLockup(20, 'day', { small: true }).svg}${rkLockup(15, 'day', { small: true }).svg}</div><div class="cap">Header sizes, 20 and 15px, with the small drawing</div></div>
    <div class="panel ps" style="background:${D.chrome}"><div class="hs1">${rkLockup(20, 'night', { small: true }).svg}${rkLockup(15, 'night', { small: true }).svg}</div><div class="cap">The same on ink</div></div>
  </div>
  <div class="two" style="grid-template-columns:1.25fr 1fr">
    <div class="panel" style="background:${L.ground};padding:26px 28px"><h3>Color (day · night), from lr-world's palette</h3><div class="sws">
      ${swatch('Honey', RKC.day.win, RKC.night.win, 'The window: the source, the brightest thing in any composition.')}
      ${swatch('Apricot', RKC.day.light, RKC.night.light, 'The light the window lays on the floor. The current tab.')}
      ${swatch('Apricot text', L.accentText, D.accentText, 'Light as text: eyebrows, links in prose (4.5:1 or better).')}
      ${swatch('Paper · Ink', L.ground, D.ground, 'The grounds. A cleaner paper than the stones\' and a near-neutral ink.')}
      ${swatch('Ink · Paper', L.ink, D.ink, 'Text and primary buttons, as now.')}
    </div><p class="note" style="margin-top:14px">Neutrals and lights are lr-world's palette, so the routes read as one system. This mark needs two of its lights at once, because it is a source and what the source casts: Honey for the window, Apricot for the light on the floor, each a flat plane with a hard edge, never a gradient. Everywhere else, one light per surface, and Apricot is the accent (the current tab and the eyebrow). The product's state colors are unchanged.</p></div>
    <div class="panel" style="background:${L.ground};padding:26px 28px"><h3>Type</h3>
      <div style="font-family:'Funnel Display';font-weight:600;font-size:46px;line-height:1.02;letter-spacing:-.03em;margin:6px 0 10px">Every agent has a window.</div>
      <p class="note">Funnel Display (OFL) for display: the wordmark, headlines and the front page. Precise but friendly, of now without being a tech cliché.</p>
      <div style="font-size:16px;line-height:1.5;margin:14px 0 8px">The status, plans and decision logs you keep so agents don't lose the thread, in one repository.</div>
      <p class="note">Red Hat Text stays as the UI and body face, so nothing in the product's type scale moves.</p></div>
  </div>`;
  return page(body, boardCss + `
  .two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:20px}
  .pl{height:300px;display:flex;align-items:center;justify-content:center}
  .pm{height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .ps{height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}.hs1{display:flex;gap:56px;align-items:center}.pm .cap{max-width:560px;text-align:center}
  .sws{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}.sw .chips{display:flex;height:56px;border-radius:4px;overflow:hidden;border:1px solid rgba(0,0,0,.08);margin-bottom:8px}.sw i{flex:1}
  .sw b{font-size:13px;display:block}.sw small{font-size:11px;color:#7a766e}.sw p{font-size:12px;line-height:1.4;color:#55524d;margin-top:4px}`);
}

function inUse(dir: 'rk' | 'lo') {
  const isRk = dir === 'rk';
  const me = (mode: Mode) => avatar({ name: 'ines', kind: 'person' }, 24, mode);
  const brand = (mode: Mode) => isRk ? rkLockup(19, mode, { small: true }).svg : loWordmark(21, mode).svg;
  const accent = (mode: Mode) => isRk ? RKC[mode].light : LOC[mode].light;
  const fav = (mode: Mode) => isRk ? rkFavicon(mode, 16) : loFavicon(mode, 16);
  const banner = (mode: Mode) => {
    const t = T[mode];
    if (isRk) {
      const R = rake(RK.mark), lk = rkLockup(58, mode);
      return `<svg viewBox="0 0 1280 320" style="background:${t.ground}"><g transform="translate(70,${fmt(160 - lk.H / 2)})">${lk.svg}</g>
      <text x="72" y="270" font-family="Red Hat Text" font-size="22" fill="${t.sub}">The source of truth for agent programs</text>
      <g transform="translate(980,40) scale(3.1)"><path d="${R.win}" transform="translate(0,${-R.bb.y1})" fill="${RKC[mode].win}"/><path d="${R.light}" transform="translate(0,${-R.bb.y1})" fill="${RKC[mode].light}"/></g></svg>`;
    }
    const wm = loWordmark(64, mode);
    return `<svg viewBox="0 0 1280 320" style="background:${t.ground}"><g transform="translate(70,70)">${wm.svg}</g>
      <text x="72" y="210" font-family="Red Hat Text" font-size="22" fill="${t.sub}">The source of truth for agent programs</text>
      ${bandWindows(1280, 320, [[820, 70, 120, 'agent'], [960, 110, 84, 'person'], [1070, 60, 130, 'agent'], [1060, 210, 70, 'person']], mode, { x: -900, y: 0, s: 320 / 900 })}</svg>`;
  };
  const num = isRk ? '3 of 5' : '4 of 4';
  const title = isRk ? 'Raking light, in use' : 'The lit o, in use';
  const lede = isRk
    ? 'The product\'s layout doesn\'t move. The change is the mark, and the light\'s color where the product already has an accent: the current section, and the eyebrow on the front page. The favicon is the ink tile, so it glows on light and dark tab bars alike.'
    : 'The wordmark is the lockup: its lit o is the mark, so nothing stands beside the word. The mark alone is for icons. The current section takes Honey, and avatars are windows onto the room.';
  const hero = (mode: Mode) => `<div class="hs"><div class="scaled" style="transform:scale(.5)">${isRk ? rkHero(mode) : loHero(mode)}</div></div>`;
  const body = `${isRk ? '' : fieldDefs()}<div class="k">Longroom · lr-room · round 2 · ${num}</div><h1>${title}</h1><p class="lede">${lede}</p>
  <h3 style="margin-top:28px">Browser tabs, favicon at 16px</h3><div class="two">${tab('day', fav('day'), 'Overview · Longroom')}${tab('night', fav('night'), 'Overview · Longroom')}</div>
  <h3 style="margin-top:24px">App header</h3>${appHeader('day', brand('day'), accent('day'), me('day'))}<div style="height:12px"></div>${appHeader('night', brand('night'), accent('night'), me('night'))}
  <h3 style="margin-top:24px">Front page (half size; full size on its own board)</h3><div class="two">${hero('day')}${hero('night')}</div>
  <h3 style="margin-top:24px">README header</h3><div class="two">${readme('day', banner('day'))}${readme('night', banner('night'))}</div>`;
  return page(body, boardCss + heroCss + loHeroCss + `.two{display:grid;grid-template-columns:1fr 1fr;gap:20px}.hs{width:720px;height:450px;overflow:hidden;border-radius:6px}`);
}

// ================= THE LIT O =================
/** Windows cut into a wall, each showing the one room behind at its true position. */
function bandWindows(W: number, H: number, wins: [number, number, number, 'person' | 'agent'][], mode: Mode, at = { x: 0, y: 0, s: H / FH }) {
  const s = at.s;
  const id = 'bw' + W + mode;
  const shapes = wins.map(([x, y, d, k]) => k === 'person' ? `<circle cx="${x + d / 2}" cy="${y + d / 2}" r="${d / 2}"/>` : `<path d="${squircle(x + d / 2, y + d / 2, d / 2, d / 2, 3.2, 96)}"/>`).join('');
  void mode;
  return `<defs><clipPath id="${id}">${shapes}</clipPath></defs><g clip-path="url(#${id})"><g transform="translate(${at.x},${at.y}) scale(${fmt(s)})"><use href="#lr-room"/></g></g><g fill="none" stroke="#ffffff" stroke-opacity="${mode === 'night' ? 0.16 : 0}" stroke-width="1.5">${shapes}</g>`;
}
function loHero(mode: Mode) {
  const t = T[mode];
  const wm = loWordmark(30, mode).svg;
  const row: [number, number, number, 'person' | 'agent', string, string][] = [
    [96, 640, 120, 'person', 'ines', ''], [246, 660, 100, 'agent', 'builder-7', 'for ines'], [376, 630, 130, 'agent', 'reviewer-2', 'for marcus'],
    [536, 650, 110, 'person', 'marcus', ''], [676, 640, 120, 'agent', 'scribe', 'for ines'], [826, 670, 92, 'person', 'ada', ''],
    [948, 635, 126, 'agent', 'plat-git', 'for ada'], [1104, 655, 106, 'agent', 'deploy-7', 'for priya'], [1240, 645, 104, 'person', 'priya', ''],
  ];
  // snap each window onto a lit place in the room behind it (anchors are windows' edges and pools of light)
  const at = { x: -40, y: 540, s: 0.4 };
  if (!ANCHORS.length) roomField();
  const pts = ANCHORS.filter((_, i) => i % 5 === 0 || i % 5 === 1).map(([ax, ay]) => [at.x + ax * at.s, at.y + ay * at.s]).filter(([x, y]) => y > 600 && y < 840 && x > 60 && x < 1400);
  let prevRight = 70;
  for (const r of row) {
    const want = r[0] + r[2] / 2;
    const cand = pts.filter(([x]) => x - r[2] / 2 > prevRight + 18).sort((a, b) => Math.abs(a[0] - want) - Math.abs(b[0] - want))[0];
    if (!cand) { r[2] = 0; continue; }
    r[0] = Math.round(cand[0] - r[2] * 0.45); r[1] = Math.round(Math.min(700, Math.max(630, cand[1] - r[2] * 0.5)));
    prevRight = r[0] + r[2];
  }
  for (let i = row.length - 1; i >= 0; i--) if (!row[i][2]) row.splice(i, 1);
  const band = `<svg width="1440" height="900" style="position:absolute;inset:0">${bandWindows(1440, 900, row.map(([x, y, d, k]) => [x, y, d, k]), mode, at)}</svg>`;
  const labels = row.map(([x, y, d, , n, f]) => `<div class="lbl" style="left:${x}px;top:${y + d + 10}px;width:${d}px"><b>${n}</b>${f ? `<span style="color:${t.sub}">${f}</span>` : ''}</div>`).join('');
  return `<div class="hero lo" style="background:${t.ground};color:${t.ink}">${band}${labels}
  <div class="nav"><span>${wm}</span><div><span>Product</span><span>Docs</span><span>Pricing</span><span>Sign in</span></div></div>
  <div class="copy"><div class="eb" style="color:${LOC[mode].text}">The source of truth for agent programs</div>
  <h2 style="font-family:'Host Grotesk';">Every agent has a window. Longroom is the room.</h2>
  <p style="color:${t.sub}">The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom ties every change to the credential that made it, and tells agents when the guidance changes or another agent is changing the same notes.</p>
  <div class="cta"><span class="btn" style="background:${t.ink};color:${t.ground}">Create a longroom</span><span class="lnk" style="border-color:${t.ink}">Read the docs</span></div></div></div>`;
}
const loHeroCss = `.hero.lo .copy{top:150px;width:1000px}.hero.lo h2{font-size:72px;max-width:980px}.hero.lo p{max-width:640px}
.lbl{position:absolute;font-size:13px;line-height:1.35;text-align:center}.lbl b{display:block;font-weight:600}.lbl span{display:block;font-size:12px}`;

function loMarkBoard() {
  const L = T.day, D = T.night;
  const swatch = (name: string, day: string, night: string, role: string) => `<div class="sw"><div class="chips"><i style="background:${day}"></i><i style="background:${night}"></i></div><b>${name}</b><small>${day} · ${night}</small><p>${role}</p></div>`;
  const body = `<div class="k">Longroom · lr-room · round 2 · 1 of 4</div><h1>The lit o</h1>
  <p class="lede">Longroom has three o's, like three windows along a wall, and one of them is lit. The lit o is a window with someone in it. By day you see its frame and the light inside. At night you see only the light, so on ink the word's o is solid light. The o is drawn as a softened square rather than a circle, so it reads as a window and never as an eye, a target or an egg.</p>
  <div class="grid1">
    <div class="panel big" style="background:${D.ground}">${loMark('night', 420)}<div class="cap" style="position:absolute;left:24px;bottom:18px">The mark on ink: the frame barely there, the light on</div></div>
    <div class="col">
      <div class="panel" style="background:${L.ground};display:flex;align-items:center;justify-content:center;gap:40px">${loMark('day', 220)}<div class="lad2">${[64, 32, 24].map((s) => loMark('day', s)).join('')}${loFavicon('day', 16)}</div></div>
      <div class="panel" style="background:${D.ground};display:flex;align-items:center;justify-content:center;gap:40px"><div class="lad2">${[64, 32, 24].map((s) => loMark('night', s)).join('')}${loFavicon('night', 16)}</div>${loMark('night', 160, true)}<span class="cap">App icon</span></div>
    </div>
  </div>
  <div class="two">
    <div class="panel pl" style="background:${L.ground}">${loWordmark(104, 'day').svg}</div>
    <div class="panel pl" style="background:${D.ground}">${loWordmark(104, 'night').svg}</div>
  </div>
  <div class="three">
    <div class="panel pm" style="background:${L.chrome}">${loWordmark(22, 'day').svg}<div class="cap">Header, 22px</div></div>
    <div class="panel pm" style="background:${D.chrome}">${loWordmark(22, 'night').svg}<div class="cap">Header on ink</div></div>
    <div class="panel pm" style="background:${L.ground}">${loWordmark(48, 'mono').svg}<div class="cap">Mono: the o's counter stays open</div></div>
  </div>
  <div class="two" style="grid-template-columns:1.25fr 1fr">
    <div class="panel" style="background:${L.ground};padding:26px 28px"><h3>Color (day · night)</h3><div class="sws">
      ${swatch('Honey', LOC.day.light, LOC.night.light, 'The light in the o. The current tab: the one lit thing on a page.')}
      ${swatch('Frame', LOC.day.frame, LOC.night.frame, 'The window\'s frame: ink by day, dim by night.')}
      ${swatch('Honey text', LOC.day.text, LOC.night.text, 'Light as text: eyebrows, links in prose.')}
      ${swatch('Paper · Ink', L.ground, D.ground, 'Grounds.')}
      ${swatch('The room', ROOM.sky, ROOM.glow, 'Sky, dusk, pale, Honey, Apricot and ember, on the room\'s dark wall. Only ever seen through a window.')}
    </div><p class="note" style="margin-top:14px">One light in the brand, Honey, from lr-world's palette, on its near-neutral grounds. The room behind the windows carries the rest of the color, and it's seen only through windows. Flat fields only, never a gradient.</p></div>
    <div class="panel" style="background:${L.ground};padding:26px 28px"><h3>Type</h3>
      <div style="font-family:'Host Grotesk';font-weight:600;font-size:46px;line-height:1.02;letter-spacing:-.03em;margin:6px 0 10px">Longroom is the room.</div>
      <p class="note">Host Grotesk 600 for the wordmark and display, carried over from the stones because it was already right. Its o takes the window's corners without looking borrowed. Red Hat Text stays in the UI.</p></div>
  </div>`;
  return page(body, boardCss + `
  .grid1{display:grid;grid-template-columns:760px 1fr;gap:20px;margin-top:30px}
  .big{height:560px;display:flex;align-items:center;justify-content:center}
  .col{display:grid;grid-template-rows:1fr 1fr;gap:20px}.lad2{display:flex;align-items:center;gap:18px}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:20px}
  .pl{height:260px;display:flex;align-items:center;justify-content:center}
  .pm{height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .sws{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}.sw .chips{display:flex;height:56px;border-radius:4px;overflow:hidden;border:1px solid rgba(0,0,0,.08);margin-bottom:8px}.sw i{flex:1}
  .sw b{font-size:13px;display:block}.sw small{font-size:11px;color:#7a766e}.sw p{font-size:12px;line-height:1.4;color:#55524d;margin-top:4px}`);
}

function loRoomBoard() {
  const list = (mode: Mode) => {
    const t = T[mode];
    return `<div class="list" style="background:${t.surface};border:1px solid ${t.rule};color:${t.ink}">
      <div class="lh" style="border-bottom:1px solid ${t.rule}"><b>In the room</b><span style="color:${t.sub}">ines/program · 8</span></div>
      ${whoDemo.map((w, i) => `<div class="li" style="border-bottom:1px solid ${t.rule}">${avatar(w, 32, mode + i)}<div><b>${w.name}</b><span style="color:${t.sub}">${w.role}</span></div><span class="act" style="color:${t.sub}">${['pushed 4 notes to main', 'opened “status: week 3”', 'reviewed #41', 'is changing PLAN.md', 'merged #39', 'wrote decisions/0012', 'pushed to project/git', 'commented on #42'][i]}</span></div>`).join('')}</div>`;
  };
  const pile = (mode: Mode) => `<div class="pile" style="background:${T[mode].surface};border:1px solid ${T[mode].rule};color:${T[mode].ink}">${whoDemo.slice(0, 5).map((w, i) => `<span style="margin-left:${i ? -6 : 0}px;border-radius:50%;box-shadow:0 0 0 2px ${T[mode].surface};display:inline-flex">${avatar(w, 20, 'p' + mode + i)}</span>`).join('')}<span style="margin-left:10px;color:${T[mode].sub}">5 in the room</span>
    <span class="cm" style="color:${T[mode].sub}">${avatar(whoDemo[1], 20, 'c' + mode)}<b style="color:${T[mode].ink}">builder-7</b> for ines · pushed <code>status: week 3</code></span></div>`;
  const body = `${fieldDefs()}<div class="k">Longroom · lr-room · round 2 · 2 of 4</div><h1>Windows onto one room</h1>
  <p class="lede">There is one room, drawn once: tall windows, the light they throw, and its pools on the floor. Every person and every agent is a window cut onto it. Your avatar is the part of the room you see, chosen from your name, so it's the same everywhere and nobody else's. People's windows are round; agents' are the lit o's softened square. Put a team side by side and you see pieces of one place.</p>
  <div class="panel" style="margin-top:28px;background:${ROOM.wall}"><svg viewBox="0 0 ${FW} ${FH}" width="1472"><use href="#lr-room"/></svg><div class="cap" style="position:absolute;left:20px;bottom:14px;color:#a9a49c">The room, whole (4000 × 900). Nobody sees it all; the front page shows it through many windows at once.</div></div>
  <div class="two">${list('day')}${list('night')}</div>
  <div class="two" style="margin-top:20px">${pile('day')}${pile('night')}</div>
  <div class="sizes">${whoDemo.map((w, i) => `<div>${avatar(w, 64, 's' + i)}${avatar(w, 40, 't' + i)}${avatar(w, 24, 'u' + i)}${avatar(w, 16, 'v' + i)}<small>${w.name}</small></div>`).join('')}</div>
  <p class="note" style="margin-top:14px;max-width:1100px">Rules: the room is flat color, never a gradient and never redrawn per person. A window always shows at least one lit shape: crops are anchored on windows, their edges and the pools of light. The shape (round or softened square) is the only mark of kind, so it never depends on color. Names always sit beside avatars in lists. An avatar is a picture, not a label.</p>`;
  return page(body, boardCss + `
  .two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}
  .list{border-radius:6px;font-size:14px}.lh{display:flex;justify-content:space-between;padding:12px 16px}
  .li{display:grid;grid-template-columns:32px 220px 1fr;gap:12px;align-items:center;padding:10px 16px}.li:last-child{border-bottom:0!important}
  .li b{display:block;font-weight:600}.li span{font-size:12.5px}.li .act{font-size:13px}
  .pile{border-radius:6px;padding:14px 16px;display:flex;align-items:center;font-size:13px;flex-wrap:wrap;gap:0}
  .pile .cm{width:100%;display:flex;align-items:center;gap:8px;margin-top:12px}.pile code{font:12px 'JetBrains Mono'}
  .sizes{display:grid;grid-template-columns:repeat(8,1fr);gap:10px;margin-top:20px;background:#f8f7f4;border-radius:6px;padding:20px}
  .sizes>div{display:flex;flex-direction:column;align-items:center;gap:8px}.sizes small{font-size:11px;color:#8a867e}`);
}

const heroPage = (inner: string, defs = '') => page(defs + inner, heroCss + loHeroCss + 'body{width:1440px}');

const jobs: [string, () => string, number, number][] = [
  ['RL-1-mark', rlMark, 1600, 1900],
  ['RL-2-word-color-type', rlWord, 1600, 1600],
  ['RL-3-in-use', () => inUse('rk'), 1600, 1820],
  ['RL-4a-hero-day', () => heroPage(rkHero('day')), 1440, 900],
  ['RL-4b-hero-night', () => heroPage(rkHero('night')), 1440, 900],
  ['LO-1-mark-word', loMarkBoard, 1600, 1720],
  ['LO-2-room-avatars', loRoomBoard, 1600, 1660],
  ['LO-3-in-use', () => inUse('lo'), 1600, 1820],
  ['LO-4a-hero-day', () => heroPage(loHero('day'), fieldDefs()), 1440, 900],
  ['LO-4b-hero-night', () => heroPage(loHero('night'), fieldDefs()), 1440, 900],
];
for (const [name, fn, w, h] of jobs) {
  if (only && !name.startsWith(only)) continue;
  await render(fn(), path.join(BOARDS, name + '.webp'), w, h, 2);
  console.log('rendered', name);
}
void fs;
