// Study 2: the mark. One stone of nested drops, worked by one or two gestures.
import { Surface } from './marble.ts';
import fs from 'node:fs';

const out = process.argv[2] ?? 'study2.html';
const S = 300;
const PAPER = '#f3efe6', INK = '#121318', BLUE = '#2236e0', VER = '#ec4a26', SKY = '#a9b9ff';

function stone(s: Surface, cx: number, cy: number, rings: string[], r: number) {
  rings.forEach(c => s.drop(cx, cy, r, c));
}
const R1 = [INK, PAPER, BLUE, PAPER, INK, PAPER, BLUE, PAPER, INK, PAPER, VER];
const R2 = [BLUE, PAPER, BLUE, PAPER, INK, PAPER, BLUE, PAPER, INK, VER];
const R3 = [INK, PAPER, INK, PAPER, INK, PAPER, INK, PAPER, INK, PAPER, BLUE];

const variants: [string, (s: Surface) => void][] = [
  ['A pull', s => { stone(s, 110, 150, R1, 13); s.tine(0, 150, 0, 110, 18); }],
  ['B pull + curl', s => { stone(s, 100, 150, R1, 13); s.tine(0, 150, 0, 120, 18); s.swirl(205, 150, 2.4, 34); }],
  ['C twist', s => { stone(s, 150, 150, R2, 14); s.tineExp(0, 138, 0, 90, 10); s.tineExp(0, 162, 0, -90, 10); }],
  ['D hook', s => { stone(s, 110, 160, R1, 13); s.tineExp(0, 150, 0, 140, 14); s.swirl(230, 150, -2.0, 28); }],
  ['E two stones', s => { stone(s, 110, 130, R3, 11); stone(s, 150, 175, R2, 11); s.tine(0, 152, 0, 90, 22); }],
  ['F wave', s => { stone(s, 70, 150, R1, 13); s.tine(0, 150, 0, 160, 16); s.wave(0, 16, 180, 1.2); }],
  ['G feather', s => { stone(s, 150, 110, R2, 14); s.tine(150, 0, Math.PI / 2, 140, 12); s.wave(Math.PI / 2, 10, 200); }],
  ['H vortex', s => { stone(s, 150, 150, R1, 15); s.swirl(150, 150, 5.5, 28); }],
  ['I comet', s => { stone(s, 210, 150, R3, 12); s.tine(0, 150, Math.PI, 150, 6); }],
  ['J open', s => { stone(s, 150, 150, R2, 16); s.tineExp(150, 0, Math.PI / 2, 80, 6); s.tineExp(150, 300, -Math.PI / 2, 80, 6); }],
  ['K long breath', s => { stone(s, 150, 150, R1, 13); s.tineExp(0, 150, 0, 70, 30); s.tineExp(0, 150, Math.PI, 70, 30); }],
  ['L flame', s => { stone(s, 150, 210, R1, 13); s.tine(150, 0, -Math.PI / 2, 120, 10); s.swirl(150, 120, 1.6, 40); }],
];

let html = `<html><body style="margin:0;background:#ccc;display:grid;grid-template-columns:repeat(4,${S}px);gap:8px;padding:8px;font:12px sans-serif">`;
for (const [name, f] of variants) {
  const s = new Surface(0.8); f(s); s.prune(0.01);
  html += `<div style="background:${PAPER}"><svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${s.svg()}</svg><div style="padding:4px">${name}</div></div>`;
}
fs.writeFileSync(out, html + '</body></html>');
