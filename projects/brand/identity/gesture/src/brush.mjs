// brush(d, widthFn, opts): turn an absolute M/L/C/S path into a filled outline with variable width.
// widthFn(t) in viewBox units, t in [0,1] along arc length. Caps: 'round' | 'butt' per end.
function parse(d) {
  const tok = d.match(/[MLCS]|-?\d*\.?\d+(?:e-?\d+)?/gi); const segs = []; let i = 0, cmd, p = [0, 0], start, lastCtrl;
  const num = () => +tok[i++];
  while (i < tok.length) {
    if (/[MLCS]/i.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') { p = [num(), num()]; start = p; lastCtrl = null; cmd = 'L'; continue; }
    if (cmd === 'L') { const q = [num(), num()]; segs.push([p, p, q, q]); p = q; lastCtrl = null; }
    else if (cmd === 'C') { const c1 = [num(), num()], c2 = [num(), num()], q = [num(), num()]; segs.push([p, c1, c2, q]); lastCtrl = c2; p = q; }
    else if (cmd === 'S') { const c1 = lastCtrl ? [2 * p[0] - lastCtrl[0], 2 * p[1] - lastCtrl[1]] : p; const c2 = [num(), num()], q = [num(), num()]; segs.push([p, c1, c2, q]); lastCtrl = c2; p = q; }
  }
  return segs;
}
const bez = ([a, b, c, d], t) => { const m = 1 - t; return [0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]); };
export function sample(d, n = 400) {
  const segs = parse(d); const pts = [];
  segs.forEach((s, si) => { for (let j = 0; j < n / segs.length; j++) pts.push(bez(s, j / (n / segs.length))); });
  pts.push(segs.at(-1)[3]);
  // arc length param
  const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  return pts.map((p, k) => ({ p, t: L[k] / L.at(-1) })).filter((q, k, a) => k === 0 || Math.hypot(q.p[0] - a[k - 1].p[0], q.p[1] - a[k - 1].p[1]) > 1e-4);
}
const f = x => +x.toFixed(2);
export function brush(d, w, { caps = ['round', 'round'], n = 400 } = {}) {
  const pts = sample(d, n); const left = [], right = [];
  pts.forEach((q, k) => {
    const a = pts[Math.max(0, k - 1)].p, b = pts[Math.min(pts.length - 1, k + 1)].p;
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const h = w(q.t) / 2; left.push([q.p[0] - dy * h, q.p[1] + dx * h]); right.push([q.p[0] + dy * h, q.p[1] - dx * h]);
  });
  const P = pts => pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L');
  let out = `M${P(left)} L${P(right.reverse())} Z`;
  const cap = (q, r) => r > 0.2 ? ` M${f(q[0] - r)} ${f(q[1])} a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z` : '';
  if (caps[0] === 'round') out += cap(pts[0].p, w(0) / 2);
  if (caps[1] === 'round') out += cap(pts.at(-1).p, w(1) / 2);
  return out;
}
// width profiles
export const swell = (a, b, peak = .5) => t => a + (b - a) * Math.sin(Math.PI * Math.min(1, t < peak ? t / peak / 2 : .5 + (t - peak) / (1 - peak) / 2));
export const taper = (a, b) => t => a + (b - a) * t;
export const ease = (a, b) => t => a + (b - a) * (t * t * (3 - 2 * t));
export const B = (d, w, o) => `<path d="${brush(d, w, o)}" fill="currentColor" fill-rule="nonzero"/>`;
