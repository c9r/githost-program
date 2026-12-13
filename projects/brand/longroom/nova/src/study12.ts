// Study 12: the tile: a swatch of the surface, one hand lit, pressed by neighbours at the edges.
import { field, C, type Hand } from './field.ts';
import { rng } from './marble.ts';
import fs from 'node:fs';

export function tile(seed: string, rounds = 9, lit = C.vermilion, other = C.bone, bg = C.night, drift = 7) {
  const r = rng(seed + '/t');
  const da = r() * 6.28;
  const hands: Hand[] = [{ x: 150 - Math.cos(da) * drift * rounds / 2, y: 150 - Math.sin(da) * drift * rounds / 2, R: 92, ink: lit, drift: [Math.cos(da) * drift, Math.sin(da) * drift] }];
  const n = 3 + Math.floor(r() * 2), a0 = r() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = a0 + i * 6.28 / n + (r() - .5) * .7, d = 150 + r() * 25;
    hands.push({ x: 150 + Math.cos(a) * d, y: 150 + Math.sin(a) * d, R: 85 + r() * 25, ink: other, start: Math.floor(r() * 3) });
  }
  return field(seed, hands, rounds, bg, (s, r) => { s.wave(r() * 3, 5, 280, r() * 6); }, { seg: 0.7, thin: [.6, 1.1] });
}
if (import.meta.main) {
  let html = `<html><body style="margin:0;background:#2a2a2e;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:14px;font:11px sans-serif;color:#888">`;
  for (let k = 0; k < 8; k++) {
    const svg = `<rect x="0" y="0" width="300" height="300" fill="${C.night}"/>` + tile('t' + k).svg();
    html += `<div>${[200, 64, 32].map(z => `<svg viewBox="45 45 210 210" width="${z}" height="${z}" style="margin-right:12px;border-radius:${z * .22}px">${svg}</svg>`).join('')}<div>t${k}</div></div>`;
  }
  fs.writeFileSync(process.argv[2], html + '</body></html>');
}
