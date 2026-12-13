// Route 1, Luna: the moth. Writes svg/luna-*.svg and src/boards/luna-*.html.
// node build-luna.ts   (from this folder)
import fs from 'node:fs';
import { moth, mothRich, mothSmall } from './moth.ts';
import { header, repoBar, tabs, readme, page, COPY, type Route } from './kit.ts';

export const C = {
  luna: '#C9F25A', night: '#0E0D1F', paper: '#F6F5F0', ink: '#16142E', lamp: '#FFC94A', plum: '#8E4F7F',
  dusk: '#2A2747', // raised surfaces at night
};

let n = 0;
const uid = () => `l${n++}`;
export const mark = {
  day: () => moth({ id: uid(), wing: C.ink, body: C.ink, ring: C.luna }),
  night: () => moth({ id: uid(), wing: C.luna, body: C.luna, ring: C.night, window: C.lamp }),
  paintedNight: () => mothRich({ id: uid(), wingA: '#ECFFB8', wingB: '#9EDB3A', line: '#5A8A1C', rim: '#9C5B8E', ring: '#F0B93A', glass: '#FFF6D6', glow: '#FFD25A', body: '#F7F8EF' }),
  paintedDay: () => mothRich({ id: uid(), wingA: '#3A3670', wingB: '#121128', line: '#6A66B8', rim: '#0B0A1A', ring: C.luna, glass: C.paper, glow: C.luna, body: C.ink }),
  small: (mode: 'day' | 'night', bg?: string) => mothSmall({ wing: mode === 'day' ? C.ink : C.luna, bg }),
};

const WORD = "font-family:'Bricolage Grotesque';font-weight:620;font-stretch:88%;letter-spacing:-.035em;line-height:1;font-variation-settings:'opsz' 96";

export const luna: Route = {
  key: 'luna', name: 'Luna',
  mark: (mode, px) => `<span style="width:${px}px;height:${px}px;display:block">${mark.small(mode)}</span>`,
  favicon: (mode) => mark.small(mode),
  word: WORD, wordText: 'longroom',
  display: "'Bricolage Grotesque'", body: "'Hanken Grotesk'",
  day: { bg: C.paper, chrome: '#FFFFFF', fg: C.ink, muted: '#6A6878', border: '#E2E0D8', current: C.ink, accent: C.ink, accentFg: C.luna, field: '#FAFAF6' },
  night: { bg: C.night, chrome: '#121126', fg: '#EEEDF5', muted: '#9896AA', border: '#2A2843', current: C.luna, accent: C.luna, accentFg: C.night, field: '#17162D' },
};

const lockup = (mode: 'day' | 'night', h: number) =>
  `<div style="display:flex;align-items:center;gap:${h * 0.28}px"><span style="width:${h * 1.05}px;height:${h * 1.26}px;display:block">${mode === 'day' ? mark.day() : mark.night()}</span><span style="${WORD};font-size:${h * 1.12}px;color:${mode === 'day' ? C.ink : '#F2F1F7'};margin-top:-${h * 0.12}px">longroom</span></div>`;

const sw = (name: string, hex: string, fg: string, note: string, wide = 1) =>
  `<div style="grid-column:span ${wide};background:${hex};color:${fg};border-radius:12px;padding:16px 18px;height:150px;display:flex;flex-direction:column;justify-content:space-between;${hex === C.paper ? 'box-shadow:inset 0 0 0 1px #DDDBD3' : ''}"><b style="font:600 17px 'Hanken Grotesk'">${name}</b><span style="font:12px/1.4 'Geist Mono'">${hex}<br>${note}</span></div>`;

// ── board 1: the identity ───────────────────────────────────────────────
const sizes = (mode: 'day' | 'night') => {
  const bg = mode === 'day' ? C.paper : C.night, fg = mode === 'day' ? '#8A8892' : '#77758A';
  const big = [160, 96, 64, 48].map((s) => `<div style="text-align:center"><span style="display:block;width:${s}px;height:${s * 1.2}px;margin:0 auto">${mode === 'day' ? mark.day() : mark.night()}</span><small style="color:${fg};font:11px 'Geist Mono'">${s}</small></div>`).join('');
  const small = [32, 24, 20, 16].map((s) => `<div style="text-align:center"><span style="display:block;width:${s}px;height:${s}px;margin:0 auto">${mark.small(mode)}</span><small style="color:${fg};font:11px 'Geist Mono'">${s}</small></div>`).join('');
  return `<div class="panel" style="background:${bg};padding:28px 32px;display:flex;align-items:flex-end;gap:36px">${big}<span style="width:1px;align-self:stretch;background:${fg};opacity:.3"></span>${small}</div>`;
};

const b1 = page('', `<div class="board">
  <p class="kicker">Longroom · lr-open · route 1 of 2</p>
  <h1 class="t">Luna: the moth that comes to the lit window</h1>
  <p class="lede"><b>A luna moth, drawn as a mark.</b> It's the creature of this identity in the way the octocat is GitHub's: it doesn't spell the name, but it has a reason to be here. A real luna's eyespots hold a clear patch with no scales, a window in the wing. This one has four, and they are the brand's idea without a diagram: <b>every agent has a window; the moth is drawn to the room where the light is on.</b> Its long tails are the long in Longroom. Acid luna green and deep night make it feel like now, and it's never a bank.</p>
  <div class="grid" style="grid-template-columns:1.45fr 1fr">
    <div class="panel" style="background:radial-gradient(70% 60% at 50% 42%,#1C1A3A 0%,${C.night} 70%);height:760px;display:grid;place-items:center"><span style="width:560px;height:672px;display:block">${mark.paintedNight()}</span>
      <span class="lab" style="position:absolute;left:24px;top:22px;color:#77758A">The painted moth · hero and print</span></div>
    <div class="grid" style="grid-template-rows:1fr 1fr">
      <div class="panel" style="background:${C.paper};box-shadow:inset 0 0 0 1px #DDDBD3;display:grid;place-items:center"><span style="width:250px;height:300px;display:block">${mark.day()}</span><span class="lab" style="position:absolute;left:22px;top:20px">The mark · day · windows open</span></div>
      <div class="panel" style="background:${C.night};display:grid;place-items:center"><span style="width:250px;height:300px;display:block">${mark.night()}</span><span class="lab" style="position:absolute;left:22px;top:20px;color:#77758A">The mark · night · windows lit</span></div>
    </div>
  </div>
  <p class="cap" style="max-width:1300px">The flat mark is one drawing, mirrored: two wings a side, four arched windows, feathered antennae, and tails that run long. By day the windows are open and show whatever is behind the moth. At night they're lit. The painted version adds the luna's own detail, the plum leading edge, scale lines that follow each wing out, and a bloom of lamp light in each window, for heroes, covers and print.</p>

  <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:40px">
    <div class="panel" style="background:${C.paper};box-shadow:inset 0 0 0 1px #DDDBD3;padding:64px 56px;display:grid;place-items:center">${lockup('day', 96)}</div>
    <div class="panel" style="background:${C.night};padding:64px 56px;display:grid;place-items:center">${lockup('night', 96)}</div>
  </div>
  <p class="cap" style="max-width:1300px">The wordmark is <b>longroom</b>, lowercase, in Bricolage Grotesque at 620 weight and 88% width, tracked in. It's a grotesque with ink traps and a little swagger, which suits a creature: confident, not corporate. Lowercase also makes it the common noun, so "create a longroom" and the brand are the same word.</p>

  <div class="grid" style="grid-template-columns:repeat(6,1fr);margin-top:40px">
    ${sw('Luna', C.luna, C.night, 'the mark at night,<br>buttons, the one accent', 2)}
    ${sw('Night', C.night, '#EEEDF5', 'ground at night,<br>the mark by day')}
    ${sw('Ink', C.ink, '#EEEDF5', 'text, the day mark')}
    ${sw('Paper', C.paper, C.ink, 'ground by day')}
    ${sw('Lamp', C.lamp, C.night, 'lit windows only')}
  </div>
  <p class="cap" style="max-width:1300px">Two colors carry it: Luna and Night. Luna is the moth's green pushed toward acid, bright enough to be the only accent in the product. It marks the current section, the primary button and the unread dot. Lamp appears only inside a lit window. The plum of a real luna's leading edge stays in the painting and never reaches the interface.</p>

  <div class="grid" style="grid-template-columns:1.3fr 1fr;margin-top:40px;align-items:stretch">
    <div class="panel" style="background:#fff;padding:32px 36px">
      <p class="lab">Type</p>
      <div style="font-family:'Bricolage Grotesque';font-weight:620;font-stretch:88%;font-size:58px;line-height:1.02;letter-spacing:-.035em;color:${C.ink}">Every agent has a window.<br>Longroom is the room.</div>
      <p style="font:400 17px/1.55 'Hanken Grotesk';color:#3A3942;margin:18px 0 0;max-width:620px">Hanken Grotesk for reading and the interface: open, plain and warm, so the display face has room to be the character. Geist Mono for code, refs and hashes: <span style="font-family:'Geist Mono';font-size:15px">git push origin HEAD:refs/for/main</span></p>
      <p class="cap">Bricolage Grotesque, Hanken Grotesk and Geist Mono are all under the SIL Open Font License.</p>
    </div>
    <div>${sizes('day')}<div style="height:16px"></div>${sizes('night')}
      <p class="cap">Sizes. From 48px up it's the full drawing. At 32px and under, a small drawing takes over, with shorter tails, larger windows and no rings, so the four windows still read as four at 16px.</p></div>
  </div>
</div>`);

// ── board 2: the front page, day and night, at real size ────────────────
const hero = (mode: 'day' | 'night') => {
  const d = mode === 'day';
  const t = luna[mode];
  const bg = d ? `radial-gradient(55% 70% at 78% 40%,#FFFFFF 0%,${C.paper} 70%)` : `radial-gradient(50% 65% at 76% 40%,#24214A 0%,${C.night} 72%)`;
  return `<div class="panel" style="width:1440px;height:860px;background:${bg};color:${t.fg};font-family:'Hanken Grotesk'">
    <div style="display:flex;align-items:center;gap:36px;padding:26px 56px;font-size:15px">
      ${lockup(mode, 30)}
      <div style="flex:1"></div><span style="color:${t.muted}">Docs</span><span style="color:${t.muted}">Changelog</span><span style="color:${t.muted}">Sign in</span>
      <span style="background:${t.accent};color:${t.accentFg};border-radius:10px;padding:9px 16px;font-weight:600">${COPY.cta}</span>
    </div>
    <div style="position:absolute;left:96px;top:220px;width:860px">
      <p style="font:600 14px 'Geist Mono';letter-spacing:.06em;text-transform:uppercase;color:${d ? '#5D7A12' : C.luna};margin:0 0 22px">${COPY.eyebrow}</p>
      <h1 style="${WORD};font-size:76px;line-height:.98;margin:0;color:${t.fg}">${COPY.h1a}<br>${COPY.h1b}</h1>
      <p style="font-size:19px;line-height:1.55;color:${t.muted};margin:30px 0 0;max-width:620px">${COPY.sub}</p>
      <div style="display:flex;gap:14px;margin-top:36px;font-weight:600;font-size:16px">
        <span style="background:${t.accent};color:${t.accentFg};border-radius:12px;padding:14px 22px">${COPY.cta}</span>
        <span style="border:1px solid ${t.border};border-radius:12px;padding:14px 22px">${COPY.cta2}</span>
      </div>
    </div>
    <span style="position:absolute;right:30px;top:130px;width:520px;height:624px;display:block;transform:rotate(9deg)">${d ? mark.paintedDay() : mark.paintedNight()}</span>
  </div>`;
};
const b2 = page('', `<div class="board" style="width:1600px">
  <p class="kicker">Longroom · lr-open · route 1, Luna</p>
  <h1 class="t">The front page, night and day, at 1440 × 860</h1>
  <p class="lede">The moth is the whole picture: one creature, large, lit by its own windows. It's tilted, as if it has just landed. The headline is the tested pair, and "every agent has a window" now has four of them beside it.</p>
  ${hero('night')}<div style="height:28px"></div>${hero('day')}
</div>`);

// ── board 3: header, favicon, README, light and dark, at real size ──────
const banner = (mode: 'day' | 'night') => {
  const d = mode === 'day';
  return `<div style="border-radius:12px;overflow:hidden;height:190px;background:${d ? `linear-gradient(100deg,${C.paper} 40%,#ECEBE2)` : `linear-gradient(100deg,${C.night} 40%,#1D1B3C)`};position:relative;${d ? 'box-shadow:inset 0 0 0 1px #E2E0D8' : ''}">
    <div style="position:absolute;left:36px;top:48px">${lockup(mode, 52)}<p style="font:500 16px 'Hanken Grotesk';color:${d ? '#55535D' : '#A3A1B5'};margin:18px 0 0">${COPY.eyebrow}</p></div>
    <span style="position:absolute;right:46px;top:-26px;width:200px;height:240px;display:block;transform:rotate(14deg)">${d ? mark.paintedDay() : mark.paintedNight()}</span>
  </div>`;
};
const inUse = (mode: 'day' | 'night') => {
  const d = mode === 'day';
  const bg = d ? '#F1F0EA' : '#08070F';
  return `<div class="panel" style="background:${bg};padding:28px">
    <p class="lab" style="${d ? '' : 'color:#77758A'}">${d ? 'Light' : 'Dark'} · app header and a repository, at 1:1</p>
    <div style="border-radius:10px;overflow:hidden;border:1px solid ${luna[mode].border}">${header(luna, mode)}${repoBar(luna, mode)}<div style="height:40px;background:${luna[mode].bg}"></div></div>
    <p class="lab" style="margin-top:28px;${d ? '' : 'color:#77758A'}">The favicon in a tab, 16px</p>
    <div style="width:760px">${tabs(luna, mode)}</div>
    <p class="lab" style="margin-top:28px;${d ? '' : 'color:#77758A'}">README header</p>
    <div style="width:1040px">${readme(luna, mode, banner(mode))}</div>
  </div>`;
};
const b3 = page('', `<div class="board">
  <p class="kicker">Longroom · lr-open · route 1, Luna</p>
  <h1 class="t">In the product: header, favicon, README</h1>
  <p class="lede">In the interface the moth gets small and the color does the work. Luna marks where you are (the current section, the unread dot, the primary button) and nothing else. The header is the product's own, from githost main, with only the brand and the color changed.</p>
  ${inUse('day')}<div style="height:28px"></div>${inUse('night')}
</div>`);

fs.mkdirSync('boards', { recursive: true });
fs.writeFileSync('boards/luna-1-identity.html', b1);
fs.writeFileSync('boards/luna-2-front-page.html', b2);
fs.writeFileSync('boards/luna-3-in-product.html', b3);
fs.mkdirSync('../svg', { recursive: true });
fs.writeFileSync('../svg/luna-mark-day.svg', moth({ id: 'm', wing: C.ink, body: C.ink, ring: C.luna }));
fs.writeFileSync('../svg/luna-mark-night.svg', moth({ id: 'm', wing: C.luna, body: C.luna, ring: C.night, window: C.lamp }));
fs.writeFileSync('../svg/luna-painted-night.svg', mothRich({ id: 'p', wingA: '#ECFFB8', wingB: '#9EDB3A', line: '#5A8A1C', rim: '#9C5B8E', ring: '#F0B93A', glass: '#FFF6D6', glow: '#FFD25A', body: '#F7F8EF' }));
fs.writeFileSync('../svg/luna-painted-day.svg', mothRich({ id: 'p', wingA: '#3A3670', wingB: '#121128', line: '#6A66B8', rim: '#0B0A1A', ring: C.luna, glass: C.paper, glow: C.luna, body: C.ink }));
fs.writeFileSync('../svg/luna-favicon-day.svg', mothSmall({ wing: C.ink }));
fs.writeFileSync('../svg/luna-favicon-night.svg', mothSmall({ wing: C.luna }));
fs.writeFileSync('../svg/luna-app-icon.svg', mothSmall({ wing: C.luna, bg: C.night }));
console.log('luna: 3 boards, 7 svgs');
