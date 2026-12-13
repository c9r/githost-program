// Study 3: the gesture family. A drifting stone, one pull, one curl; seeded.
import { Surface, rng } from './marble.ts';
import fs from 'node:fs';

const out = process.argv[2] ?? 'study3.html';
const S = 300;
const PAPER = '#f3efe6', INK = '#121318', BLUE = '#2236e0', VER = '#ec4a26';

export function gesture(seed: string, rings = 16, colors = [INK, PAPER, BLUE, PAPER]) {
  const r = rng(seed), s = new Surface(0.7);
  let cx = 100, cy = 150;
  for (let i = 0; i < rings; i++) {
    cx += (r() - .5) * 2.2; cy += (r() - .5) * 2.2;
    s.drop(cx, cy, 8 + r() * 3, i === rings - 1 ? VER : colors[i % colors.length]);
  }
  const z = 90 + r() * 70, a = 10 + r() * 14, oy = (r() - .5) * 10;
  s.tine(0, 150 + oy, 0, z, a);
  const sx = 150 + r() * 70, sy = 150 + (r() - .5) * 40, ang = (r() < .5 ? -1 : 1) * (1.5 + r() * 2), c = 18 + r() * 26;
  s.swirl(sx, sy, ang, c);
  s.prune(0.01);
  return { s, p: `z${z.toFixed(0)} a${a.toFixed(0)} oy${oy.toFixed(0)} swirl(${sx.toFixed(0)},${sy.toFixed(0)}) ${ang.toFixed(1)} c${c.toFixed(0)}` };
}

if (import.meta.main) {
  let html = `<html><body style="margin:0;background:#ccc;display:grid;grid-template-columns:repeat(5,${S}px);gap:6px;padding:6px;font:11px sans-serif">`;
  for (let k = 0; k < 20; k++) {
    const { s, p } = gesture('g' + k);
    html += `<div style="background:${PAPER}"><svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${s.svg()}</svg><div style="padding:3px">g${k} ${p}</div></div>`;
  }
  fs.writeFileSync(out, html + '</body></html>');
}
