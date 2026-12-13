// Applications, drawn at true size: browser tabs, the product header, the front-page hero, the README header, app icons.
// Each takes an Identity so every route is shown in the same places.

export type Theme = { page: string; header: string; canvas: string; ink: string; muted: string; border: string };
export type Identity = {
  name: string;
  day: Theme; night: Theme;
  lockup: (h: number, night: boolean, small?: boolean) => string; // svg at height h
  mark: (px: number, night: boolean, small?: boolean) => string;   // svg at px
  fav16: () => string; icon: (px: number) => string;
  heroArt: (night: boolean, w: number, h: number) => string;       // svg/html for the hero's right side
  display: string;                                                  // css font-family for headlines
  accent?: { day: string; night: string };                          // small brand moments (eyebrow rule, unread dot)
};

const icon = (d: string, c: string, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1.2 1.5H2.8Z"/><path d="M6.5 14h3"/>',
  caret: '<path d="m5 7 3 3 3-3"/>',
};

// a browser tab strip at 1x: our tab active among neutral ones
export function tabs(id: Identity, night: boolean, title = 'Overview · Longroom') {
  const bg = night ? '#1f1e1c' : '#dedbd5', act = night ? '#2d2b28' : '#fbfaf8', fg = night ? '#e7e3dc' : '#2a2724', dim = night ? '#8e877e' : '#6d665e';
  const t = (fav: string, label: string, a = false) => `<div style="display:flex;align-items:center;gap:8px;height:34px;padding:0 14px;min-width:190px;border-radius:8px 8px 0 0;background:${a ? act : 'transparent'};color:${a ? fg : dim};font:500 12.5px 'Red Hat Text'">${fav}<span>${label}</span></div>`;
  const blank = `<span style="width:16px;height:16px;border-radius:4px;background:${night ? '#47433e' : '#bdb7ae'};display:inline-block"></span>`;
  return `<div style="display:flex;gap:2px;padding:6px 8px 0;background:${bg};width:max-content">${t(blank, 'Inbox (3)')}${t(id.fav16(), title, true)}${t(blank, 'Pull request #212')}${t(blank, 'Docs')}</div>`;
}

// the product header at 1x (after apps/web AppHeader: brand, sections, search, create, bell, avatar)
export function appHeader(id: Identity, night: boolean, w = 1280) {
  const T = night ? id.night : id.day;
  const sec = ['Overview', 'Repositories', 'Agents', 'Activity'];
  const dot = id.accent ? (night ? id.accent.night : id.accent.day) : '#c2492f';
  return `<div style="width:${w}px;height:56px;background:${T.header};border-bottom:1px solid ${T.border};display:flex;align-items:center;gap:22px;padding:0 20px;font:500 14px 'Red Hat Text';color:${T.ink}">
    <span style="display:flex;align-items:center">${id.lockup(33, night, true)}</span>
    <nav style="display:flex;gap:4px">${sec.map((s, i) => `<span style="padding:6px 10px;border-radius:3px;${i === 0 ? `font-weight:600;box-shadow:inset 0 -2px 0 ${T.ink}` : `color:${T.muted}`}">${s}</span>`).join('')}</nav>
    <span style="flex:1"></span>
    <span style="display:flex;align-items:center;gap:8px;width:280px;height:32px;padding:0 10px;border:1px solid ${T.border};border-radius:6px;background:${T.canvas};color:${T.muted};font-size:13px">${icon(I.search, T.muted)}Search or jump to…<span style="margin-left:auto;border:1px solid ${T.border};border-radius:3px;padding:0 5px;font-size:11px">/</span></span>
    <span style="display:flex;align-items:center;gap:2px;border:1px solid ${T.border};border-radius:6px;height:32px;padding:0 6px">${icon(I.plus, T.ink)}${icon(I.caret, T.muted, 14)}</span>
    <span style="position:relative;display:flex">${icon(I.bell, T.ink, 18)}<i style="position:absolute;right:-1px;top:-1px;width:7px;height:7px;border-radius:50%;background:${dot};box-shadow:0 0 0 2px ${T.header}"></i></span>
    <span style="width:26px;height:26px;border-radius:50%;background:${night ? '#aab6c1' : '#4d5a66'};color:${night ? '#1d1a17' : '#f6f3ec'};font:600 12px 'Red Hat Text';display:flex;align-items:center;justify-content:center">I</span>
  </div>`;
}

// the front page hero at 1440 × 860, as the page would render
export const HERO = {
  eyebrow: 'The source of truth for agent programs',
  head: ['Every agent has a window.', 'Longroom is the room.'],
  sub: 'The status, plans and decision logs you keep so agents don’t lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what’s reported.',
};
export function hero(id: Identity, night: boolean, w = 1440, h = 860) {
  const T = night ? id.night : id.day;
  const acc = id.accent ? (night ? id.accent.night : id.accent.day) : T.ink;
  return `<div style="width:${w}px;height:${h}px;background:${T.page};color:${T.ink};position:relative;overflow:hidden;font-family:'Red Hat Text'">
    <div style="display:flex;align-items:center;padding:28px 72px">${id.lockup(36, night)}<span style="flex:1"></span>
      <span style="display:flex;gap:30px;font:500 15px 'Red Hat Text';color:${T.muted}"><span>Product</span><span>Docs</span><span>Pricing</span><span style="color:${T.ink}">Sign in</span></span></div>
    <div style="position:absolute;left:72px;top:190px;width:860px">
      <p style="font:600 15px 'Red Hat Text';letter-spacing:.08em;text-transform:uppercase;color:${T.muted};display:flex;align-items:center;gap:12px;margin:0"><i style="width:22px;height:2px;background:${acc};display:inline-block"></i>${HERO.eyebrow}</p>
      <h1 style="font-family:${id.display};font-weight:600;font-size:66px;line-height:1.04;letter-spacing:-.035em;margin:26px 0 0">${HERO.head[0]}<br>${HERO.head[1]}</h1>
      <p style="font-size:19px;line-height:1.55;color:${T.muted};margin:30px 0 0;max-width:640px">${HERO.sub}</p>
      <div style="display:flex;gap:14px;margin-top:38px;align-items:center"><span style="background:${T.ink};color:${T.page};font:600 15px 'Red Hat Text';padding:13px 20px;border-radius:3px">Create a longroom</span><span style="font:600 15px 'Red Hat Text';padding:13px 6px;border-bottom:1.5px solid ${T.ink}">Read the docs</span></div>
    </div>
    <div style="position:absolute;right:0;top:0;width:${w - 900}px;height:${h}px">${id.heroArt(night, w - 900, h)}</div>
  </div>`;
}

// the README header: the banner image at the top of the repository's README, inside a neutral markdown page
export function readmeBanner(id: Identity, night: boolean, w = 880, h = 220) {
  const T = night ? id.night : id.day;
  return `<div style="width:${w}px;height:${h}px;background:${T.page};border-radius:6px;display:flex;align-items:center;padding:0 56px;position:relative;overflow:hidden">
    <div>${id.lockup(64, night)}<p style="margin:18px 0 0;font:500 18px 'Red Hat Text';color:${T.muted}">${HERO.eyebrow}.</p></div></div>`;
}
export function readme(id: Identity, night: boolean, w = 980) {
  const T = night ? { bg: '#0f1012', fg: '#e6e3de', mu: '#9a948b', bd: '#2f2d2a', code: '#1b1a19' } : { bg: '#ffffff', fg: '#1f1d1a', mu: '#615b53', bd: '#e2ded7', code: '#f4f2ee' };
  return `<div style="width:${w}px;background:${T.bg};border:1px solid ${T.bd};border-radius:6px;font-family:'Red Hat Text';color:${T.fg}">
    <div style="padding:12px 20px;border-bottom:1px solid ${T.bd};font:600 13px 'Red Hat Text';color:${T.mu}">README.md</div>
    <div style="padding:32px 50px 36px">${readmeBanner(id, night, w - 100, 200)}
      <p style="font-size:16px;line-height:1.6;margin:26px 0 0">Longroom is where a program of agents keeps its record: plans, status, decisions and notes, in plain git. Every change is credited to whoever made it, by the credential they used.</p>
      <pre style="margin:18px 0 0;background:${T.code};border-radius:6px;padding:14px 16px;font:14px ui-monospace,Menlo,monospace">git clone https://&lt;host&gt;/atlas/program</pre></div></div>`;
}
