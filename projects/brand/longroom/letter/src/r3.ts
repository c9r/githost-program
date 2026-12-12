// R3: the weave, first look. Hero scale on night and day, a few densities.
import { fontCSS, render } from './board.ts';
import { weave } from './weave.ts';

const W = 1440, H = 520;
const panel = (bg: string, body: string, label: string) => `<div class="p"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;background:${bg}">${body}</svg><small>${label}</small></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>${fontCSS()}*{margin:0}body{background:#222;padding:40px;display:flex;flex-direction:column;gap:30px;font-family:'Red Hat Text';color:#aaa}.p small{display:block;margin-top:6px}</style>
${panel('#0f0e0d', weave({ W, H, x0: 170, baseY: 360, size: 300, lines: 34, thread: '#6b665e', letter: '#f2f1ed', accent: '#ff8a5c', accentEvery: 7, seed: 3 }), 'night · 34 threads, hairline threads, accent every 7th')}
${panel('#0f0e0d', weave({ W, H, x0: 170, baseY: 360, size: 300, lines: 60, thread: '#3d3a35', letter: '#f2f1ed', hair: 1, fill: 0.55, seed: 11 }), 'night · 60 threads')}
${panel('#fafaf7', weave({ W, H, x0: 170, baseY: 360, size: 300, lines: 24, thread: '#c9c6bf', letter: '#141311', accent: '#e35a2a', accentEvery: 5, hair: 1.2, fill: 0.7, seed: 5 }), 'day · 24 threads')}`;
render('R3-weave-first', html, 1520, 1800, 1);
