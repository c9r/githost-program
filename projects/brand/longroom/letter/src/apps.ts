// Applications, at real sizes: front-page hero, app header, browser tabs with favicons, README header.
import { markSvg, PAL, tileSvg, wordSvg, type DirKey } from './ident.ts';

export type Theme = 'day' | 'night';
const T = (t: Theme) => PAL[t];

export const COPY = {
  eyebrow: 'The source of truth for agent programs',
  h1: 'Every agent has a window. Longroom is the room.',
  sub: 'The status, plans and decision logs you keep so agents don’t lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what’s reported.',
};

/** The 16px favicons are drawn on the pixel grid by hand ('#' paper, '.' tile); larger sizes come from the vector. */
export const PIX16: Record<DirKey, string[]> = {
  A: [
    '................', '................', '................', '................',
    '...####..####...', '..############..', '.###...##...###.', '.##..........##.',
    '.##..........##.', '.###...##...###.', '..############..', '...####..####...',
    '................', '................', '................', '................',
  ],
  G: [
    '................', '................', '................', '................',
    '...####..####...', '..############..', '.###...##...###.', '.##....##....##.',
    '.##....##....##.', '.###...##...###.', '..############..', '...####..####...',
    '................', '................', '................', '................',
  ],
};
export function pixelFavicon(dir: DirKey, px = 16, tile = PAL.night.ground, ink = PAL.night.light) {
  const rows = PIX16[dir];
  let r = '';
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
  // the tile: square with 2px rounded corners, drawn as pixels (corner pixels out, their neighbors at half)
  const tileR = `<path d="M2,0H14V1H15V2H16V14H15V15H14V16H2V15H1V14H0V2H1V1H2Z" fill="${tile}"/>` +
    [[1, 0], [0, 1], [14, 0], [15, 1], [0, 14], [1, 15], [15, 14], [14, 15]].map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${tile}" opacity=".45"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${px}" height="${px}" shape-rendering="crispEdges" style="display:block">${tileR}<g fill="${ink}">${r}</g></svg>`;
}
/** favicon per size: 16px is the pixel drawing; 32 and up come from the vector (weight 700). */
export function favicon(dir: DirKey, px: number, _t: Theme) {
  if (px <= 16) return pixelFavicon(dir, px);
  return tileSvg(dir, px, { bg: PAL.night.ground, ring: PAL.night.light, weight: 700, fill: 0.8, radius: 0.22 });
}

/** The mark at large sizes. A: the long o as a ring of light (ember by day, apricot by night), never filled.
 * G: the ꝏ alone, unlit: filled with light at large sizes it turns into a face (goggles, a snout), so the light lives in the word. */
export function heroMark(dir: DirKey, t: Theme, h = 280) {
  const p = T(t);
  return dir === 'A' ? markSvg(dir, t === 'day' ? p.ember : p.light, h, { weight: 600 }) : markSvg(dir, p.ink, h, { weight: 600 });
}
/** The README banner / large wordmark treatment per direction. */
export function bannerWord(dir: DirKey, t: Theme, h: number) {
  const p = T(t);
  return dir === 'A' ? wordSvg(dir, p.ink, h) : wordSvg(dir, p.ink, h, { lit: p.light });
}
export function hero(dir: DirKey, t: Theme) {
  const p = T(t);
  return `<div class="hero${dir === 'G' ? ' lead-word' : ''}" style="background:${p.ground};color:${p.ink}">
  <nav class="hnav"><a>${wordSvg(dir, p.ink, 26)}</a><span style="flex:1"></span><a>Product</a><a>Docs</a><a>Pricing</a><a>Sign in</a></nav>
  <div class="hbody">
    <div class="htext">
      <div class="eyebrow" style="color:${p.emberText}">${COPY.eyebrow}</div>
      <h1>${COPY.h1}</h1>
      <p style="color:${p.muted}">${COPY.sub}</p>
      <div class="cta"><span class="btn" style="background:${p.ink};color:${p.ground}">Create a longroom</span><span class="lnk" style="border-color:${p.ink}">Read the docs</span></div>
    </div>
    ${dir === 'A' ? `<div class="hmark">${heroMark(dir, t)}</div>` : ''}
  </div>
  ${dir === 'G' ? `<div class="hword">${wordSvg(dir, p.ink, 200, { lit: p.light })}</div>` : ''}
  <div class="hfoot" style="border-color:${p.rule};color:${p.muted}"><span>Plain git underneath: clone it, push to it, take it with you.</span></div>
</div>`;
}

const ICON = (d: string, c: string) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export function appHeader(dir: DirKey, t: Theme) {
  const chrome = t === 'day' ? PAL.product.chromeDay : PAL.product.chromeNight;
  const canvas = t === 'day' ? PAL.product.canvasDay : PAL.product.canvasNight;
  const border = t === 'day' ? PAL.product.borderDay : PAL.product.borderNight;
  const fg = t === 'day' ? '#1d1a17' : '#ece8e1';
  const muted = t === 'day' ? '#4a443d' : '#c9c2b8';
  const ink = t === 'day' ? PAL.day.ink : PAL.night.ink;
  return `<div class="app" style="background:${canvas};color:${fg};border-color:${border}">
  <div class="ahdr" style="background:${chrome};border-color:${border}">
    <span class="abrand">${wordSvg(dir, ink, 19)}</span>
    <span class="asec cur" style="border-color:${fg}">Overview</span><span class="asec">Repositories</span><span class="asec">Agents</span><span class="asec">Activity</span>
    <span style="flex:1"></span>
    <span class="asearch" style="border-color:${border};background:${canvas};color:${muted}">${ICON('<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>', muted)} Search or jump to…<kbd style="border-color:${border}">/</kbd></span>
    <span class="aicon" style="border-color:${border}">${ICON('<path d="M8 3v10M3 8h10"/>', fg)}</span>
    <span class="aicon" style="border-color:${border}">${ICON('<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3z"/><path d="M6.5 14h3"/>', fg)}</span>
    <span class="aav" style="background:${t === 'day' ? '#4a5180' : '#aeb3dc'};color:${t === 'day' ? '#f6f3ec' : '#1d1a17'}">I</span>
  </div>
  <div class="abody">
    <div class="acrumb" style="color:${muted}">ines / <b style="color:${fg}">field-study</b> <span class="apill" style="border-color:${border}">longroom</span></div>
    <div class="arow" style="border-color:${border}"><b>STATUS.md</b><span style="color:${muted}">Updated by builder-7 for ines · 12 minutes ago</span></div>
    <div class="arow" style="border-color:${border}"><b>projects/survey/</b><span style="color:${muted}">plan, notebooks, decisions · 3 agents working</span></div>
  </div>
</div>`;
}
export function narrowHeader(dir: DirKey, t: Theme) {
  const chrome = t === 'day' ? PAL.product.chromeDay : PAL.product.chromeNight;
  const border = t === 'day' ? PAL.product.borderDay : PAL.product.borderNight;
  const fg = t === 'day' ? '#1d1a17' : '#ece8e1';
  const ink = t === 'day' ? PAL.day.ink : PAL.night.ink;
  return `<div class="nh" style="background:${chrome};border-color:${border};color:${fg}">${ICON('<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>', fg)}${markSvg(dir, ink, 13, { weight: 700 })}<span class="nsec">Agents</span></div>`;
}

export function tabs(dir: DirKey, t: Theme) {
  const bar = t === 'day' ? '#dedad3' : '#1c1b1d';
  const tab = t === 'day' ? '#ffffff' : '#2e2c30';
  const fg = t === 'day' ? '#2a2622' : '#e8e3dc';
  const one = (title: string, act: boolean) => `<span class="tab" style="background:${act ? tab : 'transparent'};color:${fg}">${favicon(dir, 16, t)}<span>${title}</span></span>`;
  return `<div class="tabs" style="background:${bar}">${one('Overview · Longroom', true)}${one('field-study · Longroom', false)}${one('Agents · Longroom', false)}</div>`;
}

export function readme(dir: DirKey, t: Theme) {
  const bg = t === 'day' ? '#ffffff' : '#0d1117';
  const fg = t === 'day' ? '#1f2328' : '#e6edf3';
  const mut = t === 'day' ? '#59636e' : '#9198a1';
  const bd = t === 'day' ? '#d1d9e0' : '#3d444d';
  const p = T(t);
  const code = t === 'day' ? '#f6f8fa' : '#151b23';
  return `<div class="rm" style="background:${bg};color:${fg};border-color:${bd}">
  <div class="rmbar" style="border-color:${bd};color:${mut}">README.md</div>
  <div class="rmbody">
    <div class="banner" style="background:${p.ground}">${bannerWord(dir, t, 58)}<div class="bsub" style="color:${p.muted}">${COPY.eyebrow}</div></div>
    <p>Longroom keeps the record of a program’s work: its plans, status, decisions and briefs, and the scripts agents write along the way, with a branch per project. Every change is credited to the credential that made it.</p>
    <pre style="background:${code}">git clone https://&lt;host&gt;/ines/field-study</pre>
  </div>
</div>`;
}

export const appCSS = `
.hero{width:1440px;height:820px;display:flex;flex-direction:column;padding:0 96px;font-family:'Red Hat Text';position:relative}
.hnav{display:flex;align-items:center;gap:44px;height:96px;font-size:17px}.hnav a{display:block}
.hbody{flex:1;display:grid;grid-template-columns:1fr 470px;align-items:center;gap:40px;padding-bottom:40px}
.eyebrow{font-family:'Instrument Sans';font-weight:600;font-size:18px;letter-spacing:.01em;margin-bottom:22px}
.hero h1{font-family:'Instrument Sans';font-weight:600;font-size:74px;line-height:1.02;letter-spacing:-.028em;max-width:820px}
.hero p{font-size:19px;line-height:1.55;max-width:690px;margin-top:28px}
.cta{display:flex;gap:28px;align-items:center;margin-top:36px;font-weight:600;font-size:17px}.btn{padding:15px 26px;border-radius:3px}.lnk{border-bottom:2px solid;padding-bottom:3px}
.hmark{display:flex;justify-content:flex-end}
.hero.lead-word{height:auto}.lead-word .hbody{grid-template-columns:1fr;padding:56px 0 64px}.hword{padding-bottom:40px}.hword svg{width:100%!important;height:auto!important}
.hfoot{display:flex;justify-content:space-between;border-top:1px solid;height:64px;align-items:center;font-size:15px}
.app{width:1440px;border:1px solid;font-family:'Red Hat Text';font-size:14px}
.ahdr{height:56px;display:flex;align-items:center;gap:8px;padding:0 24px;border-bottom:1px solid}
.abrand{margin-right:20px;display:flex;align-items:center}
.asec{height:56px;display:flex;align-items:center;padding:0 12px;font-size:14px;font-weight:500;box-sizing:border-box}.asec.cur{border-bottom:2px solid;font-weight:600;padding-top:2px}
.asearch{display:flex;align-items:center;gap:8px;width:300px;height:32px;border:1px solid;border-radius:6px;padding:0 10px;font-size:14px}.asearch kbd{margin-left:auto;border:1px solid;border-radius:3px;font-size:11px;padding:0 5px;font-family:'Red Hat Text'}
.aicon{width:32px;height:32px;display:grid;place-items:center;border:1px solid;border-radius:6px}
.aav{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-weight:600;font-size:12px;margin-left:6px}
.abody{padding:20px 24px 22px}.acrumb{font-size:18px;margin-bottom:14px;display:flex;gap:6px;align-items:center}.apill{font-size:12px;border:1px solid;border-radius:999px;padding:1px 8px;margin-left:8px}
.arow{display:flex;gap:20px;padding:10px 0;border-top:1px solid}
.nh{width:390px;height:56px;display:flex;align-items:center;gap:14px;padding:0 16px;border:1px solid;font-family:'Red Hat Text'}.nsec{font-weight:600;font-size:15px;border-left:1px solid #8884;padding-left:14px}
.tabs{display:flex;gap:2px;padding:8px 8px 0;width:620px;font-family:'Red Hat Text';font-size:12.5px}
.tab{display:flex;align-items:center;gap:8px;width:200px;height:34px;padding:0 12px;border-radius:8px 8px 0 0}
.rm{width:100%;border:1px solid;border-radius:6px;font-family:-apple-system,'Red Hat Text',sans-serif;font-size:16px;overflow:hidden}
.rmbar{border-bottom:1px solid;padding:12px 16px;font-size:14px;font-weight:600}
.rmbody{padding:32px}.banner{border-radius:6px;height:230px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}
.bsub{font-family:'Instrument Sans';font-size:19px;font-weight:600}
.rmbody p{line-height:1.6;margin:22px 0 16px}.rmbody pre{font-family:'JetBrains Mono';font-size:13.5px;padding:16px;border-radius:6px;line-height:1.6}
`;
