// Working study: separated lockup vs the mark as the word's L.
import { page, render, layout, F, metrics } from './lib.ts';
import { RK, rake } from './raking.ts';
const out = process.argv[2];
const f = F.funnel600(); const size = 120; const m = metrics(f, size);
const C = { win: '#ffc94d', light: '#ff8a3d', ink: '#f6f3ee', bg: '#0f0f10' };
const Cd = { win: '#f5a524', light: '#f26b1d', ink: '#17171a', bg: '#f8f7f4' };
const R = rake(RK.mark);
function separated(c: typeof C, hFactor: number, gapEm: number) {
  const w = layout(f, 'Longroom', size, -0.018);
  const target = (m.cap + Math.abs(m.desc)) * hFactor, s = target / (R.bb.y2 - R.bb.y1);
  const mw = (R.bb.x2 - R.bb.x1) * s, x = mw + gapEm * size;
  const top = -m.cap - (target - m.cap - Math.abs(m.desc)) / 2;
  return `<svg viewBox="-10 ${top - 10} ${x + w.width + 20} ${target + 20}" height="200"><g transform="translate(${-R.bb.x1 * s},${top - R.bb.y1 * s}) scale(${s})"><path d="${R.win}" fill="${c.win}"/><path d="${R.light}" fill="${c.light}"/></g><path transform="translate(${x},0)" d="${w.glyphs.map((g) => g.d).join('')}" fill="${c.ink}"/></svg>`;
}
function signature(c: typeof C, geom: any) {
  const w = layout(f, 'ongroom', size, -0.018);
  const Rg = rake(geom); const s = m.cap / geom.h;
  const lw = (Rg.bb.x2 - Rg.bb.x1) * s;
  const x = geom.w * s + size * 0.07;
  return `<svg viewBox="-10 ${-m.cap - 14} ${x + w.width + 20} ${m.cap + Math.abs(m.desc) * 1.6}" height="200"><g transform="scale(${s})"><path d="${Rg.win}" fill="${c.win}"/><path d="${Rg.light}" fill="${c.light}"/></g><path transform="translate(${x},0)" d="${w.glyphs.map((g) => g.d).join('')}" fill="${c.ink}"/></svg>`;
  void lw;
}
const sig1 = { w: 20, h: 60, gap: 5, k: 1.5, m: 0.22, s: 1.15 };
const sig2 = { w: 22, h: 60, gap: 6, k: 1.25, m: 0.3, s: 1.2 };
const cells = [separated(C, 1.15, 0.3), separated(Cd, 1.15, 0.3), separated(C, 1.4, 0.38), separated(Cd, 1.4, 0.38), signature(C, sig1), signature(Cd, sig1), signature(C, sig2), signature(Cd, sig2)];
const html = page(`<div class="g">${cells.map((c, i) => `<div style="background:${i % 2 ? Cd.bg : C.bg}">${c}</div>`).join('')}</div>`, `.g{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:20px}.g>div{display:flex;align-items:center;justify-content:center;height:260px}`);
await render(html, out, 1800, 1150, 1);
