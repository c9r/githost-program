// One drop on a window, and the figure of light it throws on the floor, lr-quill.
// A drop is a small lens that isn't quite round. Near its focus the light draws
// an umbilic: a bright curved star with cusps, laced with fringes.
// usage: node drop.ts <out.ppm> <size> <depth> <c> <k> [e] [rot]
import { trace, develop, ppm, hex, type Grad } from './caustic.ts';

// Height of the drop: a dome of radius R, with a three-fold (k) and a
// two-fold (e) wobble that a pinned, sagging drop really has.
export function dropGrad(cx: number, cy: number, R: number, c: number, k: number, e = 0, rot = 0): Grad {
  const cr = Math.cos(rot), sr = Math.sin(rot);
  return (X, Y) => {
    const x0 = (X - cx) / R, y0 = (Y - cy) / R;
    const x = x0 * cr + y0 * sr, y = -x0 * sr + y0 * cr;
    const r2 = x * x + y * y;
    if (r2 >= 1) return [0, 0];
    // h = -c r^2/2 + k (x^3 - 3 x y^2) + e (x^2 - y^2)/2, faded at the rim by (1 - r2)^2
    const h = -c * r2 / 2 + k * (x * x * x - 3 * x * y * y) + e * (x * x - y * y) / 2;
    const hx = -c * x + k * (3 * x * x - 3 * y * y) + e * x, hy = -c * y + k * (-6 * x * y) - e * y;
    const w = 1, wx = 0, wy = 0; // a clean lens; the shadow of its rim is real
    // a dome converges: rays move inward by D * slope, so the focus is at D = R / c
    const gx = -(hx * w + h * wx) * 1, gy = -(hy * w + h * wy) * 1;
    return [gx * cr - gy * sr, gx * sr + gy * cr];
  };
}

if (import.meta.main) {
  const [out, size = '600', near = '1', c = '1', k = '0.3', e = '0', rot = '0', R = '200', shade = '#6f6a62', floor = '#cfc8ba', light = '#fffdf7'] = process.argv.slice(2);
  const S = +size; const Z = +(process.env.ZOOM ?? 1);
  const g0 = dropGrad(0, 0, +R, +c, +k, +e, +rot);
  // ZOOM magnifies the floor: trace a small patch of it at S pixels
  const g: typeof g0 = (x, y) => { const [a, b] = g0((x - S / 2) / Z, (y - S / 2) / Z); return [a * Z, b * Z]; };
  const buf = trace(g, S, S, (+near * +R) / +c, { ss: 4, disp: 0.03, pad: 0 } as never);
  ppm(out, S, S, develop(buf, S, S, hex(shade), hex(floor), hex(light), 0.2, 1.4));
}
