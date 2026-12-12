// pen: final-drawing version of the brush. Variable width x broad-nib stress, Bezier-fitted outline,
// optional t-range (for over/under crossings). Absolute M/L/C/S paths.
import { sample } from './brush.mjs';
const f = x => +x.toFixed(2);
// Catmull-Rom through points -> cubic Bezier string (no leading M)
function cr(pts, tension = 1) {
  let s = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6 * tension, p1[1] + (p2[1] - p0[1]) / 6 * tension];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6 * tension, p2[1] - (p3[1] - p1[1]) / 6 * tension];
    s += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return s;
}
const decimate = (pts, step) => { const out = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc >= step || i === pts.length - 1) { out.push(pts[i]); acc = 0; } } return out; };
export function centerline(d, range = [0, 1]) { return sample(d, 1200).filter(q => q.t >= range[0] && q.t <= range[1]); }
export function outline(d, w, { caps = ['round', 'round'], nib = null, range = [0, 1], step = 3 } = {}) {
  const pts = centerline(d, range); const L = [], Rt = []; const widths = [];
  pts.forEach((q, k) => {
    const a = pts[Math.max(0, k - 1)].p, b = pts[Math.min(pts.length - 1, k + 1)].p;
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    let width = w(q.t);
    if (nib) { const th = Math.atan2(dy, dx); width *= nib.min + (1 - nib.min) * Math.sin(th - nib.angle * Math.PI / 180) ** 2; }
    widths.push(width); const h = width / 2;
    L.push([q.p[0] - dy * h, q.p[1] + dx * h]); Rt.push([q.p[0] + dy * h, q.p[1] - dx * h]);
  });
  const l = decimate(L, step), r = decimate(Rt.reverse(), step);
  const start = pts[0].p, end = pts.at(-1).p, w0 = widths[0] / 2, w1 = widths.at(-1) / 2;
  const arc = (r0, to) => ` A${f(r0)} ${f(r0)} 0 0 0 ${f(to[0])} ${f(to[1])}`;
  let s = `M${f(l[0][0])} ${f(l[0][1])}` + cr(l);
  s += caps[1] === 'round' ? arc(w1, r[0]) : ` L${f(r[0][0])} ${f(r[0][1])}`;
  s += cr(r);
  s += caps[0] === 'round' ? arc(w0, l[0]) + ' Z' : ' Z';
  return { d: s, pts, widths };
}
// stroke a raw centerline window as a plain polyline (for knockout masks)
export function knock(d, range, w, gap) {
  const { pts, widths } = outline(d, w, { range });
  const W = Math.max(...widths) + gap * 2;
  return `<polyline points="${pts.filter((_, i) => i % 3 === 0).map(q => f(q.p[0]) + ',' + f(q.p[1])).join(' ')}" fill="none" stroke="black" stroke-width="${f(W)}" stroke-linecap="butt" stroke-linejoin="round"/>`;
}
