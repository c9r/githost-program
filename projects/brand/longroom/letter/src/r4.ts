// R4: the otter, first drawing, large and small, day and night.
import { fontCSS, render } from './board.ts';
import { otterSvg } from './otter.ts';
const day = { body: '#141311', face: '#c9bfb2', stone: '#e35a2a', eye: '#141311' };
const night = { body: '#f2f1ed', face: '#9d958a', stone: '#ff8a5c', eye: '#0f0e0d' };
const html = `<!doctype html><meta charset="utf-8"><style>${fontCSS()}*{margin:0}body{background:#ddd;padding:30px;display:flex;flex-direction:column;gap:20px}.r{display:flex;gap:30px;align-items:center;padding:30px}</style>
<div class="r" style="background:#fafaf7">${otterSvg(day, 300, { water: '#d8d5ce' })}${otterSvg(day, 60)}${otterSvg(day, 24)}${otterSvg(day, 12)}</div>
<div class="r" style="background:#0f0e0d">${otterSvg(night, 300, { water: '#2a2926' })}${otterSvg(night, 60)}${otterSvg(night, 24)}${otterSvg(night, 12)}</div>`;
render('R4-otter-1', html, 1400, 900, 1);
