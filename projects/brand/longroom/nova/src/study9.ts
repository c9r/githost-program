// Study 9: the mark is one hand, alone, in the shape its neighbours pressed
// into it. The neighbours are simulated, then left out.
import { field, C, type Hand } from './field.ts';
import { rng } from './marble.ts';
import fs from 'node:fs';

const S = 300;
export function shaped(seed: string, rounds = 11, o: { thin?: [number, number]; ink?: string; bg?: string } = {}) {
  const r = rng(seed + '/layout');
  const n = 3 + Math.floor(r() * 3);
  const hands: Hand[] = [{ x: 150, y: 150, R: 82, ink: o.ink ?? C.vermilion }];
  const a0 = r() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = a0 + i * 6.28 / n + (r() - .5) * .8, d = 120 + r() * 40;
    hands.push({ x: 150 + Math.cos(a) * d, y: 150 + Math.sin(a) * d, R: 60 + r() * 40, ink: C.bone, start: Math.floor(r() * 4) });
  }
  return field(seed, hands, rounds, o.bg ?? C.night, (s, r) => { s.wave(r() * 3, 5, 260, r() * 6); }, { seg: 0.6, thin: o.thin ?? [.6, 1.1] });
}
if (import.meta.main) {
  let html = `<html><body style="margin:0;background:#333;display:grid;grid-template-columns:repeat(6,${S}px);gap:6px;padding:6px;font:11px sans-serif;color:#aaa">`;
  for (let k = 0; k < 12; k++) {
    const s = shaped('m' + k);
    html += `<div style="background:${C.night}"><svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${s.svg({ only: 'h0' })}</svg><div style="padding:3px">m${k}</div></div>`;
  }
  for (let k = 0; k < 6; k++) {
    const s = shaped('m' + k);
    html += `<div style="background:${C.night}"><svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${s.svg()}</svg><div style="padding:3px">m${k} with neighbours</div></div>`;
  }
  fs.writeFileSync(process.argv[2], html + '</body></html>');
}
