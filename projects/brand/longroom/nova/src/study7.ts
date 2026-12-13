// Study 7: hero fields at 1600x900, three layouts, night.
import { field, C } from './field.ts';
import fs from 'node:fs';

const W = 1600, H = 900;
const out = process.argv[2] ?? 'study7.html';
const layouts: [string, () => ReturnType<typeof field>][] = [
  ['bank of hands, long tongue left', () => field('nova-a', [
    { x: 900, y: 250, R: 190, ink: C.bone }, { x: 1180, y: 160, R: 170, ink: C.bone, start: 3 },
    { x: 1420, y: 380, R: 220, ink: C.bone }, { x: 1080, y: 560, R: 200, ink: C.vermilion, start: 6 },
    { x: 820, y: 760, R: 170, ink: C.bone, start: 2 }, { x: 1400, y: 820, R: 190, ink: C.bone, start: 8 },
    { x: 1620, y: 120, R: 150, ink: C.bone },
  ], 30, C.night, (s, r) => {
    s.tine(0, 520, Math.PI, 420, 70);
    s.wave(0.2, 22, 1300, 1.3);
    s.swirl(1250, 430, 0.9, 260);
  })],
  ['a river of hands', () => field('nova-b', Array.from({ length: 9 }, (_, i) => ({
    x: 640 + i * 130, y: 450 + Math.sin(i * 1.3) * 200, R: 120 + (i % 3) * 25, ink: i === 5 ? C.vermilion : C.bone, start: i % 4 * 2,
  })), 28, C.night, (s, r) => {
    s.wave(0, 40, 1400, 0.6);
    s.tine(0, 450, Math.PI, 260, 160);
  })],
  ['one great hand, others at the edge', () => field('nova-c', [
    { x: 1150, y: 460, R: 340, ink: C.bone }, { x: 1620, y: 120, R: 160, ink: C.bone, start: 4 },
    { x: 1580, y: 860, R: 180, ink: C.vermilion, start: 10 }, { x: 760, y: 880, R: 140, ink: C.bone, start: 6 },
  ], 40, C.night, (s, r) => {
    s.tine(0, 470, Math.PI, 330, 50);
    s.wave(1.4, 14, 800, 2);
  })],
];

let html = `<html><body style="margin:0;background:#333">`;
for (const [n, f] of layouts) {
  const t = Date.now(); const s = f(); console.log(n, Date.now() - t, 'ms');
  html += `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;margin-bottom:6px"><rect width="${W}" height="${H}" fill="${C.night}"/>${s.svg()}</svg>`;
}
fs.writeFileSync(out, html + '</body></html>');
