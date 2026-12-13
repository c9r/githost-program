// Marbling, exactly: every operation is a closed-form map of the plane
// (after Aubrey Jaffer's "Mathematical Marbling"). A drop pushes all earlier
// ink outward and erases none of it; a tine drags the surface along a line.
// Ink is kept as closed polygons and painted oldest first, which is exact,
// because each map is a bijection and each new drop lies on top.

export type P = [number, number];
export interface Ink { pts: P[]; fill: string; id?: string; }

export class Surface {
  inks: Ink[] = [];
  maxSeg: number;
  constructor(maxSeg = 1.5) { this.maxSeg = maxSeg; }

  // Subdivide long edges first, so the curve stays smooth after a map.
  private refine() {
    const m = this.maxSeg;
    for (const ink of this.inks) {
      const out: P[] = [];
      const n = ink.pts.length;
      for (let i = 0; i < n; i++) {
        const a = ink.pts[i], b = ink.pts[(i + 1) % n];
        out.push(a);
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d > m) {
          const k = Math.ceil(d / m);
          for (let j = 1; j < k; j++) out.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
        }
      }
      ink.pts = out;
    }
  }

  // Prune points that sit nearly on a line (keeps the polygons light).
  prune(eps = 0.02) {
    for (const ink of this.inks) {
      const p = ink.pts; if (p.length < 64) continue;
      const out: P[] = [p[0]];
      for (let i = 1; i < p.length - 1; i++) {
        const a = out[out.length - 1], b = p[i], c = p[i + 1];
        const cross = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
        if (len > this.maxSeg * 0.9 || cross / (len || 1) > eps) out.push(b);
      }
      out.push(p[p.length - 1]);
      ink.pts = out;
    }
  }

  map(f: (p: P) => P) { this.refine(); for (const ink of this.inks) ink.pts = ink.pts.map(f); }

  drop(cx: number, cy: number, r: number, fill: string, id?: string) {
    const r2 = r * r;
    this.map(([x, y]) => {
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      const s = Math.sqrt(1 + r2 / (d2 || 1e-9));
      return [cx + dx * s, cy + dy * s];
    });
    const n = Math.max(48, Math.ceil(2 * Math.PI * r / this.maxSeg));
    const pts: P[] = [];
    for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    this.inks.push({ pts, fill, id });
  }

  // A straight tine through (bx,by) along angle th: shift z, falloff width a.
  tine(bx: number, by: number, th: number, z: number, a: number) {
    const mx = Math.cos(th), my = Math.sin(th);
    this.map(([x, y]) => {
      const d = Math.abs((x - bx) * -my + (y - by) * mx);
      const s = z * a / (d + a);
      return [x + s * mx, y + s * my];
    });
  }

  // A tine that falls off exponentially (sharper feathering).
  tineExp(bx: number, by: number, th: number, z: number, c: number) {
    const mx = Math.cos(th), my = Math.sin(th), u = Math.pow(0.5, 1 / c);
    this.map(([x, y]) => {
      const d = Math.abs((x - bx) * -my + (y - by) * mx);
      const s = z * Math.pow(u, d);
      return [x + s * mx, y + s * my];
    });
  }

  // A comb: tines every `gap`, alternate directions optional.
  comb(th: number, gap: number, z: number, a: number, span: [number, number], alt = false, off = 0) {
    const nx = -Math.sin(th), ny = Math.cos(th);
    let k = 0;
    for (let t = span[0] + off; t <= span[1]; t += gap, k++) {
      this.tineExp(nx * t, ny * t, th, alt && k % 2 ? -z : z, a);
    }
  }

  // A vortex: rotate around a center, strongest at radius 0, falling off.
  swirl(cx: number, cy: number, ang: number, c: number) {
    this.map(([x, y]) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      const t = ang * Math.exp(-d / c);
      const co = Math.cos(t), si = Math.sin(t);
      return [cx + dx * co - dy * si, cy + dx * si + dy * co];
    });
  }

  // A wavy tine: the line itself undulates (the "bouquet" and wave stones).
  wave(th: number, amp: number, len: number, phase = 0) {
    const mx = Math.cos(th), my = Math.sin(th), nx = -my, ny = mx;
    this.map(([x, y]) => {
      const along = x * mx + y * my;
      const s = amp * Math.sin(2 * Math.PI * along / len + phase);
      return [x + s * nx, y + s * ny];
    });
  }

  svg(opts: { only?: string; scale?: number; fill?: (f: string) => string } = {}) {
    const k = opts.scale ?? 1, fx = opts.fill ?? (f => f);
    return this.inks.filter(i => !opts.only || i.id === opts.only).map(i => `<path fill="${fx(i.fill)}" d="M${i.pts.map(p => (p[0] * k).toFixed(2) + ' ' + (p[1] * k).toFixed(2)).join('L')}Z"/>`).join('');
  }
}

// Deterministic randomness from a string (a program's name, a hash).
export function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
