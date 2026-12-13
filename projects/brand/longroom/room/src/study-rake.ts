// Working study (not a board): proportion variants of the raking-light mark at large and small sizes.
import { RK, RC, rakeSvg } from './raking.ts';
import { page, render } from './lib.ts';

const out = process.argv[2];
const L = RC.light, D = RC.dark;
const row = (name: string) => {
  const r = RK[name];
  return `<div class="v"><b>${name}</b> <small>k ${r.k} · m ${r.m} · h ${r.h} · gap ${r.gap}</small>
  <div class="pair"><div style="background:${L.ground}">${rakeSvg(r, L, 220)}</div><div style="background:${D.ground}">${rakeSvg(r, D, 220)}</div></div>
  <div class="pair sm"><div style="background:${L.ground}">${[64, 32, 24, 16].map((s) => rakeSvg(r, L, s, 0.04)).join('')}</div>
  <div style="background:${D.ground}">${[64, 32, 24, 16].map((s) => rakeSvg(r, D, s, 0.04)).join('')}</div></div></div>`;
};
const html = page(`<div class="g">${Object.keys(RK).map(row).join('')}</div>`, `
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding:30px}
.v b{font-size:18px}.v small{color:#777}
.pair{display:grid;grid-template-columns:1fr 1fr;margin-top:6px}
.pair>div{display:flex;align-items:center;justify-content:center;height:250px;gap:14px}
.pair.sm>div{height:90px}`);
await render(html, out, 1800, 760, 1);
