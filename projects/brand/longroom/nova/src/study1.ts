// Study 1: six marbled fields, to find the hand and the palette.
import { Surface, rng } from './marble.ts';
import fs from 'node:fs';

const out = process.argv[2] ?? 'study1.html';
const W = 400, H = 300;

type Pal = { bg: string; inks: string[]; name: string };
const pals: Pal[] = [
  { name: 'ink & vermilion', bg: '#f2ede3', inks: ['#16161d', '#f2ede3', '#e2412b', '#f2ede3'] },
  { name: 'ultramarine', bg: '#f4f1ea', inks: ['#1d2bd6', '#f4f1ea', '#0e0f1a', '#f4f1ea', '#9fb4ff'] },
  { name: 'night', bg: '#0b0c12', inks: ['#e9e4d8', '#0b0c12', '#ff6a3d', '#0b0c12', '#6c7cff'] },
  { name: 'oxblood & sky', bg: '#efe9de', inks: ['#5b1220', '#efe9de', '#8fb7d9', '#efe9de', '#1b1b22'] },
];

function field(seed: string, pal: Pal, kind: number) {
  const s = new Surface(1.6); const r = rng(seed);
  if (kind === 0) {
    // suminagashi: one centre, many rings, then a slow swirl and a long pull
    for (let i = 0; i < 26; i++) s.drop(W / 2 + (r() - .5) * 6, H / 2 + (r() - .5) * 6, 9 + r() * 5, pal.inks[i % pal.inks.length]);
    s.tine(0, H / 2, 0, 120, 30);
    s.swirl(W * .62, H * .45, 2.2, 50);
  } else if (kind === 1) {
    // stone pattern then a single comb: the classic "get-gel"
    for (let i = 0; i < 160; i++) s.drop(r() * W, r() * H, 8 + r() * 22, pal.inks[i % pal.inks.length]);
    s.comb(Math.PI / 2, 26, 60, 9, [-20, W + 20], true);
  } else if (kind === 2) {
    // a row of bullseyes pulled into feathers by one long stroke
    for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) s.drop(30 + j * 57, H / 2, 6 + i * 0.4, pal.inks[i % pal.inks.length]);
    s.tineExp(0, H / 2, 0, 160, 14);
    s.wave(0, 18, 220);
  } else {
    // many drops, combed both ways, then a fine comb: nonpareil
    for (let i = 0; i < 140; i++) s.drop(r() * W, r() * H, 10 + r() * 16, pal.inks[i % pal.inks.length]);
    s.comb(0, 40, 70, 12, [-20, H + 20], true);
    s.comb(Math.PI / 2, 14, 24, 5, [-20, W + 20]);
  }
  s.prune();
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${pal.bg}"/>${s.svg()}</svg>`;
}

let html = `<html><body style="margin:0;background:#ddd;display:grid;grid-template-columns:repeat(4,${W}px);gap:8px;padding:8px">`;
for (let k = 0; k < 4; k++) for (const p of pals) html += field('longroom' + k, p, k);
html += '</body></html>';
fs.writeFileSync(out, html);
