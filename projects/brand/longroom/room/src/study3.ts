// Working study: final raking-light proportions, paper color options, small sizes, pixel favicon, the mark as an L.
import { RK, RC, rakeSvg, rake } from './raking.ts';
import { FAV16_RAKE, pixelSvg } from './pixel.ts';
import { page, render, layout, F, metrics } from './lib.ts';
const out = process.argv[2];
const L = RC.light, D = RC.dark;
const opts = [
  ['paper: ink window', L.ground, { win: L.win, light: L.light }],
  ['paper: sun + glow', L.ground, { win: L.sun, light: L.glow }],
  ['ink: sun + glow', D.ground, { win: D.sun, light: D.glow }],
  ['ink: pale + glow', D.ground, { win: '#fbf3e4', light: D.glow }],
] as const;
const big = opts.map(([n, g, c]) => `<div style="background:${g}" class="b">${rakeSvg(RK.mark, c, 260)}<div class="sz">${[48, 32].map((s) => rakeSvg(RK.mark, c, s, 0.02)).join('')}${[32, 24, 20].map((s) => rakeSvg(RK.small, c, s, 0.02)).join('')}</div><small>${n}</small></div>`).join('');
const fav = [D.ground, '#ffffff', '#202124'].map((bg) => `<div style="background:${bg}" class="f">
  ${pixelSvg(FAV16_RAKE, { ground: D.ground, W: D.sun, L: D.glow, radius: 3 }, 16)}
  ${pixelSvg(FAV16_RAKE, { ground: D.ground, W: D.sun, L: D.glow, radius: 3 }, 32)}
  ${pixelSvg(FAV16_RAKE, { ground: D.ground, W: D.sun, L: D.glow, radius: 3 }, 128)}
  ${pixelSvg(FAV16_RAKE, { W: L.win, L: L.glow }, 16)}${pixelSvg(FAV16_RAKE, { W: L.win, L: L.glow }, 128)}</div>`).join('');
// the mark as the L: window from baseline to cap height, light below the baseline
const f = F.funnel600(); const size = 120; const m = metrics(f, size);
const { glyphs, width } = layout(f, 'ongroom', size, -0.02);
const R = rake(RK.mark); const sc = m.cap / RK.mark.h;
const asL = (c: any, g: string) => `<div style="background:${g}" class="asl"><svg viewBox="-10 ${-m.cap - 14} ${width + 100} ${m.cap + 70}" height="190">
  <g transform="scale(${sc})"><path d="${R.win}" fill="${c.win}"/><path d="${R.light}" fill="${c.light}"/></g>
  <g transform="translate(${RK.mark.w * sc + 10},0)"><path d="${glyphs.map((x) => x.d).join('')}" fill="${g === D.ground ? D.text : L.text}"/></g></svg></div>`;
const html = page(`<div class="g">${big}</div><div class="g2">${fav}</div><div class="g3">${asL({ win: L.win, light: L.light }, L.ground)}${asL({ win: D.sun, light: D.glow }, D.ground)}</div>`, `
body{padding:24px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.b{padding:20px;display:flex;flex-direction:column;align-items:center;gap:16px}
.sz{display:flex;gap:16px;align-items:center}small{color:#888}
.g2{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}.f{display:flex;gap:16px;align-items:center;padding:16px}
.g3{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.asl{padding:30px}`);
await render(html, out, 1800, 1100, 1);
