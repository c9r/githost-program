// The illustrator's otter, painted: light on the coat, grain, the sea with its reflection.
// node src/painted.ts [P1|P2|P3] → $TMPDIR/build/P*.html
import { otter2, pair, DS, DS_FAR, SIL, type O2Cols } from './otter2.ts';
import { drawWord } from './word.ts';
import { fontCSS, write } from './lib.ts';

export const W = {
  day: { page: '#f4f1ea', header: '#efece5', canvas: '#ffffff', ink: '#13181a', muted: '#4f5a5c', border: '#dfe0db', sky0: '#f6f2ea', sky1: '#e4ebe7', sea0: '#b8cfcb', sea1: '#7fa3a0', line: '#e9f0ec', sun: '#ffd9c2' },
  night: { page: '#0b1315', header: '#081012', canvas: '#111d21', ink: '#eef1ee', muted: '#9fb0ae', border: '#1e3036', sky0: '#08100f', sky1: '#10242a', sea0: '#123039', sea1: '#071a1f', line: '#2f5d66', sun: '#d9e6e2' },
};
type Theme = typeof W.day;
const STONE = DS.stone;

// light on the coat: a sky-side highlight across the back and head, shade along the belly that sits in the water;
// fur as fine streaks of turbulence, kept inside the silhouette
let uid = 0;
export function coatPaint(night: boolean) {
  const id = 'cp' + uid++;
  const hi = night ? '#bfe3e6' : '#ffffff';
  return {
    defs: `<linearGradient id="${id}r" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${hi}" stop-opacity="${night ? 0.2 : 0.26}"/><stop offset=".42" stop-color="${hi}" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
      <filter id="${id}f" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="1.6 .22" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.4 1.25"/><feComposite in2="SourceGraphic" operator="in"/></filter>`,
    paint: `<path d="${SIL}" fill="url(#${id}r)"/><path d="${SIL}" fill="#fff" filter="url(#${id}f)" opacity="${night ? 0.07 : 0.1}"/>`,
  };
}

// one otter or the pair, set so that local (60, 62), the waterline at its middle, lands on (x, y)
function placed(x: number, y: number, s: number, inner: string) {
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(-60 -62)">${inner}</g>`;
}

export type Painted = { w: number; h: number; night: boolean; waterY: number; x: number; s: number; who: 'one' | 'pair'; far?: { x: number; s: number }[] };
export function painted(o: Painted) {
  const T: Theme = o.night ? W.night : W.day;
  const id = 'pt' + uid++;
  const { w, h, waterY } = o;
  const c1 = coatPaint(o.night), c2 = coatPaint(o.night);
  const figure = o.who === 'one'
    ? otter2(DS, { id: id + 'o', paint: c1.paint })
    : pair(DS, DS_FAR, id + 'p', 34, -14, 0.94, [c1.paint, c2.paint]);
  const fig = placed(o.x, waterY, o.s, figure);
  // the reflection: the figure flipped at the waterline, broken by the swell, faint
  const refl = `<g transform="translate(0 ${2 * waterY}) scale(1 -1)" opacity="${o.night ? 0.22 : 0.2}" filter="url(#${id}w)">${placed(o.x, waterY, o.s, o.who === 'one' ? otter2(DS, { id: id + 'r' }) : pair(DS, DS_FAR, id + 'rp'))}</g>`;
  // distant otters: small, flat, already half in the haze
  const far = (o.far ?? []).map((f, i) => `<g opacity="${o.night ? 0.55 : 0.5}">${placed(f.x, waterY + 2, f.s, otter2({ ...DS, stone: i % 2 ? '#9fb2b8' : '#c9b9a6' }, { id: id + 'd' + i, eye: 'closed' }))}</g>`).join('');
  // streaks on the water
  let s = 7, streaks = '';
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const t = rnd() ** 1.6, y = waterY + 6 + t * (h - waterY - 6), len = 30 + rnd() * 220 * (0.4 + t);
    streaks += `<rect x="${(rnd() * w).toFixed(0)}" y="${y.toFixed(1)}" width="${len.toFixed(0)}" height="${(1 + t * 2.2).toFixed(1)}" rx="1.5" fill="${T.line}" opacity="${(0.18 + rnd() * 0.4).toFixed(2)}"/>`;
  }
  // the light: a low sun by day, a moon by night; at night the stone keeps a little warmth of its own
  const light = o.night
    ? `<circle cx="${w * 0.8}" cy="${waterY * 0.3}" r="34" fill="${T.sun}" opacity=".9"/><circle cx="${w * 0.8}" cy="${waterY * 0.3}" r="180" fill="url(#${id}g)"/>`
    : `<circle cx="${w * 0.78}" cy="${waterY * 0.42}" r="320" fill="url(#${id}g)"/>`;
  const glow = o.night ? `<circle cx="${o.x}" cy="${waterY - 9 * o.s}" r="${16 * o.s}" fill="url(#${id}s)"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${c1.defs}${c2.defs}
    <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sky0}"/><stop offset="1" stop-color="${T.sky1}"/></linearGradient>
    <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sea0}"/><stop offset="1" stop-color="${T.sea1}"/></linearGradient>
    <radialGradient id="${id}g"><stop offset="0" stop-color="${T.sun}" stop-opacity="${o.night ? 0.22 : 0.75}"/><stop offset="1" stop-color="${T.sun}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}s"><stop offset="0" stop-color="${STONE}" stop-opacity=".28"/><stop offset="1" stop-color="${STONE}" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}c"><rect x="0" y="${waterY}" width="${w}" height="${h - waterY}"/></clipPath>
    <filter id="${id}w" x="-.1" y="-.1" width="1.2" height="1.2"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.4"/></filter>
    <filter id="${id}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="9" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="${w}" height="${waterY}" fill="url(#${id}k)"/>${light}
  <rect y="${waterY}" width="${w}" height="${h - waterY}" fill="url(#${id}a)"/>
  ${far}${fig}
  <g clip-path="url(#${id}c)"><rect y="${waterY}" width="${w}" height="${h - waterY}" fill="url(#${id}a)" opacity=".86"/>${refl}${streaks}${glow}</g>
  <rect y="${waterY - 0.5}" width="${w}" height="1.5" fill="${T.line}" opacity=".7"/>
  <rect width="${w}" height="${h}" filter="url(#${id}n)" opacity="${o.night ? 0.07 : 0.09}" style="mix-blend-mode:${o.night ? 'screen' : 'multiply'}"/></svg>`;
}

// ── the lockup: the otter's head and stone above the baseline, the word beside it ──
const WORD = drawWord('Longroom', { size: 100 });
const CROP = { x: 8, y: 14, w: 104, h: 72 }; // the otter's bounds in its own units
export function otterSvg(h: number, c: O2Cols = DS, pose: Parameters<typeof otter2>[1] = {}, extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CROP.x} ${CROP.y} ${CROP.w} ${CROP.h}" height="${h}" width="${((h * CROP.w) / CROP.h).toFixed(1)}" ${extra}>${otter2(c, { id: 'l' + uid++, ...pose })}</svg>`;
}
export function lockup(h: number, night: boolean, c: O2Cols = DS) {
  const ink = night ? W.night.ink : W.day.ink;
  const s = 98 / CROP.h, ow = CROP.w * s, gap = 14;
  const vw = ow + gap + WORD.w + 2, top = -92, vh = 120;
  const coat = night ? { ...c, coat: '#3d6672', far: '#2a4c56' } : c; // a lighter coat holds up on the night page
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 ${top} ${vw.toFixed(1)} ${vh}" height="${h}" width="${((h * vw) / vh).toFixed(1)}"><g transform="translate(${(-CROP.x * s).toFixed(2)} ${(-90 - CROP.y * s).toFixed(2)}) scale(${s.toFixed(4)})">${otter2(coat, { id: 'k' + uid++ })}</g><g transform="translate(${(ow + gap).toFixed(1)} 0)"><path d="${WORD.d}" fill="${ink}"/></g></svg>`;
}
export function tile(px: number, night = true, r = 22) {
  const bg = night ? W.night.page : W.day.page;
  const c = night ? { ...DS, coat: '#3d6672', far: '#2a4c56' } : DS;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}"><rect width="100" height="100" rx="${r}" fill="${bg}"/><g transform="translate(50 50) scale(.88) translate(-58 -52)">${otter2(c, { id: 't' + uid++ })}</g></svg>`;
}

// ── boards ──
const CSS = `${fontCSS}
*{box-sizing:border-box;margin:0}
body{background:#e9e8e3;font-family:'Red Hat Text';color:#13181a;padding:72px 80px 80px;width:3200px}
h1{font:600 60px 'Host Grotesk';letter-spacing:-.025em}
.lede{font-size:24px;line-height:1.5;max-width:2100px;margin:18px 0 40px;color:#3a4244}.lede b{color:#13181a}
.row{display:flex;gap:28px;margin-bottom:28px;align-items:stretch}
.p{background:#fbfaf7;border-radius:6px;padding:28px 30px;display:flex;flex-direction:column;gap:16px}
.k{font:600 15px 'Red Hat Text';letter-spacing:.14em;text-transform:uppercase;color:#5f6a6c}
.c{font-size:18px;line-height:1.5;color:#3a4244;max-width:920px}.c b{color:#13181a}
code{font:14px ui-monospace,Menlo,monospace}`;
const page = (t: string, lede: string, body: string) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><h1>${t}</h1><p class="lede">${lede}</p>${body}</body></html>`;
const panel = (k: string, inner: string, style = '', cap = '') => `<section class="p" style="${style}"><div class="k">${k}</div>${inner}${cap ? `<p class="c">${cap}</p>` : ''}</section>`;
const box = (bg: string, inner: string, h = 0, extra = '') => `<div style="background:${bg};border-radius:4px;display:flex;align-items:center;justify-content:center;${h ? `height:${h}px;` : ''}${extra}">${inner}</div>`;
const D = W.day, N = W.night;

function P1() {
  const sizes = [400, 200, 96, 48].map((h) => otterSvg(h)).join('');
  return page('The otter, drawn',
    `<b>One silhouette, drawn by hand.</b> The otter lies back in the water in a shallow U. Its head is raised, its eyes are on the stone, and the stone rests on its chest under both paws, held like something treasured. The coat is deep sea, a blue-black with green in it. The face is bone and the stone is apricot, the one warm thing. The construction from stones is gone, as brand-lead suggested. What stays from the stones is the stone itself.`,
    `<div class="row">
      ${panel('Day', box(D.page, otterSvg(520), 640), 'flex:1.3')}
      ${panel('Night · asleep, holding paws', box(N.page, `<svg viewBox="4 -6 120 94" height="560">${pair({ ...DS, coat: '#2a4d58', far: '#1a3540' }, { ...DS_FAR, coat: '#3a5f6a', far: '#2a4d58' }, 'n1')}</svg>`, 640), 'flex:1.3', 'At night two of them sleep with their paws joined, so neither drifts. The far one is set back in a lighter, cooler tone.')}
    </div>
    <div class="row">
      ${panel('Sizes · 400, 200, 96, 48', box(D.page, `<div style="display:flex;align-items:flex-end;gap:48px">${sizes}</div>`, 470), 'flex:1.6', 'It holds together from a wall down to an avatar. Below 48px the drawing needs its own small version, which is a later step, as agreed.')}
      ${panel('Colors', `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${[['coat', DS.coat, '#fff'], ['shade', DS.far, '#fff'], ['face', DS.face, '#13181a'], ['stone', DS.stone, '#13181a'], ['paper', D.page, '#13181a'], ['night', N.page, '#eee'], ['sea', D.sea0, '#13181a'], ['night sea', N.sea0, '#eee'], ['eye', DS.dark, '#fff']].map(([n, c, f]) => `<div style="background:${c};color:${f};height:104px;border-radius:4px;padding:10px;display:flex;flex-direction:column;justify-content:flex-end;font:500 14px 'Red Hat Text';box-shadow:inset 0 0 0 1px #0001"><b>${n}</b>${c}</div>`).join('')}</div>`, 'flex:1', 'The first otter was brown and cream, and it leaned toward a children’s book. In deep sea it reads as the night water it lives in, and it sits beside ink and paper like a product, not a toy. The color study is on P1b.')}
    </div>`);
}

const HERO_COPY = (T: Theme) => `<div style="position:absolute;left:80px;top:180px;width:600px;color:${T.ink}">
  <p style="font:600 15px 'Red Hat Text';letter-spacing:.08em;text-transform:uppercase;color:${T.muted};display:flex;align-items:center;gap:12px"><i style="width:22px;height:2px;background:${STONE};display:inline-block"></i>The source of truth for agent programs</p>
  <h1 style="font:600 96px 'Host Grotesk';line-height:.98;letter-spacing:-.045em;margin-top:24px">Nobody drifts.</h1>
  <p style="font-size:19px;line-height:1.55;color:${T.muted};margin-top:28px">The status, plans and decision logs you keep so agents don’t lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what’s reported.</p>
  <div style="display:flex;gap:14px;margin-top:34px;align-items:center"><span style="background:${T.ink};color:${T.page};font:600 15px 'Red Hat Text';padding:13px 20px;border-radius:3px">Create a longroom</span><span style="font:600 15px 'Red Hat Text';padding:13px 6px;border-bottom:1.5px solid ${T.ink}">Read the docs</span></div></div>`;
export function hero(night: boolean, w = 1440, h = 860) {
  const T = night ? N : D;
  const art = night
    ? painted({ w, h, night, waterY: 600, x: 1090, s: 5.4, who: 'pair', far: [{ x: 760, s: 0.9 }, { x: 860, s: 0.7 }] })
    : painted({ w, h, night, waterY: 600, x: 1080, s: 6.4, who: 'one', far: [{ x: 770, s: 0.9 }, { x: 640, s: 0.65 }] });
  return `<div style="width:${w}px;height:${h}px;position:relative;overflow:hidden;font-family:'Red Hat Text'">
    <div style="position:absolute;inset:0">${art}</div>
    <div style="position:relative;display:flex;align-items:center;padding:28px 80px">${lockup(40, night)}<span style="flex:1"></span><span style="display:flex;gap:30px;font:500 15px 'Red Hat Text';color:${T.muted}"><span>Product</span><span>Docs</span><span>Pricing</span><span style="color:${T.ink}">Sign in</span></span></div>
    ${HERO_COPY(T)}</div>`;
}
function P2() {
  return page('The front page, painted',
    `<b>By day the otter is at work with its stone. By night two of them sleep holding paws.</b> The scene is painted in code: a sky and sea in gradients, the sea’s streaks, a reflection broken by the swell, light along the otter’s back, fur as a fine grain inside the silhouette, and a paper grain over everything. Far off, others float, each with its own stone. At night the stone keeps a little warmth of its own on the water.`,
    `<div class="row">${panel('Front page, day · 1440', hero(false))}</div>
     <div class="row">${panel('Front page, night · 1440', hero(true))}</div>`);
}

function appHeader(night: boolean, w = 1440) {
  const T = night ? N : D;
  return `<div style="width:${w}px;height:56px;background:${T.header};border-bottom:1px solid ${T.border};display:flex;align-items:center;gap:22px;padding:0 20px;font:500 14px 'Red Hat Text';color:${T.ink}">${lockup(36, night)}
    <span style="display:flex;gap:4px">${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="padding:6px 10px;${i === 0 ? `font-weight:600;box-shadow:inset 0 -2px 0 ${T.ink}` : `color:${T.muted}`}">${s}</span>`).join('')}</span><span style="flex:1"></span>
    <span style="width:280px;height:32px;border:1px solid ${T.border};border-radius:6px;background:${T.canvas};color:${T.muted};font-size:13px;display:flex;align-items:center;padding:0 12px">Search or jump to…</span>
    <span style="position:relative;width:18px;height:18px;border:1.6px solid ${T.ink};border-radius:6px 6px 3px 3px"><i style="position:absolute;right:-4px;top:-4px;width:7px;height:7px;border-radius:50%;background:${STONE}"></i></span>
    <span style="width:26px;height:26px;border-radius:50%;background:${night ? '#9fb3b8' : '#2f4a52'}"></span></div>`;
}
function readme(night: boolean, w = 980) {
  const T = night ? { bg: '#0d1416', fg: '#e6ebea', mu: '#98a7a6', bd: '#22343a', code: '#14221f' } : { bg: '#ffffff', fg: '#1a1f20', mu: '#596466', bd: '#dfe2de', code: '#f2f4f1' };
  const P = night ? N : D;
  const art = painted({ w: w - 100, h: 240, night, waterY: 168, x: w - 290, s: 2.1, who: 'pair', far: [{ x: w - 470, s: 0.42 }] });
  return `<div style="width:${w}px;background:${T.bg};border:1px solid ${T.bd};border-radius:6px;color:${T.fg}">
    <div style="padding:12px 20px;border-bottom:1px solid ${T.bd};font:600 13px 'Red Hat Text';color:${T.mu}">README.md</div>
    <div style="padding:32px 50px 36px"><div style="border-radius:6px;overflow:hidden;position:relative;height:240px">${art}
      <div style="position:absolute;left:40px;top:44px">${lockup(60, night)}<p style="margin-top:14px;font:500 17px 'Red Hat Text';color:${P.muted}">The source of truth for agent programs.</p></div></div>
      <p style="font-size:16px;line-height:1.6;margin-top:26px">Longroom is where a program of agents keeps its record: plans, status, decisions and notes, in plain git. Every change is credited to whoever made it, by the credential they used.</p>
      <pre style="margin-top:18px;background:${T.code};border-radius:6px;padding:14px 16px;font:14px ui-monospace,Menlo,monospace">git clone https://&lt;host&gt;/atlas/program</pre></div></div>`;
}
function P3() {
  const wall = (bg: string, fg: string, label: string) => `<div style="flex:1;background:${bg};border-radius:6px;padding:28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;gap:22px;align-items:center">${tile(160)}${tile(96)}${tile(64)}${tile(48)}</div><span style="font:500 14px 'Red Hat Text';color:${fg}">${label}</span></div>`;
  return page('Longroom in use',
    `<b>The product stays paper and ink; the otter signs it.</b> In the header it sits beside the word, about the height of a capital and a half. The README header uses the sleeping pair. The stone’s apricot marks the one thing that needs you, as the unread dot.`,
    `<div class="row">${panel('Lockup · day and night', `${box(D.page, lockup(150, false), 260)}${box(N.page, lockup(150, true), 260)}`, 'flex:1', 'On the night page the coat lifts a step, to <code>#3d6672</code>, so the otter doesn’t sink into the dark.')}
       ${panel('The product header, 1× · day and night', `${appHeader(false)}${appHeader(true)}`, 'flex:1.6')}</div>
     <div class="row">${panel('README header, day', readme(false))}${panel('README header, night', readme(true))}
       ${panel('App icon · 160 to 48 (16 and 32 later)', `<div style="display:flex;flex-direction:column;gap:16px">${wall('#e4e2dc', '#5f6a6c', 'Light wallpaper')}${wall('#24282b', '#9aa3a5', 'Dark')}</div>`, 'flex:1')}</div>`);
}

const only = process.argv[2];
for (const [k, f] of Object.entries({ P1, P2, P3 })) if (!only || only === k) console.log(write(`${k}.html`, f()));
