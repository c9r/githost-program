// Study 6: the mark. Hands of rings pressing into each other, breathed on.
import { Surface, rng } from './marble.ts';
import fs from 'node:fs';

const out = process.argv[2] ?? 'study6.html';
const S = 300;
const BG = '#0d0e14', INK = '#e9e4d8', ACC = '#ff6a3d';

type Hand = { x: number; y: number; r: number; ink: string };
export function rings(seed: string, hands: Hand[], rounds: number, breath: (s: Surface, r: () => number) => void, bg = BG, thin = [.55, 1.05]) {
  const r = rng(seed), s = new Surface(0.8);
  // h.r is the radius the hand reaches when done; each drop is sized to get there.
  for (let k = 0; k < rounds; k++) for (const h of hands) {
    const d = h.r / Math.sqrt(rounds * (1 + (thin[0] + thin[1]) ** 2 / 4));
    s.drop(h.x, h.y, d * (thin[0] + r() * (thin[1] - thin[0])), h.ink);
    s.drop(h.x, h.y, d, bg);
  }
  breath(s, r); s.prune(0.01);
  return s;
}

const V: [string, () => Surface][] = [
  ['one, breathed', () => rings('a', [{ x: 150, y: 150, r: 79, ink: INK }], 12, s => { s.wave(0.3, 10, 260); s.tine(0, 160, 0, 30, 40); })],
  ['one, off-centre pull', () => rings('b', [{ x: 130, y: 150, r: 79, ink: INK }], 12, s => { s.tine(0, 165, 0, 50, 30); s.swirl(170, 130, 0.8, 50); })],
  ['two meeting', () => rings('c', [{ x: 115, y: 150, r: 61, ink: INK }, { x: 185, y: 150, r: 61, ink: INK }], 10, s => { s.wave(0.4, 6, 300); })],
  ['two meeting, one lit', () => rings('d', [{ x: 115, y: 155, r: 61, ink: INK }, { x: 185, y: 145, r: 61, ink: ACC }], 10, s => { s.wave(0.4, 8, 300, 1); })],
  ['three pressing', () => rings('e', [{ x: 115, y: 125, r: 52, ink: INK }, { x: 185, y: 125, r: 52, ink: INK }, { x: 150, y: 185, r: 52, ink: INK }], 10, s => { s.swirl(150, 145, 0.7, 60); })],
  ['three, one lit', () => rings('f', [{ x: 110, y: 135, r: 52, ink: INK }, { x: 190, y: 130, r: 52, ink: INK }, { x: 155, y: 190, r: 52, ink: ACC }], 10, s => { s.swirl(150, 150, 0.9, 50); })],
  ['many small', () => rings('g', [[90, 110], [160, 95], [215, 150], [120, 190], [190, 215], [150, 150]].map(([x, y], i) => ({ x, y, r: 39, ink: i === 5 ? ACC : INK })), 9, s => { s.wave(0.5, 6, 200); })],
  ['long: a row', () => rings('h', [60, 120, 180, 240].map((x, i) => ({ x, y: 150 + (i % 2 ? 8 : -8), r: 49, ink: INK })), 10, s => { s.wave(0, 10, 240); })],
  ['one, struck', () => rings('i', [{ x: 150, y: 150, r: 79, ink: INK }], 12, s => { s.tineExp(0, 150, 0, 70, 6); })],
  ['one, struck twice', () => rings('j', [{ x: 150, y: 150, r: 79, ink: INK }], 12, s => { s.tineExp(0, 135, 0, 60, 6); s.tineExp(0, 165, 0, -60, 6); })],
  ['one, struck, lit core', () => { const s = rings('k', [{ x: 150, y: 150, r: 79, ink: INK }], 12, () => {}); s.drop(150, 150, 12, ACC); s.tineExp(0, 150, 0, 70, 6); s.prune(); return s; }],
  ['two, one struck through both', () => rings('l', [{ x: 110, y: 150, r: 61, ink: INK }, { x: 190, y: 150, r: 61, ink: ACC }], 10, s => { s.tineExp(150, 0, Math.PI / 2, 50, 7); })],
];

if (import.meta.main) {
  let html = `<html><body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(4,${S}px);gap:6px;padding:6px;font:11px sans-serif;color:#aaa">`;
  for (const [n, f] of V) html += `<div style="background:${BG}"><svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${f().svg()}</svg><div style="padding:3px">${n}</div></div>`;
  fs.writeFileSync(out, html + '</body></html>');
}
