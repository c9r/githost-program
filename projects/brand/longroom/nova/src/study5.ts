// Study 5: suminagashi. Several hands each lay down rings (ink, then clear
// water) in turn, at their own places, interleaved in time. Their rings meet
// and press into each other. Then the surface is breathed on: slow flows.
import { Surface, rng } from './marble.ts';
import fs from 'node:fs';

const out = process.argv[2] ?? 'study5.html';
const W = 1600, H = 800;

export function sumi(seed: string, o: { bg: string; ink: string; accent: string; hands?: number; rounds?: number; w?: number; h?: number; accentHand?: number }) {
  const w = o.w ?? W, h = o.h ?? H;
  const r = rng(seed), s = new Surface(2);
  const n = o.hands ?? 6, rounds = o.rounds ?? 34;
  const hands = Array.from({ length: n }, (_, i) => ({ x: w * (.12 + .76 * (i + r() * .6) / n), y: h * (.25 + .5 * r()), rad: 22 + r() * 14, live: Math.floor(r() * 10) }));
  for (let k = 0; k < rounds; k++) {
    for (const [i, hd] of hands.entries()) {
      if (k < hd.live || r() < .25) continue; // not every hand writes every round
      const ink = i === (o.accentHand ?? -1) ? o.accent : o.ink;
      s.drop(hd.x + (r() - .5) * 3, hd.y + (r() - .5) * 3, hd.rad * (.35 + r() * .7), ink);
      s.drop(hd.x + (r() - .5) * 3, hd.y + (r() - .5) * 3, hd.rad * (.9 + r() * .6), o.bg);
    }
  }
  // breath: long slow flows
  s.wave(0.15, 26, w * .9, r() * 6);
  s.tine(0, h * (.45 + r() * .1), 0, w * .12, h * .18);
  s.wave(Math.PI / 2 + .2, 18, h * 1.3, r() * 6);
  s.swirl(w * (.3 + r() * .4), h * (.3 + r() * .4), 1.1, h * .3);
  s.prune(0.02);
  return s;
}

if (import.meta.main) {
  const vs = [
    { bg: '#f3efe6', ink: '#121318', accent: '#2236e0', accentHand: 2 },
    { bg: '#0d0e14', ink: '#e9e4d8', accent: '#ff6a3d', accentHand: 3 },
  ];
  let html = `<html><body style="margin:0;background:#ccc">`;
  for (const v of vs) {
    const t0 = Date.now(); const s = sumi('longroom', v);
    console.log(Date.now() - t0, 'ms', s.inks.reduce((a, i) => a + i.pts.length, 0));
    html += `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block"><rect width="${W}" height="${H}" fill="${v.bg}"/>${s.svg()}</svg>`;
  }
  fs.writeFileSync(out, html + '</body></html>');
}
