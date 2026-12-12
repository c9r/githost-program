// Shared pieces for the boards: fonts, the product's header, a browser tab,
// a README view and a hero. Each takes a Route so both identities use the
// same mockups and differ only in what the route brings.

export interface Theme {
  bg: string;        // page
  chrome: string;    // header
  fg: string;        // text
  muted: string;
  border: string;
  current: string;   // the current section's bar
  accent: string;    // primary button
  accentFg: string;
  field: string;     // search field
}

export interface Route {
  key: string;
  name: string;
  mark: (mode: 'day' | 'night', px: number) => string;      // header-size mark, inline SVG
  favicon: (mode: 'day' | 'night') => string;               // 16px drawing
  word: string;                                              // CSS for the wordmark
  wordText: string;
  display: string;                                           // CSS font for headlines
  body: string;                                              // CSS font for UI text
  day: Theme; night: Theme;
}

export const FONTS = `
@font-face{font-family:'Bricolage Grotesque';src:url(fonts/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2);font-weight:200 800;font-stretch:75% 100%}
@font-face{font-family:'Instrument Serif';src:url(fonts/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2)}
@font-face{font-family:'Instrument Serif';font-style:italic;src:url(fonts/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2)}
@font-face{font-family:'Geist';src:url(fonts/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2);font-weight:100 900}
@font-face{font-family:'Geist Mono';src:url(fonts/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2);font-weight:100 900}
@font-face{font-family:'Hanken Grotesk';src:url(fonts/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2);font-weight:100 900}
`;

export const BOARD_CSS = `
${FONTS}
*{box-sizing:border-box}
body{margin:0;background:#E9E8E3;color:#17161C;font:15px/1.5 'Geist',system-ui;-webkit-font-smoothing:antialiased}
.board{padding:64px 80px 80px;width:1600px}
.kicker{font:500 12px/1 'Geist Mono';letter-spacing:.08em;text-transform:uppercase;color:#77757E;margin:0 0 14px}
h1.t{font:600 44px/1.1 'Geist';letter-spacing:-.025em;margin:0 0 18px}
p.lede{font-size:18px;line-height:1.55;max-width:1080px;margin:0 0 40px;color:#3A3942}
p.lede b{color:#17161C}
.lab{font:500 11px/1 'Geist Mono';letter-spacing:.08em;text-transform:uppercase;color:#8A8892;margin:0 0 12px}
.cap{font-size:13.5px;line-height:1.5;color:#55535D;margin:12px 0 0;max-width:640px}
.panel{border-radius:14px;overflow:hidden;position:relative}
.grid{display:grid;gap:24px}
span>svg,div.panel>span>svg{width:100%;height:100%;display:block}
`;

const ICON = {
  bars: '<path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  search: '<circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M10.5 10.5 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  plus: '<path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  caret: '<path d="M5 7l3 3 3-3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3Z" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linejoin="round"/><path d="M6.5 14h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  file: '<path d="M4 2h5l3 3v9H4Z" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linejoin="round"/>',
  book: '<path d="M3 3h4a2 2 0 0 1 2 2v9a2 2 0 0 0-2-2H3ZM13 3H9.8" stroke="currentColor" stroke-width="1.3" fill="none"/>',
};
export const icon = (k: keyof typeof ICON, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" aria-hidden="true">${ICON[k]}</svg>`;

// The product's global header (githost main, apps/web AppHeader): brand, the
// four sections, search, create, notifications, avatar. 56px tall.
export function header(r: Route, mode: 'day' | 'night', current = 'Overview') {
  const t = r[mode];
  const sections = ['Overview', 'Repositories', 'Agents', 'Activity'];
  return `<div style="background:${t.chrome};color:${t.fg};border-bottom:1px solid ${t.border};height:56px;display:flex;align-items:stretch;padding:0 20px;gap:4px;font-family:${r.body};font-size:14px">
    <div style="display:flex;align-items:center;gap:9px;padding-right:18px">${r.mark(mode, 26)}<span style="${r.word};font-size:21px;color:${t.fg}">${r.wordText}</span></div>
    ${sections.map((s) => `<div style="display:flex;align-items:center;padding:0 12px;position:relative;${s === current ? `font-weight:600` : `color:${t.muted}`}">${s}${s === current ? `<span style="position:absolute;left:12px;right:12px;bottom:-1px;height:2px;background:${t.current};border-radius:1px"></span>` : ''}</div>`).join('')}
    <div style="flex:1"></div>
    <div style="display:flex;align-items:center;gap:10px">
      <div style="width:300px;height:32px;border:1px solid ${t.border};background:${t.field};border-radius:8px;display:flex;align-items:center;gap:8px;padding:0 10px;color:${t.muted}">${icon('search', 14)}<span style="flex:1">Search or jump to…</span><kbd style="font:12px 'Geist Mono';border:1px solid ${t.border};border-radius:4px;padding:0 5px">/</kbd></div>
      <div style="height:32px;border:1px solid ${t.border};border-radius:8px;display:flex;align-items:center;gap:2px;padding:0 6px;color:${t.muted}">${icon('plus', 15)}${icon('caret', 13)}</div>
      <div style="width:32px;height:32px;border:1px solid ${t.border};border-radius:8px;display:grid;place-items:center;color:${t.muted};position:relative">${icon('bell', 15)}<span style="position:absolute;top:6px;right:6px;width:7px;height:7px;border-radius:50%;background:${t.current};box-shadow:0 0 0 2px ${t.chrome}"></span></div>
      <div style="width:26px;height:26px;border-radius:50%;background:${mode === 'day' ? '#C9C4BA' : '#4A4757'};margin-left:4px"></div>
    </div>
  </div>`;
}

// A repository's header under the global one, so the header is seen in place.
export function repoBar(r: Route, mode: 'day' | 'night') {
  const t = r[mode];
  const tabs = ['Code', 'Pull requests', 'Reviews', 'Agents', 'Activity', 'Settings'];
  return `<div style="background:${t.bg};color:${t.fg};font-family:${r.body};border-bottom:1px solid ${t.border};padding:18px 28px 0">
    <div style="font-size:18px;display:flex;align-items:center;gap:8px">${icon('book', 16)}<span style="color:${t.muted}">northwind</span><span style="color:${t.muted}">/</span><b style="font-weight:600">research-program</b><span style="font-size:12px;border:1px solid ${t.border};border-radius:99px;padding:1px 8px;color:${t.muted};margin-left:6px">longroom</span></div>
    <div style="display:flex;gap:22px;font-size:14px;margin-top:16px">${tabs.map((x, i) => `<div style="padding:8px 0 12px;position:relative;${i === 0 ? 'font-weight:600' : `color:${t.muted}`}">${x}${i === 0 ? `<span style="position:absolute;left:0;right:0;bottom:-1px;height:2px;background:${t.current}"></span>` : ''}</div>`).join('')}</div>
  </div>`;
}

// A browser tab strip, at true size: the 16px favicon where it lives.
export function tabs(r: Route, mode: 'day' | 'night') {
  const dark = mode === 'night';
  const strip = dark ? '#1E1D24' : '#DEDCD6', tab = dark ? '#2E2D36' : '#FFFFFF', fg = dark ? '#ECEBF0' : '#1E1D24', mu = dark ? '#8C8A96' : '#77757E';
  const other = (label: string) => `<div style="height:34px;width:200px;display:flex;align-items:center;gap:8px;padding:0 12px;color:${mu};font:12.5px system-ui"><span style="width:16px;height:16px;border-radius:3px;background:${dark ? '#45434F' : '#C4C1BA'}"></span>${label}</div>`;
  return `<div style="background:${strip};padding:8px 8px 0;display:flex;align-items:end;gap:2px;border-radius:10px 10px 0 0">
    ${other('Inbox (3)')}
    <div style="height:36px;width:240px;background:${tab};border-radius:9px 9px 0 0;display:flex;align-items:center;gap:8px;padding:0 12px;color:${fg};font:12.5px system-ui"><span style="width:16px;height:16px;display:block">${r.favicon(mode)}</span>Overview · ${r.name === 'Murmuration' ? 'Longroom' : 'longroom'}</div>
    ${other('Pull request #212')}${other('Docs')}
  </div><div style="background:${tab};height:12px"></div>`;
}

// A README in the product's file view, with the brand's header at its top.
export function readme(r: Route, mode: 'day' | 'night', banner: string) {
  const t = r[mode];
  return `<div style="background:${t.bg};color:${t.fg};font-family:${r.body};border:1px solid ${t.border};border-radius:12px;overflow:hidden">
    <div style="display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid ${t.border};font-size:13.5px;color:${t.muted}">${icon('file', 15)}<span style="color:${t.fg};font-weight:600">README.md</span></div>
    <div style="padding:28px 32px 30px">
      ${banner}
      <p style="font-size:15.5px;line-height:1.6;margin:22px 0 10px;max-width:760px"><b>A longroom is a program's own repository:</b> its plans, status, decisions and the scripts its agents write, with a branch per project. Every change is credited to whoever made it, agents hear when the guidance changes, and the checks it ran itself are shown apart from what's reported.</p>
      <pre style="font:13px/1.6 'Geist Mono';background:${t.field};border:1px solid ${t.border};border-radius:8px;padding:12px 14px;margin:14px 0 0;color:${t.fg}">git clone &lt;your longroom&gt; &amp;&amp; cd research-program
cat STATUS.md</pre>
    </div>
  </div>`;
}

export const COPY = {
  eyebrow: 'The source of truth for agent programs',
  h1a: 'Every agent has a window.',
  h1b: 'Longroom is the room.',
  sub: "The status, plans and decision logs you keep so agents don't lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what's reported.",
  cta: 'Create a longroom',
  cta2: 'Read the docs',
};

export function page(css: string, body: string) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>board</title><style>${BOARD_CSS}${css}</style><body>${body}</body></html>`;
}
