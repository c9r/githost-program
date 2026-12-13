// mk-light, 2026-12-12. Writes each direction's SVGs and its sheet's HTML.
//   FONT_DIR=<@fontsource/red-hat-text/files> node src/build.ts      (from projects/brand/mark/light)
// The sheets are rendered to webp with projects/brand/tools/shot.ts; FONT_DIR only reaches the scratch HTML, never a committed file.
import { mkdirSync, writeFileSync } from 'node:fs';
import { backlight, orbit, type Mood } from './marks.ts';
import { individual } from '../../../longroom/room/kit/colony.ts';

type Draw = (m: Mood, s: number, o?: { id?: string }) => string;
const DIRS: Record<string, { draw: Draw; line: string }> = {
  backlight: { draw: backlight, line: 'The cool light in front, the warm one behind it, spilling round its edge.' },
  orbit: { draw: orbit, line: 'Two lights in one orbit, each trailing the arc it has just swept.' },
};
// githost's own grounds (apps/web/src/styles/tokens.css): the header band (--bg-chrome), the page, ink.
const G = { day: { chrome: '#e7e3dc', page: '#f4f1ea', canvas: '#fefdfb', ink: '#1d1a17', muted: '#4a443d', line: '#dfd9d0' }, night: { chrome: '#0b0a09', page: '#151311', canvas: '#201d1a', ink: '#ece8e1', muted: '#c9c2b8', line: '#3b342e' } };
const strip = (s: string) => s.replace(' aria-hidden="true"', '');
const titled = (s: string, t: string) => strip(s).replace('>', ` role="img" aria-label="${t}"><title>${t}</title>`);

/** The favicon: one file that follows the browser's scheme. */
function favicon(draw: Draw): string {
  const inner = (m: Mood) => draw(m, 16, { id: `fav-${m}` }).replace(' xmlns="http://www.w3.org/2000/svg"', '').replace(/ width="16" height="16" aria-hidden="true"/, ' width="32" height="32"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16"><style>.n{display:none}@media (prefers-color-scheme:dark){.d{display:none}.n{display:inline}}</style><g class="d">${inner('day')}</g><g class="n">${inner('night')}</g></svg>`;
}
/** The app icon: full bleed (the platform rounds it; no tile of our own), the night mood on warm charcoal, the lights in a soft bloom. */
function appIcon(draw: Draw, mood: 'day' | 'night'): string {
  const inner = draw(mood, 512, { id: `app-${mood}` }).replace(' xmlns="http://www.w3.org/2000/svg"', '').replace(/ width="512" height="512" aria-hidden="true"/, ' x="112" y="112" width="288" height="288"');
  const night = mood === 'night', bg = night ? '#151311' : '#f4f1ea';
  const bloom = night ? `<radialGradient id="appb" cx="256" cy="256" r="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb547" stop-opacity=".16"/><stop offset=".55" stop-color="#5fd2ff" stop-opacity=".05"/><stop offset="1" stop-color="#5fd2ff" stop-opacity="0"/></radialGradient>` : `<radialGradient id="appb" cx="256" cy="256" r="320" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#ebe6dc"/></radialGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${bloom}</defs><rect width="512" height="512" fill="${bg}"/><rect width="512" height="512" fill="url(#appb)"/>${inner}</svg>`;
}

const font = process.env.FONT_DIR ?? '../fonts';
for (const [name, { draw, line }] of Object.entries(DIRS)) {
  mkdirSync(name, { recursive: true });
  writeFileSync(`${name}/mark.svg`, titled(draw('day', 32), 'githost'));
  writeFileSync(`${name}/mark-night.svg`, titled(draw('night', 32), 'githost'));
  writeFileSync(`${name}/mark-small.svg`, titled(draw('day', 20), 'githost'));
  writeFileSync(`${name}/mark-small-night.svg`, titled(draw('night', 20), 'githost'));
  writeFileSync(`${name}/mark-one-color.svg`, titled(draw('mono', 32), 'githost'));
  writeFileSync(`${name}/favicon-16.svg`, favicon(draw));
  writeFileSync(`${name}/app-icon.svg`, appIcon(draw, 'night'));
  writeFileSync(`${name}/app-icon-day.svg`, appIcon(draw, 'day'));

  const avatar = (m: 'day' | 'night', s: number) => individual('ines', 'person', m, s, { tint: true, ground: G[m].chrome } as never);
  const agent = (m: 'day' | 'night', s: number) => individual('hosting', 'agent', m, s, { tint: true, ground: G[m].canvas } as never);
  const header = (m: 'day' | 'night') => { const g = G[m];
    return `<div class="hdr" style="background:${g.chrome};color:${g.ink}"><span class="brand">${draw(m, 20, { id: `h${m}` })}<b>githost</b></span><nav style="color:${g.muted}"><span class="cur" style="color:${g.ink};border-color:${g.ink}">Overview</span><span>Repositories</span><span>Agents</span><span>Reviews</span></nav><span class="sp"></span><span class="search" style="border-color:${g.line};color:${g.muted}">Search or jump to…</span><span class="av">${avatar(m, 24)}</span></div>
    <div class="feed" style="background:${g.canvas};color:${g.ink};border-color:${g.line}"><span>${agent(m, 20)}</span><b>hosting</b> <span style="color:${g.muted}">pushed 3 commits to</span> <code>main</code></div>`; };
  const tab = (m: 'day' | 'night') => `<div class="tabbar ${m}"><div class="tab">${draw(m, 16, { id: `t${m}` })}<span>ines/notes · githost</span><i>×</i></div><div class="tab off"><span class="dot"></span><span>Pull requests</span></div></div>`;
  const sizes = (m: 'day' | 'night') => `<div class="ladder" style="background:${G[m].chrome}">${[16, 20, 24, 32, 48, 64].map((s) => `<figure>${draw(m, s, { id: `l${m}${s}` })}<figcaption style="color:${G[m].muted}">${s}</figcaption></figure>`).join('')}</div>`;
  const big = (m: Mood, bg: string, fg: string, cap: string) => `<figure class="big" style="background:${bg};color:${fg}">${draw(m, 200, { id: `b${m}` })}<figcaption>${cap}</figcaption></figure>`;
  const html = `<!doctype html><meta charset=utf-8><title>${name}</title><style>
@font-face{font-family:RHT;font-weight:400;src:url(${font}/red-hat-text-latin-400-normal.woff2)}@font-face{font-family:RHT;font-weight:500;src:url(${font}/red-hat-text-latin-500-normal.woff2)}@font-face{font-family:RHT;font-weight:600;src:url(${font}/red-hat-text-latin-600-normal.woff2)}
*{box-sizing:border-box}body{margin:0;padding:40px 48px;background:#ece8e1;color:#1d1a17;font-family:RHT;width:1600px}
h1{font:600 30px RHT;margin:0 0 6px;letter-spacing:-.01em}p.lede{margin:0 0 28px;font-size:16px;color:#4a443d;max-width:900px}
h2{font:600 13px RHT;text-transform:uppercase;letter-spacing:.06em;color:#716a63;margin:26px 0 10px}
.row{display:flex;gap:14px;align-items:flex-start}
.big{margin:0;width:300px;height:300px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}.big figcaption{font-size:12px;opacity:.7}
.hdr{display:flex;align-items:center;height:56px;padding:0 18px;gap:22px;width:752px;font-size:14px;border-radius:12px 12px 0 0}.brand{display:flex;align-items:center;gap:8px}.brand b{font:600 18px RHT;letter-spacing:-.01em}
nav{display:flex;gap:18px;align-items:center}nav .cur{font-weight:600;border-bottom:2px solid;padding:18px 0 16px}.sp{flex:1}.av{display:flex}
.search{border:1px solid;border-radius:8px;padding:6px 10px;font-size:13px;width:180px}
.feed{display:flex;align-items:center;gap:8px;width:752px;padding:12px 18px;font-size:14px;border-radius:0 0 12px 12px;border:1px solid;border-top:0}.feed code{font:13px ui-monospace,monospace}
.zoom{zoom:2.5;width:300px;overflow:hidden;border-radius:6px}.zoom .hdr{border-radius:0}
.tabbar{display:flex;align-items:flex-end;gap:2px;padding:8px 10px 0;width:520px;border-radius:12px 12px 0 0}.tabbar.day{background:#dee1e6;color:#1f1f1f}.tabbar.night{background:#1f2023;color:#e3e3e3}
.tab{display:flex;align-items:center;gap:8px;padding:9px 12px;width:230px;border-radius:9px 9px 0 0;font:400 12px system-ui,sans-serif}.tab i{margin-left:auto;font-style:normal;opacity:.6}.day .tab:not(.off){background:#fff}.night .tab:not(.off){background:#35363a}.tab.off{opacity:.75}.dot{width:16px;height:16px;border-radius:50%;background:currentColor;opacity:.25}
.ladder{display:flex;align-items:flex-end;gap:22px;padding:18px 22px;border-radius:12px}.ladder figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}.ladder figcaption{font-size:11px}
.icons{display:flex;align-items:flex-end;gap:26px}.icons figure{margin:0;display:flex;flex-direction:column;gap:8px;font-size:12px;color:#716a63}.icons img{display:block}
.r22{border-radius:22.37%}.sq{border-radius:50%/50%}
</style><body>
<h1>${name}</h1><p class="lede">${line}</p>
<div class="row">${big('day', G.day.page, G.day.ink, 'day, on warm paper')}${big('night', G.night.page, G.night.ink, 'night, on warm charcoal')}${big('mono', '#fff', '#1d1a17', 'one color')}${big('mono', G.night.chrome, '#ece8e1', 'one color, reversed')}</div>
<h2>In the header, actual size</h2>
<div class="row"><div>${header('day')}</div><div>${header('night')}</div></div>
<h2>The same, enlarged 2.5×</h2>
<div class="row"><div class="zoom">${header('day').replace(/id="h(day|night)/g, 'id="z$1').replace(/url\(#h(day|night)/g, 'url(#z$1')}</div><div class="zoom">${header('night').replace(/id="h(day|night)/g, 'id="z$1').replace(/url\(#h(day|night)/g, 'url(#z$1')}</div></div>
<h2>Browser tab, 16px</h2>
<div class="row">${tab('day')}${tab('night')}</div>
<h2>Sizes</h2>
<div class="row">${sizes('day')}${sizes('night')}</div>
<h2>App icon</h2>
<div class="icons"><figure><img class="r22" src="${name}/app-icon.svg" width="256" height="256" alt="">512, shown at 256</figure><figure><img class="r22" src="${name}/app-icon.svg" width="90" height="90" alt="">180, shown at 90</figure><figure><img class="r22" src="${name}/app-icon-day.svg" width="256" height="256" alt="">day variant</figure><figure><img class="r22" src="${name}/app-icon-day.svg" width="90" height="90" alt="">180</figure></div>
</body>`;
  writeFileSync(`sheet-${name}.html`, html);
}
