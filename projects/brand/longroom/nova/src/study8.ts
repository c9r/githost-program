// Study 8: dense hands that press into each other; only gentle breath, no cusps.
import { field, C } from './field.ts';
import fs from 'node:fs';

const W = 1600, H = 900;
const out = process.argv[2] ?? 'study8.html';
const variants: [string, () => ReturnType<typeof field>][] = [
  ['dense bank', () => field('nova-a', [
    { x: 860, y: 230, R: 260, ink: C.bone }, { x: 1230, y: 150, R: 240, ink: C.bone, start: 3 },
    { x: 1480, y: 470, R: 280, ink: C.bone }, { x: 1080, y: 560, R: 250, ink: C.vermilion, start: 6 },
    { x: 760, y: 790, R: 230, ink: C.bone, start: 2 }, { x: 1400, y: 880, R: 240, ink: C.bone, start: 8 },
  ], 34, C.night, (s) => {
    s.tine(0, 500, Math.PI, 160, 380);
    s.wave(0.25, 28, 1500, 1.3);
    s.swirl(1150, 420, 0.6, 380);
  })],
  ['river', () => field('nova-b', Array.from({ length: 8 }, (_, i) => ({
    x: 620 + i * 150, y: 450 + Math.sin(i * 1.7) * 230, R: 190 + (i % 3) * 30, ink: i === 4 ? C.vermilion : C.bone, start: (i * 3) % 7,
  })), 30, C.night, (s) => {
    s.wave(0, 46, 1600, 0.6);
    s.tine(0, 450, Math.PI, 180, 400);
  })],
];
let html = `<html><body style="margin:0;background:#333">`;
for (const [n, f] of variants) {
  const t = Date.now(); const s = f(); console.log(n, Date.now() - t, 'ms');
  html += `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;margin-bottom:6px"><rect width="${W}" height="${H}" fill="${C.night}"/>${s.svg()}</svg>`;
}
fs.writeFileSync(out, html + '</body></html>');
