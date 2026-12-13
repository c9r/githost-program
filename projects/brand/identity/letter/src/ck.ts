import CanvasKitInit from 'canvaskit-wasm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const CK = await CanvasKitInit({ locateFile: (f) => require.resolve('canvaskit-wasm/bin/' + f, { paths: [process.env.TMPDIR + '/tools'] }) });
const P = (d) => CK.Path.MakeFromSVGString(d);
export const fill = (d, evenodd = false) => { const p = P(d); if (evenodd) p.setFillType(CK.FillType.EvenOdd); return p._makeSimplified(); };
export const stroke = (d, w, cap = 'butt', join = 'round') => P(d).makeStroked({ width: w, cap: { butt: CK.StrokeCap.Butt, round: CK.StrokeCap.Round, square: CK.StrokeCap.Square }[cap], join: { round: CK.StrokeJoin.Round, miter: CK.StrokeJoin.Miter, bevel: CK.StrokeJoin.Bevel }[join], precision: 4 })._makeSimplified();
const op = (a, b, o) => CK.Path.MakeFromOp(a, b, o);
export const union = (...ps) => ps.reduce((a, b) => op(a, b, CK.PathOp.Union));
export const minus = (a, ...bs) => bs.reduce((r, b) => op(r, b, CK.PathOp.Difference), a);
export const inter = (a, b) => op(a, b, CK.PathOp.Intersect);
export const svgd = (p) => p._makeSimplified().toSVGString().replace(/(\d+\.\d{2})\d+/g, '$1');
// affine: [a,b,c,d,e,f] x'=a x + c y + e ; y' = b x + d y + f
export const xf = (p, [a, b, c, d, e, f]) => { const str = p.toSVGString(); let k = 0, x0 = 0; const out = str.replace(/-?\d*\.?\d+(e-?\d+)?/g, (m) => { const v = +m; if (k++ % 2 === 0) { x0 = v; return '\u0001'; } const y = v; return `${a * x0 + c * y + e} ${b * x0 + d * y + f}`; }).replace(/\u0001\s*/g, ''); const q = CK.Path.MakeFromSVGString(out); q.setFillType(p.getFillType()); return q; };
export const T = (dx, dy) => [1, 0, 0, 1, dx, dy];
export const bounds = (p) => p.computeTightBounds();
export const squircle = (cx, cy, a, b, n = 3.2, steps = 120) => { let d = ''; for (let i = 0; i < steps; i++) { const t = (i / steps) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); const x = cx + a * Math.sign(c) * Math.abs(c) ** (2 / n), y = cy + b * Math.sign(s) * Math.abs(s) ** (2 / n); d += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); } return d + 'Z'; };
export const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
export const rect = (x, y, w, h) => `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
