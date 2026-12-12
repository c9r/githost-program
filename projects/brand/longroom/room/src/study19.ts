// Study: can the colony live on paper, without its deep? Four treatments, mark and wide colony and individuals.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, DAY, type Pt } from './colony.ts';
import { avatar, type Kind } from './avatar.ts';
import { repoMark } from './creature.ts';
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const MARK = { seed: 4, ctrl: HOOK, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.6, stemW: 0.7, spread: 0.42, t: 0.35 };
const WIDE: Pt[] = [[60, 50], [80, 110], [150, 150], [270, 160], [380, 135], [490, 160], [560, 200]];
const W = { seed: 21, ctrl: WIDE, bells: 6, groups: 16, scale: 2.4, headEnd: 0.2, tentacles: undefined, tentLen: 0.7, soft: true, bracts: false, bellScale: 1.1, taper: true, lightGlow: 2.4, stemW: 0.5, spread: 0.6, t: 0.35, members: Array.from({ length: 16 }, (_, i) => (i % 3 ? '#8fe3ff' : '#ffc46b')) };
let n = 0;
const night = (o: any, vb: string, w: number, h: number, g: number) => { const id = 'n' + n++; return `<svg viewBox="${vb}" width="${w}" height="${h}" style="display:block;overflow:visible"><defs>${glowFilter(g).replace('lr-glow', id)}</defs>${colony({ ...o, pal: NIGHT, glow: true, glass: true } as any).replace(/lr-glow/g, id)}</svg>`; };
const day = (o: any, vb: string, w: number, h: number, g = 2) => { const id = 'p' + n++; return `<svg viewBox="${vb}" width="${w}" height="${h}" style="display:block;overflow:visible"><defs>${glowFilter(g).replace('lr-glow', id)}</defs>${colony({ ...o, pal: NIGHT, glow: true, glass: true, paper: true } as any).replace(/lr-glow\b/g, id)}</svg>`; };
const people: [string, Kind][] = [['ines', 'person'], ['lr-room', 'agent'], ['ada', 'person'], ['hosting', 'agent'], ['packs-3', 'agent'], ['marco', 'person']];
type T = { name: string; wrap: (svg: string, round?: boolean) => string; draw: 'night' | 'day'; av: (n: string, k: Kind, s: number) => string };
const T: T[] = [
  { name: '1 · As is: the night drawing put on paper', draw: 'night', wrap: (s) => s, av: (nm, k, s) => avatar(nm, k, s, { ground: '#f7f6f2' }) },
  { name: '2 · The negative: inverted, hues kept, multiplied into the paper', draw: 'night', wrap: (s) => `<div style="filter:invert(1) hue-rotate(180deg) saturate(1.4);mix-blend-mode:multiply">${s}</div>`, av: (nm, k, s) => `<span style="display:inline-block;filter:invert(1) hue-rotate(180deg) saturate(1.4);mix-blend-mode:multiply">${avatar(nm, k, s)}</span>` },
  { name: '3 · Paper: ink glass, and light as a bloom of color around a white core', draw: 'day', wrap: (s) => s, av: (nm, k, s) => avatar(nm, k, s, { paper: true }) },
  { name: '4 · A pool of deep, fading into paper', draw: 'night', wrap: (s, round) => `<div style="background:radial-gradient(closest-side,#071019 55%,rgba(7,16,25,.85) 70%,rgba(7,16,25,0) 100%);padding:${round ? 0 : 0}px">${s}</div>`, av: (nm, k, s) => `<span style="display:inline-block;border-radius:50%;background:radial-gradient(closest-side,#071019 70%,rgba(7,16,25,0))">${avatar(nm, k, s, { ground: 'transparent' })}</span>` },
];
const html = T.map((t) => {
  const m = (s: number) => t.draw === 'night' ? night(MARK, '0 0 100 100', s, s, s > 60 ? 2.2 : 1.2) : day(MARK, '0 0 100 100', s, s, s > 60 ? 2.4 : 1.3);
  const wide = t.draw === 'night' ? night(W, '0 0 600 260', 600, 260, 6) : day(W, '0 0 600 260', 600, 260, 6);
  return `<div style="display:flex;gap:28px;align-items:center;padding:20px 24px;border-bottom:1px solid #ddd9d0"><div style="width:190px;font:600 14px 'Instrument Sans'">${t.name}</div>
  ${t.wrap(m(200), true)}<div style="display:flex;flex-direction:column;gap:10px;align-items:center">${t.wrap(m(48), true)}${t.wrap(m(24), true)}</div>
  ${t.wrap(wide)}<div style="display:grid;grid-template-columns:repeat(3,48px);gap:10px">${people.map(([nm, k]) => t.av(nm, k, 48)).join('')}</div></div>`;
}).join('');
await render(page(html, 'body{background:#f7f6f2}'), process.argv[2], 1400, 1060, 1.5);
