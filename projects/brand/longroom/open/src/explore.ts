// Exploration sheet: many variants side by side, to choose from by eye.
// node explore.ts <out.html>
import fs from 'node:fs';
import { trails } from './marks.ts';

const out = process.argv[2];
const cells: string[] = [];
const cell = (svg: string, label: string, bg: string, fg = '#888') =>
  cells.push(`<figure style="background:${bg}"><div class="m">${svg}</div><figcaption style="color:${fg}">${label}</figcaption></figure>`);

const V = [
  [21, 60, 0.7, 0, false, 200], [21, 60, 0.7, 30, true, 200], [42, 40, 1.0, 60, true, 300], [5, 70, 0.6, 15, true, 260],
  [77, 50, 0.8, 0, true, 320], [13, 90, 0.5, 45, true, 180], [99, 36, 1.1, 25, true, 240],
] as const;
for (const [seed, rings, w, jitter, head, max] of V) {
  cell(trails({ seed, rings, r0: 4, r1: 46, now: 120, minSweep: 20, maxSweep: max, width: w, ink: '#E6ECFF', warm: '#FFD7A8', pole: '#FFFFFF', poleR: 2.2, fade: true, sky: true, jitter, head }), `s${seed} n${rings} j${jitter} ${head ? 'head' : ''} max${max}`, '#06070C');
}
cell(trails({ seed: 21, rings: 60, r0: 4, r1: 46, now: 120, minSweep: 20, maxSweep: 200, width: 0.7, ink: '#151827', warm: '#3A3FF0', pole: '#151827', poleR: 2.2, fade: true, sky: true, jitter: 30, head: true }), 'sky light', '#F5F5F2');

fs.writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:24px;background:#ddd;font:13px system-ui;display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
figure{margin:0;padding:20px;border-radius:12px}.m svg{width:100%;height:340px;display:block}
</style>${cells.join('')}`);
