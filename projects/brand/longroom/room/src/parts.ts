// Shared pieces for the round-2 boards: tokens, drawn wordmarks and lockups, favicons, and application mockups.
import { layout, metrics, F } from './lib.ts';
import { RK, rake } from './raking.ts';
import { FAV16_RAKE, pixelSvg } from './pixel.ts';
import { squircle, litWord, type LitO } from './lito.ts';
import { fieldDefs, avatar, FW, FH, ROOM, type Who } from './field.ts';

// Neutrals and lights from lr-world's palette (world/README.md): one system across routes.
export const T = {
  day: { ground: '#fafaf7', chrome: '#f2f1ed', surface: '#ffffff', ink: '#141311', sub: '#5a5853', rule: '#e4e3de', accentText: '#a93612' },
  night: { ground: '#0f0e0d', chrome: '#0a0909', surface: '#1a1917', ink: '#f2f1ed', sub: '#a9a7a1', rule: '#2a2926', accentText: '#ff8a5c' },
};
export type Mode = 'day' | 'night';

// ---------- Raking light ----------
export const RKC = {
  // window: Honey; its light on the floor: Apricot (lr-world's lights, day 'glow'/'mark', night 'glow')
  day: { win: '#f5a524', light: '#e35a2a' },
  night: { win: '#f5a524', light: '#ff8a5c' },
  mono: (c: string) => ({ win: c, light: c }),
};
const fmt = (n: number) => +n.toFixed(2);

/** Raking wordmark: Funnel Display 600, outlined. Baseline at y=0. */
export function rkWord(size: number, color: string) {
  const f = F.funnel600();
  const { glyphs, width } = layout(f, 'Longroom', size, -0.018);
  const m = metrics(f, size);
  return { d: glyphs.map((g) => g.d).join(''), width, m, svg: `<path d="${glyphs.map((g) => g.d).join('')}" fill="${color}"/>` };
}
/** Horizontal lockup at a given font size (px): the mark 1.4× the cap-to-descender height, centered on it, 0.38 em from the word. */
export function rkLockup(size: number, mode: Mode | 'mono', opts: { small?: boolean; mono?: string } = {}) {
  const col = mode === 'mono' ? RKC.mono(opts.mono ?? '#17171a') : RKC[mode];
  const ink = mode === 'mono' ? (opts.mono ?? '#17171a') : T[mode].ink;
  const f = F.funnel600(); const m = metrics(f, size);
  const R = rake(opts.small ? RK.small : RK.mark);
  const body = m.cap + Math.abs(m.desc);
  const target = body * (opts.small ? 1.3 : 1.4), s = target / (R.bb.y2 - R.bb.y1);
  const mw = (R.bb.x2 - R.bb.x1) * s, x = mw + size * (opts.small ? 0.34 : 0.38);
  const top = -m.cap - (target - body) / 2;
  const w = rkWord(size, ink);
  const W = x + w.width;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt(-size * 0.02)} ${fmt(top)} ${fmt(W + size * 0.04)} ${fmt(target)}" width="${fmt(W + size * 0.04)}" height="${fmt(target)}"><g transform="translate(${fmt(-R.bb.x1 * s)},${fmt(top - R.bb.y1 * s)}) scale(${fmt(s)})"><path d="${R.win}" fill="${col.win}"/><path d="${R.light}" fill="${col.light}"/></g><g transform="translate(${fmt(x)},0)">${w.svg}</g></svg>`, W, H: target };
}
/** Signature: the mark is the word's L. The window stands at cap height; its light is the L's foot. */
export const SIG = { w: 22, h: 60, gap: 6, k: 1.25, m: 0.3, s: 1.2 };
export function rkSignature(size: number, mode: Mode) {
  const c = RKC[mode], ink = T[mode].ink;
  const f = F.funnel600(); const m = metrics(f, size);
  const w = layout(f, 'ongroom', size, -0.018);
  const R = rake(SIG); const s = m.cap / SIG.h;
  const x = SIG.w * s + size * 0.07;
  const H = m.cap + Math.abs(m.desc) * 1.1;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt(-size * 0.02)} ${fmt(-m.cap - size * 0.02)} ${fmt(x + w.width + size * 0.04)} ${fmt(H + size * 0.02)}" height="${fmt(H)}"><g transform="scale(${fmt(s)})"><path d="${R.win}" fill="${c.win}"/><path d="${R.light}" fill="${c.light}"/></g><path transform="translate(${fmt(x)},0)" d="${w.glyphs.map((g) => g.d).join('')}" fill="${ink}"/></svg>`, H };
}
export function rkFavicon(mode: Mode, px: number) {
  if (px <= 16) return pixelSvg(FAV16_RAKE, { ground: '#0f0e0d', W: RKC.night.win, L: RKC.night.light, radius: 3 }, px);
  const R = rake(RK.small);
  const w = R.bb.x2 - R.bb.x1, h = R.bb.y2 - R.bb.y1, s = Math.max(w, h) * 1.36;
  const vx = R.bb.x1 - (s - w) / 2, vy = R.bb.y1 - (s - h) / 2;
  void mode;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt(vx)} ${fmt(vy)} ${fmt(s)} ${fmt(s)}" width="${px}" height="${px}"><rect x="${fmt(vx)}" y="${fmt(vy)}" width="${fmt(s)}" height="${fmt(s)}" rx="${fmt(s * 0.22)}" fill="#0f0f10"/><path d="${R.win}" fill="${RKC.night.win}"/><path d="${R.light}" fill="${RKC.night.light}"/></svg>`;
}

// ---------- The lit o ----------
export const LO: LitO = { n: 3.2, ar: 1.08, wt: 0.2 };
export const LOC = {
  day: { frame: '#141311', light: '#f5a524', text: '#8f5200' },
  night: { frame: '#3f3b35', light: '#f5a524', text: '#f5a524' },
};
export function loMark(mode: Mode, px: number | string, tile = false) {
  const c = LOC[mode];
  const W = 72, H = W * LO.ar, t = W * LO.wt;
  const outer = squircle(50, 50, W / 2, H / 2, LO.n), inner = squircle(50, 50, W / 2 - t, H / 2 - t, LO.n);
  const sz = typeof px === 'number' ? `width="${px}" height="${px}"` : px;
  const bg = tile ? `<path d="${squircle(50, 50, 50, 50, 4.2)}" fill="${mode === 'day' ? '#17171a' : '#17171a'}"/>` : '';
  const frame = tile ? '#3d3934' : c.frame;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" ${sz}>${bg}<path d="${outer}${inner}" fill-rule="evenodd" fill="${frame}"/><path d="${inner}" fill="${LOC.night.light}"/></svg>`;
}
/** Favicon: drawn for its size. At 16, a squircle frame 2px thick around a lit 8px counter. */
export function loFavicon(mode: Mode, px: number) {
  if (px <= 16) {
    const fr = mode === 'day' ? '#141311' : '#5a554d', li = '#f5a524';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${px}" height="${px}"><path d="${squircle(8, 8, 6.5, 7, 3.4, 64)}${squircle(8, 8, 4.1, 4.6, 3.4, 64)}" fill-rule="evenodd" fill="${fr}"/><path d="${squircle(8, 8, 4.1, 4.6, 3.4, 64)}" fill="${li}"/></svg>`;
  }
  return loMark(mode, px);
}
export function loWordmark(size: number, mode: Mode | 'mono', mono = '#17171a') {
  const f = F.host600();
  const ink = mode === 'mono' ? mono : T[mode].ink;
  const c = mode === 'mono' ? { ink, light: 'none', frame: ink } : mode === 'day' ? { ink, light: LOC.day.light } : { ink, light: LOC.night.light, frame: LOC.night.light };
  const w = litWord(f, 'Longroom', size, -0.02, 5, LO, c, 'window');
  const top = -w.m.asc * 0.98, H = w.m.asc * 0.98 + Math.abs(w.m.desc) * 0.95;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt(-size * 0.02)} ${fmt(top)} ${fmt(w.width + size * 0.04)} ${fmt(H)}" width="${fmt(w.width + size * 0.04)}" height="${fmt(H)}">${w.body}</svg>`, W: w.width, H };
}

// ---------- Application mockups ----------
const icon = (d: string, c: string) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round">${d}</svg>`;
const I = {
  search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3z"/><path d="M6.5 14h3"/>',
};
/** The product's header (layout unchanged): brand, four sections, search, create, notifications, avatar. */
export function appHeader(mode: Mode, brand: string, accent: string, me: string) {
  const t = T[mode];
  const sec = ['Overview', 'Repositories', 'Agents', 'Activity'];
  return `<div class="hdr" style="background:${t.chrome};border-bottom:1px solid ${t.rule};color:${t.ink}">
    <a class="brand">${brand}</a>
    <nav>${sec.map((s, i) => `<span style="${i === 0 ? `box-shadow:inset 0 -2px 0 ${accent};font-weight:600` : `color:${t.sub}`}">${s}</span>`).join('')}</nav>
    <div class="tools"><div class="search" style="border:1px solid ${t.rule};background:${t.ground};color:${t.sub}">${icon(I.search, t.sub)}<span>Search or jump to…</span><kbd style="border:1px solid ${t.rule}">/</kbd></div>
    ${icon(I.plus, t.ink)}${icon(I.bell, t.ink)}${me}</div></div>`;
}
/** A browser tab strip with the favicon at real size. */
export function tab(mode: Mode, fav: string, title: string) {
  const bar = mode === 'day' ? '#dfe1e5' : '#1f2023', on = mode === 'day' ? '#ffffff' : '#35363a', fg = mode === 'day' ? '#1f1f1f' : '#e8eaed';
  return `<div class="tabs" style="background:${bar}"><div class="tab on" style="background:${on};color:${fg}">${fav}<span>${title}</span><i>×</i></div><div class="tab" style="color:${fg}">${fav.replace(/<svg/, '<svg style="opacity:.0"')}<span style="opacity:.6">Pull request #42 · ines/program</span></div></div>`;
}
/** A README as a markdown viewer shows it, with a banner image on top. */
export function readme(mode: Mode, banner: string) {
  const t = T[mode];
  const box = mode === 'day' ? { bg: '#ffffff', b: '#d9d6cf', fg: '#1f2328', mut: '#59636e', code: '#f2f1ed' } : { bg: '#0d1015', b: '#30363d', fg: '#e6edf3', mut: '#9198a1', code: '#161b22' };
  void t;
  return `<div class="readme" style="background:${box.bg};border:1px solid ${box.b};color:${box.fg}">
   <div class="rh" style="border-bottom:1px solid ${box.b};color:${box.mut}">☰&nbsp; README.md</div>
   <div class="rb">${banner}
   <p style="color:${box.fg}">The source of truth for agent programs. A longroom is a program's repository: its plans, status, decisions and briefs, the scripts agents write along the way, and a branch per project. Every agent has a window. Longroom is the room.</p>
   <pre style="background:${box.code}">git clone https://&lt;your-host&gt;/ines/program</pre></div></div>`;
}

export { fieldDefs, avatar, FW, FH, ROOM, type Who };

export const appCss = `
.hdr{height:56px;display:flex;align-items:center;gap:22px;padding:0 20px;font-size:14px}
.hdr .brand{display:flex;align-items:center;margin-right:6px}
.hdr nav{display:flex;gap:4px;align-self:stretch}.hdr nav span{display:flex;align-items:center;padding:0 10px}
.hdr .tools{margin-left:auto;display:flex;align-items:center;gap:16px}
.hdr .search{display:flex;align-items:center;gap:8px;height:32px;width:260px;padding:0 8px;border-radius:6px;font-size:13px}
.hdr .search kbd{margin-left:auto;font:11px 'Red Hat Text';padding:0 5px;border-radius:3px}
.tabs{height:40px;display:flex;align-items:flex-end;padding:0 8px;gap:2px}
.tab{height:32px;width:240px;display:flex;align-items:center;gap:8px;padding:0 12px;font:12px system-ui, 'Red Hat Text';border-radius:8px 8px 0 0}
.tab span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}.tab i{font-style:normal;opacity:.6}
.readme{border-radius:6px;overflow:hidden;font-family:system-ui,'Red Hat Text'}
.readme .rh{padding:10px 16px;font-size:13px;font-weight:600}
.readme .rb{padding:22px 28px 26px}.readme .rb>svg,.readme .rb>img{display:block;width:100%;height:auto;border-radius:6px}
.readme p{font-size:14px;line-height:1.55;margin:16px 0}.readme pre{font:12.5px 'JetBrains Mono',monospace;padding:12px 14px;border-radius:6px}
`;
