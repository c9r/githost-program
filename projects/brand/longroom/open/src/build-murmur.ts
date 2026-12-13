// Route 2, Murmuration: the flock at dusk. Writes svg/murmur-*.svg and
// src/boards/murmur-*.html.   node build-murmur.ts   (from this folder)
import fs from 'node:fs';
import { murmur, SPINES, type MurmurOpts } from './murmur.ts';
import { header, repoBar, tabs, readme, page, COPY, type Route } from './kit.ts';

export const C = {
  ink: '#1A1726', paper: '#F7F3EE', ember: '#F0572E',
  skyTop: '#B9C4E4', skyMid: '#E9CFC6', skyLow: '#F8E4D2',          // dusk, by day
  nightTop: '#090C1F', nightMid: '#1C1E40', nightLow: '#5A3A52',     // late dusk
  pale: '#ECEAF4',
};
export const SKY = `linear-gradient(180deg,${C.skyTop} 0%,${C.skyMid} 62%,${C.skyLow} 100%)`;
export const NIGHT = `linear-gradient(180deg,${C.nightTop} 0%,${C.nightMid} 66%,${C.nightLow} 100%)`;

// the flock: one seed, one ribbon. Only the turn of the ribbon (twist0) moves.
const BASE = { seed: 11, spine: SPINES.twist, twist: 1, band: 0.26, taper: 1 } as const;
const flock = (o: Partial<MurmurOpts> & { w: number; h: number; ink: string; n: number; size: number; accent?: string; pad?: number }) =>
  murmur({ ...BASE, twist0: 1.0, ...o } as MurmurOpts & { accent?: string; pad?: number });

export const mark = {
  hero: (ink: string, accent?: string, n = 9000, twist0 = 1.0) => flock({ w: 600, h: 300, n, size: 1.25, ink, accent, twist0, pad: 0.04 }),
  mark: (ink: string, accent?: string) => flock({ w: 300, h: 160, n: 3200, size: 1.6, ink, accent, pad: 0.05 }),
  // the solid ribbon: dots merged, then blurred and thresholded so the edge is smooth
  small: (ink: string) => smooth(flock({ w: 100, h: 60, n: 1600, size: 7, ink, depthFade: 0, pad: 0.06 })),
  tile: (mode: 'day' | 'night') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="sk${mode}" x2="0" y2="1"><stop offset="0" stop-color="${mode === 'day' ? C.skyTop : C.nightTop}"/><stop offset="1" stop-color="${mode === 'day' ? C.skyLow : C.nightLow}"/></linearGradient></defs><rect width="100" height="100" rx="22" fill="url(#sk${mode})"/><svg x="6" y="22" width="88" height="56">${smooth(flock({ w: 100, h: 60, n: 1600, size: 8, ink: mode === 'day' ? C.ink : C.pale, depthFade: 0, pad: 0.06 })).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></svg>`,
};

let smoothN = 0;
function smooth(svg: string) {
  const id = 'sm' + smoothN++;
  return svg.replace(/<g fill=/, `<defs><filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/><feComponentTransfer><feFuncA type="table" tableValues="0 0 0 1 1"/></feComponentTransfer></filter></defs><g filter="url(#${id})" fill=`);
}

const WORD = "font-family:'Instrument Serif';font-weight:400;letter-spacing:-.01em;line-height:1";

export const route: Route = {
  key: 'murmur', name: 'Murmuration',
  mark: (mode, px) => `<span style="width:${px * 1.6}px;height:${px}px;display:block">${mark.small(mode === 'day' ? C.ink : C.pale)}</span>`,
  favicon: (mode) => mark.tile(mode),
  word: WORD, wordText: 'Longroom',
  display: "'Instrument Serif'", body: "'Geist'",
  day: { bg: '#FBF9F6', chrome: '#FFFFFF', fg: C.ink, muted: '#6E6A78', border: '#E7E2DB', current: C.ember, accent: C.ink, accentFg: '#FFFFFF', field: '#FBF9F6' },
  night: { bg: '#0D0F22', chrome: '#10122A', fg: '#ECEAF4', muted: '#9A98AE', border: '#262946', current: '#FF7A55', accent: C.pale, accentFg: C.ink, field: '#151833' },
};

const lockup = (mode: 'day' | 'night', h: number) =>
  `<div style="display:flex;align-items:center;gap:${h * 0.3}px"><span style="width:${h * 1.9}px;height:${h * 1.1}px;display:block">${mark.small(mode === 'day' ? C.ink : C.pale)}</span><span style="${WORD};font-size:${h * 1.25}px;color:${mode === 'day' ? C.ink : C.pale}">Longroom</span></div>`;

const sw = (name: string, bg: string, fg: string, note: string, span = 1) =>
  `<div style="grid-column:span ${span};background:${bg};color:${fg};border-radius:12px;padding:16px 18px;height:150px;display:flex;flex-direction:column;justify-content:space-between"><b style="font:600 17px 'Geist'">${name}</b><span style="font:12px/1.4 'Geist Mono'">${note}</span></div>`;

// ── board 1: the identity ───────────────────────────────────────────────
const frames = [0.3, 0.65, 1.0, 1.35, 1.7].map((t) =>
  `<div style="flex:1"><div style="height:150px;border-radius:10px;background:${SKY};display:grid;place-items:center;padding:10px">${flock({ w: 300, h: 160, n: 2600, size: 1.6, ink: C.ink, twist0: t, pad: 0.06 })}</div></div>`).join('');

const sizes = (mode: 'day' | 'night') => {
  const d = mode === 'day', ink = d ? C.ink : C.pale, fg = d ? '#8A8892' : '#77758A';
  const big = [240, 160, 96].map((s) => `<div style="text-align:center"><span style="display:block;width:${s}px;height:${s * 0.53}px;margin:0 auto">${mark.mark(ink)}</span><small style="color:${fg};font:11px 'Geist Mono'">${s}</small></div>`).join('');
  const sm = [64, 40, 28].map((s) => `<div style="text-align:center"><span style="display:block;width:${s}px;height:${s * 0.6}px;margin:0 auto">${mark.small(ink)}</span><small style="color:${fg};font:11px 'Geist Mono'">${s}</small></div>`).join('');
  const ic = [64, 32, 16].map((s) => `<div style="text-align:center"><span style="display:block;width:${s}px;height:${s}px;margin:0 auto">${mark.tile(mode)}</span><small style="color:${fg};font:11px 'Geist Mono'">${s}</small></div>`).join('');
  return `<div class="panel" style="background:${d ? C.paper : '#0D0F22'};padding:28px 32px;display:flex;align-items:flex-end;gap:30px">${big}<span style="width:1px;align-self:stretch;background:${fg};opacity:.3"></span>${sm}<span style="width:1px;align-self:stretch;background:${fg};opacity:.3"></span>${ic}</div>`;
};

const b1 = page('', `<div class="board">
  <p class="kicker">Longroom · lr-open · route 2 of 2</p>
  <h1 class="t">Murmuration: many, and one shape</h1>
  <p class="lede"><b>A murmuration at dusk: thousands of starlings turning as one ribbon in the sky.</b> No bird leads it. Each one watches its nearest neighbors, and the shape belongs to all of them. That is a program at its best, and it is the record's job: everyone working from the same moment, so the whole can move. It reads twice. At a glance it's a flock of birds, and on a second look it's a point cloud, the shape a model's embedding space makes. That's what makes it of now and not a bank. <b>A few birds are ember: the people, in the same flock as the agents, neither one leading.</b> It lives in the open sky at dusk, not in the dark.</p>
  <div class="panel" style="background:${SKY};height:640px;display:grid;place-items:center"><span style="width:1240px;height:620px;display:block">${mark.hero(C.ink, C.ember)}</span>
    <span class="lab" style="position:absolute;left:24px;top:22px;color:#6E6A78">The flock · 9,000 birds · hero and print</span></div>
  <p class="cap" style="max-width:1300px">The flock is drawn, not photographed. A ribbon turns once in space, birds are scattered along it, and it is seen in perspective. Where the ribbon turns edge-on, the birds crowd into a dark seam, and the far side is smaller and paler. Every bird is a dot in an SVG. One seed fixes the shape, so the mark is always the same flock.</p>

  <p class="lab" style="margin-top:36px">It moves: five frames of the same flock as the ribbon turns</p>
  <div style="display:flex;gap:14px">${frames}</div>
  <p class="cap" style="max-width:1300px">Only one number changes from frame to frame: the angle at which the ribbon turns. On the front page the flock turns slowly, from one frame to the next. Anywhere it's fixed, the mark is the middle frame. Turning means the program is alive, and nothing but the flock ever moves.</p>

  <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:40px">
    <div class="panel" style="background:${C.paper};box-shadow:inset 0 0 0 1px #E2DDD5;padding:60px 56px;display:grid;place-items:center">${lockup('day', 90)}</div>
    <div class="panel" style="background:${NIGHT};padding:60px 56px;display:grid;place-items:center">${lockup('night', 90)}</div>
  </div>
  <p class="cap" style="max-width:1300px">The wordmark is <b>Longroom</b> in Instrument Serif: a quiet, sharp, contemporary serif, the voice of a field guide or a lab notebook. It's the calm beside the flock's motion. The mark beside it is the small drawing of the flock, set as a solid ribbon with its seam, because a dot cloud turns to grey at header size.</p>

  <div class="grid" style="grid-template-columns:repeat(6,1fr);margin-top:40px">
    ${sw('Dusk', SKY, C.ink, `${C.skyTop} → ${C.skyMid} → ${C.skyLow}<br>the sky by day: heroes, covers`, 2)}
    ${sw('Late dusk', NIGHT, C.pale, `${C.nightTop} → ${C.nightLow}<br>the sky at night`, 2)}
    ${sw('Starling', C.ink, C.pale, `${C.ink}<br>the flock, text`)}
    ${sw('Ember', C.ember, '#FFFFFF', `${C.ember}<br>people in the flock,<br>where you are`)}
  </div>
  <p class="cap" style="max-width:1300px">The sky is the brand's color, a gradient with a reason: it's the hour murmurations happen. In the interface the sky stays out of the way, on the grounds of Paper and night, and Ember is the one accent. It marks the current section and the unread dot, just as it marks the people in the flock.</p>

  <div class="grid" style="grid-template-columns:1fr 1.25fr;margin-top:40px;align-items:start">
    <div class="panel" style="background:#fff;padding:32px 36px">
      <p class="lab">Type</p>
      <div style="${WORD};font-size:64px;line-height:1.02;color:${C.ink}">Every agent has a window. <i>Longroom is the room.</i></div>
      <p style="font:400 16.5px/1.55 'Geist';color:#3A3942;margin:18px 0 0">Geist for the interface and for reading: exact, neutral and quick. Geist Mono for code: <span style="font-family:'Geist Mono';font-size:14.5px">git push origin HEAD:refs/for/main</span></p>
      <p class="cap">Instrument Serif and Geist are both under the SIL Open Font License.</p>
    </div>
    <div>${sizes('day')}<div style="height:16px"></div>${sizes('night')}
      <p class="cap">Sizes. The dot flock serves from about 96px up. Below that, a solid drawing of the same ribbon keeps its seam. For the favicon and the app icon, the ribbon sits on a tile of sky.</p></div>
  </div>
</div>`);

// ── board 2: the front page, at real size ─────────────────────────────
const hero = (mode: 'day' | 'night') => {
  const d = mode === 'day', t = route[mode];
  return `<div class="panel" style="width:1440px;height:860px;background:${d ? SKY : NIGHT};color:${t.fg};font-family:'Geist'">
    <span style="position:absolute;left:440px;top:84px;width:960px;height:300px;display:block">${flock({ w: 960, h: 300, n: 11000, size: 1.3, ink: d ? C.ink : C.pale, accent: d ? C.ember : '#FF7A55', twist0: d ? 1.0 : 1.35, pad: 0.03 })}</span>
    <div style="position:relative;display:flex;align-items:center;gap:34px;padding:26px 56px;font-size:15px">
      ${lockup(mode, 26)}
      <div style="flex:1"></div><span style="color:${t.fg};opacity:.75">Docs</span><span style="color:${t.fg};opacity:.75">Changelog</span><span style="color:${t.fg};opacity:.75">Sign in</span>
      <span style="background:${t.accent};color:${t.accentFg};border-radius:999px;padding:9px 18px;font-weight:500">${COPY.cta}</span>
    </div>
    <div style="position:absolute;left:96px;bottom:72px;width:860px">
      <p style="font:500 13px 'Geist Mono';letter-spacing:.07em;text-transform:uppercase;color:${t.fg};opacity:.8;margin:0 0 20px">${COPY.eyebrow}</p>
      <h1 style="${WORD};font-size:84px;line-height:.98;margin:0;color:${t.fg}">${COPY.h1a}<br><i>${COPY.h1b}</i></h1>
      <p style="font-size:17.5px;line-height:1.55;color:${t.fg};opacity:.78;margin:24px 0 0;max-width:600px">${COPY.sub}</p>
      <div style="display:flex;gap:12px;margin-top:30px;font-weight:500;font-size:15.5px">
        <span style="background:${t.accent};color:${t.accentFg};border-radius:999px;padding:13px 22px">${COPY.cta}</span>
        <span style="border:1px solid ${d ? 'rgba(26,23,38,.25)' : 'rgba(236,234,244,.3)'};border-radius:999px;padding:13px 22px">${COPY.cta2}</span>
      </div>
    </div>
  </div>`;
};
const b2 = page('', `<div class="board">
  <p class="kicker">Longroom · lr-open · route 2, Murmuration</p>
  <h1 class="t">The front page, dusk and night, at 1440 × 860</h1>
  <p class="lede">The page is the sky, and the flock crosses it above the headline. By day it's an ink flock at dusk, with ember birds among it. At night the flock turns pale and reads more like a point cloud than birds. Live, the flock turns slowly through the frames on the identity board. The headline sits low, like a horizon.</p>
  ${hero('day')}<div style="height:28px"></div>${hero('night')}
</div>`);

// ── board 3: in the product ─────────────────────────────────────────────
const banner = (mode: 'day' | 'night') => `<div style="border-radius:12px;overflow:hidden;height:190px;background:${mode === 'day' ? SKY : NIGHT};position:relative">
    <span style="position:absolute;right:-20px;top:-4px;width:560px;height:200px;display:block">${flock({ w: 560, h: 200, n: 5000, size: 1.3, ink: mode === 'day' ? C.ink : C.pale, accent: mode === 'day' ? C.ember : '#FF7A55', pad: 0.06 })}</span>
    <div style="position:absolute;left:36px;top:52px">${lockup(mode, 44)}<p style="font:400 15px 'Geist';color:${mode === 'day' ? '#4C4858' : '#B7B5C8'};margin:18px 0 0">${COPY.eyebrow}</p></div>
  </div>`;
const inUse = (mode: 'day' | 'night') => {
  const d = mode === 'day';
  return `<div class="panel" style="background:${d ? '#F1EEE9' : '#07081A'};padding:28px">
    <p class="lab" style="${d ? '' : 'color:#77758A'}">${d ? 'Light' : 'Dark'} · app header and a repository, at 1:1</p>
    <div style="border-radius:10px;overflow:hidden;border:1px solid ${route[mode].border}">${header(route, mode)}${repoBar(route, mode)}<div style="height:40px;background:${route[mode].bg}"></div></div>
    <p class="lab" style="margin-top:28px;${d ? '' : 'color:#77758A'}">The favicon in a tab, 16px</p>
    <div style="width:760px">${tabs(route, mode)}</div>
    <p class="lab" style="margin-top:28px;${d ? '' : 'color:#77758A'}">README header</p>
    <div style="width:1040px">${readme(route, mode, banner(mode))}</div>
  </div>`;
};
const b3 = page('', `<div class="board">
  <p class="kicker">Longroom · lr-open · route 2, Murmuration</p>
  <h1 class="t">In the product: header, favicon, README</h1>
  <p class="lede">The interface stays calm and the flock stays small: a solid ribbon beside a serif name. Ember does what it does in the sky, marking where you are (the current section and the unread dot). The sky only appears where there's room for it: the README header, covers, the front page. The header is the product's own, from githost main, with only the brand and color changed.</p>
  ${inUse('day')}<div style="height:28px"></div>${inUse('night')}
</div>`);

fs.mkdirSync('boards', { recursive: true });
fs.writeFileSync('boards/murmur-1-identity.html', b1);
fs.writeFileSync('boards/murmur-2-front-page.html', b2);
fs.writeFileSync('boards/murmur-3-in-product.html', b3);
fs.writeFileSync('../svg/murmur-flock-day.svg', mark.hero(C.ink, C.ember));
fs.writeFileSync('../svg/murmur-flock-night.svg', mark.hero(C.pale, '#FF7A55'));
fs.writeFileSync('../svg/murmur-mark-small-day.svg', mark.small(C.ink));
fs.writeFileSync('../svg/murmur-mark-small-night.svg', mark.small(C.pale));
fs.writeFileSync('../svg/murmur-favicon-day.svg', mark.tile('day'));
fs.writeFileSync('../svg/murmur-favicon-night.svg', mark.tile('night'));
console.log('murmur: 3 boards, 6 svgs');
