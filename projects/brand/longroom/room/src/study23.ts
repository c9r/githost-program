// Study: by day, lit. D6's luminous paper drawing with D7's approachability: round lit bulbs, a glowing sun, pixel line weights.
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';
import { squircle } from './lito.ts';
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const HOOK_S: Pt[] = [[36, 14], [32, 32], [38, 52], [56, 66], [74, 60], [76, 44], [64, 40]];
const MEM = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
const MARK = { seed: 4, ctrl: HOOK, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.8, stemW: 0.7, glass: true, spread: 0.42, t: 0.35, members: MEM };
const SMALL = { bells: 3, groups: 5, scale: 1.5, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.4, ctrl: HOOK_S };
const WIDE: Pt[] = [[60, 60], [90, 130], [170, 175], [300, 185], [420, 155], [540, 185], [640, 230]];
let n = 0;
const svg = (o: any, vb: string, w: number, h: number, g: number, pre = '', tf = '') => { const id = 's' + n++; return `<svg viewBox="${vb}" width="${w}" height="${h}" style="display:block;overflow:visible"><defs>${glowFilter(g).replace('lr-glow', id)}</defs>${pre}<g transform="${tf}">${colony(o).replace(/lr-glow\b/g, id)}</g></svg>`; };
const px = (s: number) => (s >= 64 ? 1.6 : s >= 32 ? 1.25 : 1);
const tile = (bg: string, s: number) => svg({ ...MARK, lit: true, wash: false, ...(s < 40 ? SMALL : {}), lineW: (100 / s) * px(s) / 0.84 }, '0 0 100 100', s, s, s > 60 ? 2.4 : s > 30 ? 1.6 : 1.2, `<path d="${squircle(50, 50, 50, 50, 4.6)}" fill="${bg}"/>`, 'translate(50,50) scale(.84) translate(-47,-41)');
const html = `<div style="display:flex;gap:30px;align-items:center;padding:20px">${svg({ ...MARK, lit: true, lineW: 0.45 }, '0 0 100 100', 300, 300, 2.6)}${svg({ ...MARK, lit: true, seed: 21, ctrl: WIDE, bells: 6, groups: 18, scale: 2.8, headEnd: 0.2, tentacles: undefined, tentLen: 0.8, bellScale: 1.1, stemW: 0.5, lightGlow: 2.6, spread: 0.6, lineW: 0.9, members: Array.from({ length: 18 }, (_, i) => (i % 3 ? '#8fe3ff' : '#ffc46b')) }, '0 0 700 300', 700, 300, 6)}</div>
<div style="display:flex;gap:40px;padding:10px 20px">${[['paper', '#fbfaf6'], ['pale water', '#e2f2f7'], ['shallows', '#bfe5f0']].map(([l, bg]) => `<div style="display:flex;gap:16px;align-items:flex-end;font:12px sans-serif">${tile(bg, 128)}${tile(bg, 48)}${tile(bg, 32)}${tile(bg, 16)}<span>${l}</span></div>`).join('')}</div>`;
await render(page(html, 'body{background:#f7f6f2}'), process.argv[2], 1150, 520, 1.5);
