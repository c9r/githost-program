// Study: the small mark on white without a redraw. A: the drawing scaled down. B: the critters' gentle simplification (no bold, no pixel lines).
import { page, render } from './lib.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';
import { repoMark } from './creature.ts';
const HOOK: Pt[] = [[34, 12], [30, 30], [36, 50], [54, 64], [72, 60], [76, 45], [66, 38], [57, 45]];
const HOOK_S: Pt[] = [[36, 14], [32, 32], [38, 52], [56, 66], [74, 60], [76, 44], [64, 40]];
const MEM = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff'];
const BASE = { seed: 4, bells: 4, groups: 9, scale: 1.25, headEnd: 0.3, pal: NIGHT, glow: true, tentacles: 0, soft: true, bracts: false, bellScale: 1.25, taper: true, lightGlow: 1.8, stemW: 0.7, glass: true, spread: 0.42, t: 0.35, members: MEM, clear: true, wash: false, ctrl: HOOK };
const SMALL = { bells: 3, groups: 5, scale: 1.5, headEnd: 0.34, bellScale: 1.45, stemW: 1.2, lightGlow: 2.2, ctrl: HOOK_S };
let n = 0;
const mk = (s: number, simp: boolean) => { const id = 'm' + n++; return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block;overflow:visible"><defs>${glowFilter(s > 60 ? 2.4 : s > 30 ? 1.5 : 1.1).replace('lr-glow', id)}</defs><g transform="translate(50,50) scale(.9) translate(-49,-41)">${colony({ ...BASE, ...(simp && s < 40 ? SMALL : {}) } as any).replace(/lr-glow\b/g, id)}</g></svg>`; };
const sizes = [128, 64, 48, 32, 24, 16];
const z = (f: (s: number) => string) => [32, 24, 16].map((s) => `<div style="width:${s * 3}px;height:${s * 3}px;display:flex;align-items:center;justify-content:center"><div style="transform:scale(3)">${f(s)}</div></div>`).join('');
const row = (l: string, f: (s: number) => string) => `<div style="display:flex;gap:24px;align-items:center;padding:14px 20px;font:12px sans-serif"><span style="width:140px">${l}</span>${sizes.map(f).join('')}<span style="width:30px"></span>${z(f)}</div>`;
await render(page(row('A · scaled', (s) => mk(s, false)) + row('B · critter-style', (s) => mk(s, true)) + row('a repository, for reference', (s) => repoMark('acme/fleet', Array.from({ length: 12 }, (_, i) => (i % 3 ? 'agent' : 'person')), s, { clear: true, ground: '#fff' })), 'body{background:#fff}'), process.argv[2], 1000, 420, 2);
