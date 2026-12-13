// Raking light: a window, and the same window laid down across the floor as light.
// The light is an exact affine image of the window: x' = x + k·y, y' = m·y (window y is height above its sill).
export type Rake = { w: number; h: number; gap: number; k: number; m: number; dx?: number; s?: number };
type Pt = [number, number];
const K = 0.5523;

/** Window outline in local coords (y up from the sill), as move/line/cubic segments. */
function windowSegs(w: number, h: number): (['M' | 'L', Pt] | ['C', Pt, Pt, Pt])[] {
  const r = w / 2, s = h - r;
  return [
    ['M', [0, 0]], ['L', [w, 0]], ['L', [w, s]],
    ['C', [w, s + K * r], [r + K * r, h], [r, h]],
    ['C', [r - K * r, h], [0, s + K * r], [0, s]],
  ];
}
const fmt = (n: number) => +n.toFixed(2);
function pathOf(segs: ReturnType<typeof windowSegs>, f: (p: Pt) => Pt) {
  return segs.map((s) => s[0] + (s.slice(1) as Pt[]).map((p) => f(p).map(fmt).join(',')).join(' ')).join(' ') + 'Z';
}

/** Returns the two paths and their bounding box, with the window's sill at y=0 and its left edge at x=0. */
export function rake(r: Rake) {
  const segs = windowSegs(r.w, r.h);
  const win = pathOf(segs, ([x, y]) => [x, -y]);
  const ox = r.dx ?? 0, oy = r.gap;
  const sc = r.s ?? 1;
  const light = pathOf(segs, ([x, y]) => [ox + sc * (x + r.k * y), oy + sc * r.m * y]);
  // bbox: light's far point is the arch top (r.w/2, h) or the right edge; sample generously
  let x2 = r.w, y2 = oy;
  for (let t = 0; t <= 1.0001; t += 0.01) {
    const a = Math.PI * t, x = r.w / 2 + (r.w / 2) * Math.cos(a), y = r.h - r.w / 2 + (r.w / 2) * Math.sin(a);
    x2 = Math.max(x2, ox + (r.s ?? 1) * (x + r.k * y)); y2 = Math.max(y2, oy + (r.s ?? 1) * r.m * y);
  }
  return { win, light, bb: { x1: Math.min(0, ox), y1: -r.h, x2, y2 } };
}

/** An <svg> of the mark fitted in a square (or given box) with padding as a fraction. */
export function rakeSvg(r: Rake, c: { win: string; light: string }, size: number | string = 100, pad = 0.08, square = true) {
  const { win, light, bb } = rake(r);
  let w = bb.x2 - bb.x1, h = bb.y2 - bb.y1;
  let vx = bb.x1, vy = bb.y1;
  if (square) { const s = Math.max(w, h); vx -= (s - w) / 2; vy -= (s - h) / 2; w = h = s; }
  const p = Math.max(w, h) * pad;
  const vb = `${fmt(vx - p)} ${fmt(vy - p)} ${fmt(w + 2 * p)} ${fmt(h + 2 * p)}`;
  const sz = typeof size === 'number' ? `width="${size}" height="${size * (square ? 1 : (h + 2 * p) / (w + 2 * p))}"` : size;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${sz}><path d="${win}" fill="${c.win}"/><path d="${light}" fill="${c.light}"/></svg>`;
}

// The working parameters (units: the window is 20 wide).
export const RK: Record<string, Rake> = {
  mark: { w: 24, h: 60, gap: 7, k: 1.1, m: 0.48, s: 1.25 },
  small: { w: 26, h: 54, gap: 8, k: 0.95, m: 0.58, s: 1.15 },
};

export const RC = {
  light: { ground: '#f8f7f4', win: '#17171a', light: '#ff7a2e', sun: '#f5a524', glow: '#f26b1d', text: '#17171a', sub: '#55524d', rule: '#e6e3dc' },
  dark: { ground: '#0f0f10', win: '#ffc94d', light: '#ff8a3d', sun: '#ffc94d', glow: '#ff8a3d', text: '#f6f3ee', sub: '#a9a49c', rule: '#26252a' },
};
