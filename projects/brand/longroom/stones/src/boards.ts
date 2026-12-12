// The crafted boards. node src/boards.ts → $TMPDIR/build/<board>.html, one per board.
import * as K from './kit.ts';
import { LIGHT, STONES, WORDSTONES } from './ids.ts';
import { tabs, appHeader, hero, readme } from './apps.ts';
import { lightMark } from './light.ts';
import { fontCSS, write } from './lib.ts';
import { drawWord } from './word.ts';

// contrast (WCAG 2.2)
const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const cr = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(1); };

const CSS = `${fontCSS}
*{box-sizing:border-box;margin:0}
body{background:#ecebe7;font-family:'Red Hat Text';color:#161513;padding:72px 80px 80px;width:3200px}
h1{font:600 60px 'Host Grotesk';letter-spacing:-.025em}
.lede{font-size:24px;line-height:1.5;max-width:2100px;margin:18px 0 40px;color:#3d3a35}
.lede b{color:#161513}
.row{display:flex;gap:28px;margin-bottom:28px;align-items:stretch}
.p{background:#fbfaf8;border-radius:6px;padding:28px 30px;display:flex;flex-direction:column;gap:16px}
.k{font:600 15px 'Red Hat Text';letter-spacing:.14em;text-transform:uppercase;color:#6e685f}
.c{font-size:18px;line-height:1.5;color:#3d3a35;max-width:900px}
.c b{color:#161513}
.sw{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
.sw div{border-radius:4px;height:110px;padding:12px;display:flex;flex-direction:column;justify-content:flex-end;font:500 14px 'Red Hat Text'}
table{border-collapse:collapse;font-size:16px}td,th{padding:9px 14px;border-bottom:1px solid #e2ded7;text-align:left;vertical-align:middle}th{font:600 13px 'Red Hat Text';letter-spacing:.1em;text-transform:uppercase;color:#6e685f}
code{font:14px ui-monospace,Menlo,monospace}
.chip{display:inline-block;width:18px;height:18px;border-radius:3px;vertical-align:middle;margin-right:8px;border:1px solid #0002}
.zoom{transform-origin:0 0}
`;
const page = (title: string, lede: string, body: string) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><h1>${title}</h1><p class="lede">${lede}</p>${body}</body></html>`;
const panel = (k: string, inner: string, style = '', cap = '') => `<section class="p" style="${style}"><div class="k">${k}</div>${inner}${cap ? `<p class="c">${cap}</p>` : ''}</section>`;
const box = (bg: string, inner: string, h = 0, extra = '') => `<div style="background:${bg};${parseInt(bg.slice(1, 3), 16) > 200 ? 'box-shadow:inset 0 0 0 1px #e4e3de;' : ''}border-radius:4px;display:flex;align-items:center;justify-content:center;${h ? `height:${h}px;` : ''}${extra}">${inner}</div>`;
const scaled = (html: string, w: number, h: number, z: number) => `<div style="width:${w * z}px;height:${h * z}px;overflow:hidden;border-radius:4px"><div class="zoom" style="transform:scale(${z});width:${w}px">${html}</div></div>`;
const svgAt = (px: number, body: string, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${px}" height="${px}">${body}</svg>`;
const magnify = (svg16: string, px = 288) => svg16.replace('width="16" height="16"', `width="${px}" height="${px}" style="image-rendering:pixelated"`);

const D = K.LB.day, N = K.LB.night;

// ═════════ L1: the mark ═════════
function L1() {
  // construction drawing, in mark units
  const L = K.LB_BIG;
  const cons = `<svg viewBox="-6 -2 112 104" width="560" height="520">
    <path d="${L.hull}" fill="none" stroke="#2a7fff" stroke-width=".35" stroke-dasharray="1.4 1"/>
    <path d="${L.a}" fill="none" stroke="#2a7fff" stroke-width="16" stroke-opacity=".10" stroke-linejoin="round"/>
    <path d="${L.b}" fill="none" stroke="#2a7fff" stroke-width="16" stroke-opacity=".10" stroke-linejoin="round"/>
    ${K.lbMark(false, false, { stone: '#161513', light: D.light })}
    <path d="${L.a}" fill="none" stroke="#2a7fff" stroke-width=".35"/><path d="${L.b}" fill="none" stroke="#2a7fff" stroke-width=".35"/>
    <text x="-4" y="99" font-family="Red Hat Text" font-size="3.2" fill="#2a7fff">reach 8 · gap 6 · clipped to the pair’s outline (dashed)</text></svg>`;
  const ladder = (night: boolean) => {
    const bg = night ? N.page : D.page;
    const sizes = [160, 96, 64, 48, 32, 24, 20];
    return `<div style="background:${bg};border-radius:4px;padding:26px 30px;display:flex;align-items:flex-end;gap:34px">${sizes.map((s) => `<div style="display:flex;flex-direction:column;align-items:center;gap:10px">${svgAt(s, K.lbMark(night, s <= 32))}<span style="font:500 13px 'Red Hat Text';color:${night ? '#8e877e' : '#7a7369'}">${s}${s <= 32 ? ' · small' : ''}</span></div>`).join('')}
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px">${K.favLB(16)}<span style="font:500 13px 'Red Hat Text';color:${night ? '#8e877e' : '#7a7369'}">16 · pixels</span></div></div>`;
  };
  const wall = (bg: string, label: string, fg: string) => `<div style="flex:1;background:${bg};border-radius:6px;padding:30px 30px 18px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;gap:22px;align-items:center">${K.iconLB(120, 26)}${K.iconLB(60, 26)}${K.iconLB(32, 26)}</div><span style="font:500 14px 'Red Hat Text';color:${fg}">${label}</span></div>`;
  return page('Light between: the mark',
    `<b>Two stones, and light between them.</b> The stones keep the shapes the owner chose: the one that stands and the one that leans. Both are now ink. The clay has moved out of the stone and into the gap, where it becomes light. The gap was always the brand’s measure. Here it is the figure: each agent’s window, and the room seen through it. The idea for the brand book: <b>nobody is the light; it’s what’s between us.</b> Light only ever appears between two forms, never on its own.`,
    `<div class="row">
      ${panel('Day · ink stones, the light in Apricot', box(D.page, svgAt(440, K.lbMark(false)), 520), 'flex:1.15')}
      ${panel('Night, in the product · bone stones, the light lifted', box(N.page, svgAt(440, K.lbMark(true)), 520), 'flex:1.15')}
      ${panel('Night, the hero pose · the room is dark and the gap is lit', box(N.page, svgAt(440, K.lbMark(true, false, { stone: N.dim!, light: N.pale })), 520), 'flex:1.15')}
      ${panel('Construction', box('#fff', cons, 520), 'flex:1.05', 'The light is where the two stones, each grown by the same reach, overlap. It is clipped to the pair’s outline, so it never pokes past them like a flame. It is widest where the stones are closest and fades to points as they part.')}
    </div>
    <div class="row">
      ${panel('Size ladder, day and night · the small drawing takes over at 32px', ladder(false) + ladder(true), 'flex:1.6', 'At 32px and below the gap opens from 6 to 10 and the light’s reach from 8 to 14, so the light runs the length of the gap and stays 2px wide at 20px. At 16px, every pixel is placed by hand.')}
      ${panel('16px, by hand', `<div style="display:flex;gap:30px;align-items:center">${magnify(K.favLB(16), 256)}<div style="display:flex;flex-direction:column;gap:14px">${K.favLB(16)}${K.favLB(32)}</div></div>`, 'flex:.75', 'The icon is the mark at night: an ink tile, two bone stones five pixels wide, and a one-pixel column of Apricot glow where they are closest. It is the stones’ own favicon, with the clay turned from a stone into the light between them. I tried an Apricot tile: there the gap just opens onto orange, and the idea is lost. A dark tile also follows lr-world’s rule that light at 16px is a solid on dark.')}
    </div>
    <div class="row">
      ${panel('In a tab strip, true 16px', `${tabs(LIGHT, false)}${tabs(LIGHT, true)}`, 'flex:.9')}
      ${panel('App icon on light, dark and near-black wallpaper', `<div style="display:flex;gap:16px">${wall('#e4e1db', 'Light', '#6b655d')}${wall('#2b2d33', 'Dark', '#a39d95')}${wall('#050505', 'Near-black', '#8a847b')}</div>`, 'flex:1.6')}
    </div>`);
}

// ═════════ L2: color and type ═════════
function L2() {
  const sw = (c: string, name: string, hex: string, fg: string) => `<div style="background:${c};color:${fg};${c === D.page || c === D.canvas ? 'border:1px solid #e0dcd5' : ''}"><b style="font-weight:600">${name}</b><span>${hex}</span></div>`;
  const roles: [string, string, string, string][] = [
    ['ground', D.page, N.page, 'Pages: the front page, docs, the product’s page plane. Near-neutral, with no beige (lr-world).'],
    ['ink', D.ink, N.ink, 'Text, the stones, primary buttons'],
    ['light', D.light, N.light, 'The light between the stones; the eyebrow rule; the unread dot. Apricot’s mark tone by day, its glow by night. A graphic, never text.'],
    ['light.text', D.text, N.text, 'If the light ever has to be words (a link on a brand page)'],
    ['tile', K.LB.tile, K.LB.tile, 'The app icon and favicon: the mark at night, on ink, with a 13% white hairline so it holds on dark wallpaper'],
    ['stone.dim', D.tone, N.dim!, 'Stones in the background (the night hero pose)'],
  ];
  const W = drawWord('Longroom', { size: 100 });
  const big = (fill: string) => `<svg viewBox="-2 -82 ${W.w + 4} 108" width="1500" height="${(1500 * 108) / (W.w + 4)}"><path d="${W.d}" fill="${fill}"/></svg>`;
  return page('Light between: color and type',
    `<b>Warmth comes from light, not from material.</b> This route lives in lr-world’s light palette (<code>longroom/world/</code>), so the presentation reads as one system with different marks. It uses the near-neutral grounds and <b>Apricot</b>, the light lr-world drew as “today’s clay, turned from earth into light”. That is this route’s story exactly. The clay leaves the stone and becomes the light between the stones: the one warm thing in a calm, precise world. The product’s layout, type and components don’t change.`,
    `<div class="row">
      ${panel('The color moves from the stone to the light', `<div style="display:flex;gap:20px;align-items:center">${box(K.ST.day.page, svgAt(300, K.stMark(false)), 340, 'width:380px')}<svg width="80" height="20" viewBox="0 0 80 20"><path d="M2 10h72m-8-6 8 6-8 6" fill="none" stroke="#7a7369" stroke-width="1.6"/></svg>${box(D.page, svgAt(300, K.lbMark(false)), 340, 'width:380px')}</div>`, 'flex:1', 'Left: the stones today, clay <code>#c2492f</code> on parchment <code>#f4f1ea</code>. Right: Longroom, with Apricot <code>#e35a2a</code> on ground <code>#fafaf7</code>. Same forms, same gap rule; one color moved, and became light.')}
      ${panel('Palette · day over night', `<div class="sw">${sw(D.page, 'ground', D.page, D.ink)}${sw(D.header, 'surface', D.header, D.ink)}${sw(D.ink, 'ink', D.ink, D.page)}${sw(D.light, 'light', D.light, '#fff')}${sw(D.wash, 'wash', D.wash, D.ink)}${sw(D.text, 'light.text', D.text, '#fff')}</div><div class="sw">${sw(N.page, 'ground', N.page, N.ink)}${sw(N.canvas, 'surface', N.canvas, N.ink)}${sw(N.ink, 'ink', N.ink, N.page)}${sw(N.light, 'light', N.light, N.page)}${sw(N.dim!, 'stone.dim', N.dim!, N.ink)}${sw(N.wash, 'wash', N.wash, N.ink)}</div>`, 'flex:1.25', '<b>How the light behaves here.</b> It only ever sits between two forms: the stones, an eyebrow rule against its line, the unread dot against the bell. It has a hard edge, with no glow or gradient. One light per surface. By day it uses Apricot’s mark tone, and by night its glow. Washes are for state, as in lr-world’s rules.')}
    </div>
    <div class="row">
      ${panel('Roles and contrast (WCAG 2.2)', `<table><tr><th>Role</th><th>Day</th><th>Night</th><th>Contrast on page, day / night</th><th>Use</th></tr>${roles.map(([r, d, n, u]) => `<tr><td><code>${r}</code></td><td><span class="chip" style="background:${d}"></span><code>${d}</code></td><td><span class="chip" style="background:${n}"></span><code>${n}</code></td><td>${r === 'ground' || r === 'tile' ? '—' : `${cr(d, D.page)} / ${cr(n, N.page)}`}</td><td>${u}</td></tr>`).join('')}</table>`, 'flex:1.3',
        `The light is a graphic: ${cr(D.light, D.page)}:1 on the day ground and ${cr(N.light, N.page)}:1 on night, both above 3:1 for graphics. Glow between bone stones on the ink tile: ${cr(N.light, K.LB.tile)}:1. Light as text, by day: ${cr(D.text, D.page)}:1. Text stays ink: ${cr(D.ink, D.page)}:1 and ${cr(N.ink, N.page)}:1. The product’s link indigo and state colors are untouched.`)}
      ${panel('Type', `<div style="font:600 92px 'Host Grotesk';letter-spacing:-.035em;line-height:1">Every agent has a window.</div><div style="font:600 40px 'Host Grotesk';letter-spacing:-.02em">Longroom is the room.</div><p style="font-size:21px;line-height:1.55;max-width:880px;color:#3d3a35">Host Grotesk 600 for display and for the wordmark, which is drawn from it rather than set. Red Hat Text for everything you read in the product. These are the faces the product already uses, and both are open (OFL). Host Grotesk carries the stones’ softened terminals, so the word and the mark share one curvature. lr-world’s Instrument Sans would also fit. If brand-lead wants one display face across routes, the wordmark can be redrawn from it with the same softening.</p>`, 'flex:1')}
    </div>
    <div class="row">
      ${panel('The wordmark: Host Grotesk 600, drawn', `${box(D.page, big(D.ink), 300)}${box(N.page, big(N.ink), 300)}`, 'flex:1.3', 'Tracked −1.2%, with the stones’ softened terminals (each cut end bulges by 5.5% of its length), so the letters share the stones’ curvature without looking rounded. The word is written <b>Longroom</b>, one capital: it reads as one place and lowercases cleanly to <code>longroom</code> on disk.')}
      ${panel('Lockups', `${box(D.page, K.lbLockup(false).svg(110), 220)}${box(N.page, K.lbLockup(true).svg(110), 220)}<div style="display:flex;gap:14px">${box(D.header, K.lbLockup(false, true).svg(33), 70, 'flex:1')}${box(N.header, K.lbLockup(true, true).svg(33), 70, 'flex:1')}</div>`, 'flex:1', 'The stones stand on the baseline with the o’s overshoot, the crown at the ascender, ¾ of the standing stone’s width from the word. The header lockup (bottom) uses the small drawing.')}
    </div>`);
}

// ═════════ L3: in use ═════════
function L3() {
  const z = 1.03;
  return page('Light between: in use',
    `<b>At true size, in the places people meet it.</b> The app header and the tabs are shown at 1×. The front page is shown at 1440 and scaled. The front page uses the new lines: the eyebrow is “The source of truth for agent programs”, and the headline is “Every agent has a window. Longroom is the room.” By day the hero mark is ink with the light in vermilion. By night the room goes dark and only the gap is lit.`,
    `<div class="row">${panel('The product header and the tabs, 1× · day and night', `${appHeader(LIGHT, false, 1440)}${appHeader(LIGHT, true, 1440)}<div style="display:flex;gap:28px">${tabs(LIGHT, false)}${tabs(LIGHT, true)}</div>`, 'flex:1', 'Nothing in the layout changes. The lockup sits 33px high and uses the small drawing. The light appears in the mark and in the unread dot, and nowhere else.')}
      ${panel('Small things', `<div style="display:flex;gap:22px;align-items:center">${K.iconLB(120, 26)}${K.iconLB(64, 26)}${K.favLB(32)}${K.favLB(16)}</div>`, 'flex:.5', 'App icon, and the 32px and 16px favicons: the mark at night, the same in light and dark browsers.')}</div>
    <div class="row">
      ${panel('longroom.ai, day (1440, scaled)', scaled(hero(LIGHT, false), 1440, 860, z), '')}
      ${panel('longroom.ai, night', scaled(hero(LIGHT, true), 1440, 860, z), '')}
    </div>
    <div class="row">
      ${panel('README header, day', scaled(readme(LIGHT, false), 980, 520, 0.92), '')}
      ${panel('README header, night', scaled(readme(LIGHT, true), 980, 520, 0.92), '')}
      ${panel('What carries it', `<p class="c" style="font-size:19px"><b>One hot thing.</b> The light is the only saturated color, and it only ever sits between two forms: the stones, an eyebrow rule set against the line it introduces, the unread dot against the bell.</p><p class="c" style="font-size:19px"><b>Calm grounds.</b> Near-neutral by day and by night (lr-world’s). There are no fields of light here: in this route, light is always a seam between two forms. Planes of light, such as a floor under the hero, are lr-world’s idea, and this route doesn’t need them.</p><p class="c" style="font-size:19px"><b>Night is the signature.</b> Dark stones with a lit gap is the image people will remember. Use it for the night hero, the social card and launch moments.</p><p class="c" style="font-size:19px"><b>Motion (later):</b> the light comes up in the gap as the stones settle, 600 ms, no bounce. Reduced motion gets the still mark.</p>`, 'flex:1')}
    </div>`);
}

// ═════════ B1: the stones, as they are ═════════
function B1() {
  const z = 0.5;
  return page('The baseline: the stones, as they are, named Longroom',
    `<b>The honest continuity option:</b> today’s mark, today’s clay, with only the word redrawn. It costs nothing to adopt, and it’s already in the product. Shown here so the bolder routes can be weighed against it.`,
    `<div class="row">
      ${panel('Lockup, day and night', `${box(K.ST.day.page, K.stLockup(false).svg(110), 220)}${box(K.ST.night.page, K.stLockup(true).svg(110), 220)}`, 'flex:1')}
      ${panel('Header 1× and tabs', `${appHeader(STONES, false, 1100)}${appHeader(STONES, true, 1100)}${tabs(STONES, false)}${tabs(STONES, true)}`, 'flex:1.2')}
    </div>
    <div class="row">
      ${panel('longroom.ai, day', scaled(hero(STONES, false), 1440, 860, z))}
      ${panel('longroom.ai, night', scaled(hero(STONES, true), 1440, 860, z))}
      ${panel('Where continuity helps, and where it holds Longroom back', `<p class="c" style="font-size:19px"><b>Helps.</b> The owner chose these stones and loves them. They’re already in the product: the header, the avatars (round stones for people, slabs for agents), the stone field and the motion. “Two unlike, side by side, with room between” still describes a longroom.</p><p class="c" style="font-size:19px"><b>Holds back.</b> Nothing in the mark says Longroom. It was drawn for githost and reads as a carry-over. The i’s stone tittle, the wordmark’s one detail, has nowhere to go: Longroom has no i. The clay is warm and earthy, which sits closer to “bank” than to “now”. The new headline, “Every agent has a window”, has nothing in the mark to point at.</p>`, 'flex:.9')}
    </div>`);
}

// ═════════ W1: the stones in the word ═════════
function W1() {
  const Wd = K.WORD_OO([K.ST.day.a, K.ST.day.b]), Wn = K.WORD_OO([K.ST.night.a, K.ST.night.b]);
  const plainD = K.wordOnly(K.ST.day.ink), plainN = K.wordOnly(K.ST.night.ink);
  const oD = K.wordOnly(K.ST.day.ink, Wd), oN = K.wordOnly(K.ST.night.ink, Wn);
  const ladder = (w: { svg: (h: number) => string }, bg: string) => `<div style="background:${bg};border-radius:4px;padding:22px 28px;display:flex;gap:40px;align-items:flex-end">${[96, 48, 28, 20, 16, 14].map((h) => w.svg(h * 1.33)).join('')}</div>`;
  const hdr = (night: boolean) => `<div style="background:${night ? K.ST.night.header : K.ST.day.header};height:56px;display:flex;align-items:center;gap:60px;padding:0 20px">${(night ? oN : oD).svg(26)}<span style="font:500 13px 'Red Hat Text';color:${night ? '#8e877e' : '#7a7369'}">14px x-height · the header</span>${(night ? oN : oD).svg(19)}<span style="font:500 13px 'Red Hat Text';color:${night ? '#8e877e' : '#7a7369'}">at 14px type size</span></div>`;
  return page('The stones in the word: one careful attempt',
    `<b>The double o of “room” is the two stones, drawn as letters first.</b> Each o keeps a counter and the stroke weights of Host Grotesk 600. The first is the standing stone, a little narrow, with its weight low. The second is the leaning stone, rounder, tilted −24°, in clay. Brand-lead’s test: it must read “Longroom” at a glance at 14px.`,
    `<div class="row">${panel('Large, day and night', `${box(K.ST.day.page, oD.svg(190), 280)}${box(K.ST.night.page, oN.svg(190), 280)}`, 'flex:1')}
      ${panel('Reading ladder · the stones o’s above, Host Grotesk as set below', `${ladder(oD, K.ST.day.page)}${ladder(plainD, K.ST.day.page)}${ladder(oN, K.ST.night.page)}`, 'flex:1.25')}</div>
    <div class="row">${panel('In the header, 1×', `${hdr(false)}${hdr(true)}`, 'flex:1')}
      ${panel('Verdict', `<p class="c" style="font-size:20px"><b>It passes the test, and it doesn’t earn a place.</b> At 14px it reads “Longroom” at a glance, because the o’s are true o’s. What survives at that size is a clay o, not stones: the lean and the stone shapes go below about 28px. So in the header it becomes a word with one colored letter, a device many brands already use. Large, it’s charming but busy, and it competes with the mark instead of carrying it.</p><p class="c" style="font-size:20px"><b>My recommendation: drop it as a route.</b> Keep one idea from it: the o’s have room for the stones, which could be a typographic moment in the brand book, not the wordmark.</p>`, 'flex:1')}</div>`);
}

const only = process.argv[2];
const all: Record<string, () => string> = { L1, L2, L3, B1, W1 };
for (const [k, f] of Object.entries(all)) if (!only || only === k) console.log(write(`${k}.html`, f()));
