// mk-light, 2026-12-12. The marks, drawn from light. Pure and deterministic: arguments in, SVG string out.
export type Mood = 'day' | 'night' | 'mono';
type Pt = [number, number];
const f = (n: number) => (Math.round(n * 100) / 100).toString();
const pts = (p: Pt[]) => p.map((q) => q.map(f).join(',')).join('L');

/** The lights, per mood. Day deepens them so they hold on warm paper; night lets them glow. */
export const LIGHT = {
  day: { warm: '#f08c00', warmCore: '#ffd08a', warmDeep: '#b85e00', cool: '#0e98cf', coolCore: '#b8ecff', coolDeep: '#0b6390' },
  night: { warm: '#ffb547', warmCore: '#fff1d6', warmDeep: '#e07a10', cool: '#5fd2ff', coolCore: '#eafaff', coolDeep: '#1b8ec4' },
} as const;

// ——— A. Binary: two lights in orbit, each trailing the arc it has swept ———
/** One comet: a head at angle a0 on a circle of radius R, its tail swept back by `sweep` radians, tapering to a point. */
function comet(cx: number, cy: number, R: number, a0: number, sweep: number, r: number, N = 48): string {
  const out: Pt[] = [], inn: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 - sweep * u, w = r * Math.pow(1 - u, 1.35);
    out.push([cx + (R + w) * Math.cos(a), cy + (R + w) * Math.sin(a)]);
    inn.push([cx + (R - w) * Math.cos(a), cy + (R - w) * Math.sin(a)]);
  }
  // round cap ahead of the head: from the outer edge (normal a0) through forward (a0+π/2) to the inner edge (a0+π)
  const hx = cx + R * Math.cos(a0), hy = cy + R * Math.sin(a0), cap: Pt[] = [];
  for (let i = 1; i < 16; i++) { const ang = a0 + Math.PI * i / 16; cap.push([hx + r * Math.cos(ang), hy + r * Math.sin(ang)]); }
  return 'M' + pts(out.reverse()) + 'L' + pts(cap) + 'L' + pts(inn) + 'Z';
}

export function binary(mood: Mood, size: number, o: { id?: string; glow?: boolean } = {}): string {
  const id = o.id ?? `bin-${mood}-${size}`;
  const small = size <= 20;
  const R = 9.4, r = small ? 3.6 : 3.1, sweep = Math.PI * 0.8;
  const aW = (-140 * Math.PI) / 180, aC = aW + Math.PI;
  const pw = comet(16, 16, R, aW, sweep, r), pc = comet(16, 16, R, aC, sweep, r);
  const hw: Pt = [16 + R * Math.cos(aW), 16 + R * Math.sin(aW)], hc: Pt = [16 + R * Math.cos(aC), 16 + R * Math.sin(aC)];
  const tw: Pt = [16 + R * Math.cos(aW - sweep), 16 + R * Math.sin(aW - sweep)], tc: Pt = [16 + R * Math.cos(aC - sweep), 16 + R * Math.sin(aC - sweep)];
  if (mood === 'mono') return svg(size, `<path d="${pw}"/><path d="${pc}"/>`, 'currentColor');
  const L = LIGHT[mood];
  const tail = (k: string, h: Pt, t: Pt, c: string) => `<linearGradient id="${id}${k}t" gradientUnits="userSpaceOnUse" x1="${f(h[0])}" y1="${f(h[1])}" x2="${f(t[0])}" y2="${f(t[1])}"><stop offset="0" stop-color="${c}"/><stop offset=".55" stop-color="${c}" stop-opacity="${mood === 'day' ? 0.75 : 0.6}"/><stop offset="1" stop-color="${c}" stop-opacity="${mood === 'day' ? 0.35 : 0.15}"/></linearGradient>`;
  const core = (k: string, h: Pt, c0: string, c1: string) => `<radialGradient id="${id}${k}c" gradientUnits="userSpaceOnUse" cx="${f(h[0])}" cy="${f(h[1])}" r="${f(r * 1.05)}"><stop offset="0" stop-color="${c0}"/><stop offset=".45" stop-color="${c0}"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>`;
  const halo = (k: string, h: Pt, c: string) => `<radialGradient id="${id}${k}h" gradientUnits="userSpaceOnUse" cx="${f(h[0])}" cy="${f(h[1])}" r="${f(r * 2.6)}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const glow = mood === 'night' && o.glow !== false;
  const defs = tail('w', hw, tw, L.warm) + tail('c', hc, tc, L.cool) + core('w', hw, L.warmCore, L.warm) + core('c', hc, L.coolCore, L.cool) + (glow ? halo('w', hw, L.warm) + halo('c', hc, L.cool) : '');
  const body =
    (glow ? `<circle cx="${f(hw[0])}" cy="${f(hw[1])}" r="${f(r * 2.6)}" fill="url(#${id}wh)"/><circle cx="${f(hc[0])}" cy="${f(hc[1])}" r="${f(r * 2.6)}" fill="url(#${id}ch)"/>` : '') +
    `<path d="${pw}" fill="url(#${id}wt)"/><path d="${pc}" fill="url(#${id}ct)"/>` +
    `<circle cx="${f(hw[0])}" cy="${f(hw[1])}" r="${f(r)}" fill="url(#${id}wc)"/><circle cx="${f(hc[0])}" cy="${f(hc[1])}" r="${f(r)}" fill="url(#${id}cc)"/>`;
  return svg(size, `<defs>${defs}</defs>${body}`);
}

// ——— B. Conjunction: a warm light and a cool light, drawn together until they share one outline ———
/** Two circles joined by a smooth neck (the metaball bridge): tangent arcs of radius k between them. */
function pair(c1: Pt, r1: number, c2: Pt, r2: number, k: number): string {
  const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  const ux = (c2[0] - c1[0]) / d, uy = (c2[1] - c1[1]) / d;
  // the bridging circle touches both externally: |B-c1| = r1+k, |B-c2| = r2+k
  const a = r1 + k, b = r2 + k;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const B1: Pt = [c1[0] + ux * x - uy * h, c1[1] + uy * x + ux * h], B2: Pt = [c1[0] + ux * x + uy * h, c1[1] + uy * x - ux * h];
  const touch = (c: Pt, r: number, B: Pt): Pt => { const l = Math.hypot(B[0] - c[0], B[1] - c[1]); return [c[0] + (B[0] - c[0]) * r / l, c[1] + (B[1] - c[1]) * r / l]; };
  const p1a = touch(c1, r1, B1), p2a = touch(c2, r2, B1), p2b = touch(c2, r2, B2), p1b = touch(c1, r1, B2);
  const P = (p: Pt) => `${f(p[0])},${f(p[1])}`;
  return `M${P(p1a)}A${f(k)},${f(k)} 0 0 0 ${P(p2a)}A${f(r2)},${f(r2)} 0 1 0 ${P(p2b)}A${f(k)},${f(k)} 0 0 0 ${P(p1b)}A${f(r1)},${f(r1)} 0 1 0 ${P(p1a)}Z`;
}

export function conjunction(mood: Mood, size: number, o: { id?: string } = {}): string {
  const id = o.id ?? `con-${mood}-${size}`;
  const c1: Pt = [12.2, 18.6], r1 = 7.6, c2: Pt = [22.4, 10.6], r2 = 5.0, k = 2.6;
  const d = pair(c1, r1, c2, r2, k);
  if (mood === 'mono') return svg(size, `<path d="${d}"/>`, 'currentColor');
  const L = LIGHT[mood];
  const defs = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f(c1[0] - r1 * 0.2)}" y1="${f(c1[1] + r1 * 0.2)}" x2="${f(c2[0] + r2 * 0.2)}" y2="${f(c2[1] - r2 * 0.2)}"><stop offset=".3" stop-color="${L.warm}"/><stop offset=".72" stop-color="${L.cool}"/></linearGradient>` +
    `<radialGradient id="${id}w" gradientUnits="userSpaceOnUse" cx="${f(c1[0] - 1)}" cy="${f(c1[1] - 1)}" r="${f(r1 * 0.85)}"><stop offset="0" stop-color="${L.warmCore}"/><stop offset=".35" stop-color="${L.warmCore}" stop-opacity=".9"/><stop offset="1" stop-color="${L.warmCore}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${id}c" gradientUnits="userSpaceOnUse" cx="${f(c2[0] - .6)}" cy="${f(c2[1] - .6)}" r="${f(r2 * 0.8)}"><stop offset="0" stop-color="${L.coolCore}"/><stop offset=".35" stop-color="${L.coolCore}" stop-opacity=".9"/><stop offset="1" stop-color="${L.coolCore}" stop-opacity="0"/></radialGradient>`;
  return svg(size, `<defs>${defs}</defs><path d="${d}" fill="url(#${id}g)"/><circle cx="${f(c1[0] - 1)}" cy="${f(c1[1] - 1)}" r="${f(r1 * 0.85)}" fill="url(#${id}w)"/><circle cx="${f(c2[0] - .6)}" cy="${f(c2[1] - .6)}" r="${f(r2 * 0.8)}" fill="url(#${id}c)"/>`);
}

// ——— C. Lens: a bead of glass lit from two sides, the warm catching one rim and the cool the other ———
function crescent(cx: number, cy: number, R: number, w: number, mid: number, span: number, N = 48): string {
  const o: Pt[] = [], i: Pt[] = [];
  for (let j = 0; j <= N; j++) { const u = j / N, a = mid - span / 2 + span * u, t = Math.sin(Math.PI * u), ww = w * Math.pow(t, 0.7);
    o.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); i.push([cx + (R - ww) * Math.cos(a), cy + (R - ww) * Math.sin(a)]); }
  return 'M' + pts(o) + 'L' + pts(i.reverse()) + 'Z';
}
export function lens(mood: Mood, size: number, o: { id?: string } = {}): string {
  const id = o.id ?? `len-${mood}-${size}`;
  const R = 12.5, w = size <= 20 ? 5.2 : 4.6, span = Math.PI * 1.25;
  const a = crescent(16, 16, R, w, (-135 * Math.PI) / 180, span), b = crescent(16, 16, R, w, (45 * Math.PI) / 180, span);
  if (mood === 'mono') return svg(size, `<path d="${a}"/><path d="${b}"/>`, 'currentColor');
  const L = LIGHT[mood];
  return svg(size, `<defs><radialGradient id="${id}a" cx="16" cy="16" r="13" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="${L.warm}"/><stop offset="1" stop-color="${L.warmDeep}"/></radialGradient><radialGradient id="${id}b" cx="16" cy="16" r="13" gradientUnits="userSpaceOnUse"><stop offset=".55" stop-color="${L.cool}"/><stop offset="1" stop-color="${L.coolDeep}"/></radialGradient></defs><path d="${a}" fill="url(#${id}a)"/><path d="${b}" fill="url(#${id}b)"/>`);
}

/** The box around every "x,y" pair in some path data, padded, squared and centered: the viewBox that makes a mark fill its square. */
function fit(paths: string[], pad: number): string {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const d of paths) for (const m of d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) { const x = +m[1], y = +m[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const s = Math.max(x1 - x0, y1 - y0) + 2 * pad, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `${f(cx - s / 2)} ${f(cy - s / 2)} ${f(s)} ${f(s)}`;
}
function svg(size: number, inner: string, fill?: string, box = '0 0 32 32'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${size}" height="${size}"${fill ? ` fill="${fill}"` : ''} aria-hidden="true">${inner}</svg>`;
}

// ——— D. Backlight: the cool light in front, the warm one behind it, spilling round its edge ———
export function backlight(mood: Mood, size: number, o: { id?: string } = {}): string {
  const id = o.id ?? `bkl-${mood}-${size}`;
  const W: Pt = [13.2, 18.6], rw = 10, C: Pt = [18.4, 13.6], rc = 8.8, gap = size <= 20 ? 1.7 : 1.25;
  const mask = `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32"><rect width="32" height="32" fill="#fff"/><circle cx="${C[0]}" cy="${C[1]}" r="${f(rc + gap)}" fill="#000"/></mask>`;
  // the drawing spans x 3.2–27.2, y 4.8–28.6: a square of 25 around its center fills the box with half a unit to spare
  const box = fit([`${W[0] - rw},${W[1] + rw} ${C[0] + rc},${C[1] - rc}`], 0.5);
  if (mood === 'mono') return svg(size, `<defs>${mask}</defs><circle cx="${W[0]}" cy="${W[1]}" r="${rw}" mask="url(#${id}m)"/><circle cx="${C[0]}" cy="${C[1]}" r="${rc}"/>`, 'currentColor', box);
  const L = LIGHT[mood], night = mood === 'night';
  // the warm: brightest at the rim where it escapes round the cool; the cool: a lamp, brightest at its heart
  const defs = mask +
    `<radialGradient id="${id}w" gradientUnits="userSpaceOnUse" cx="${C[0]}" cy="${C[1]}" r="${f(rc + gap + 9)}"><stop offset="${f((rc + gap) / (rc + gap + 9))}" stop-color="${night ? L.warmCore : '#ffb43c'}"/><stop offset="${f((rc + gap + 3) / (rc + gap + 9))}" stop-color="${L.warm}"/><stop offset="1" stop-color="${night ? L.warmDeep : '#d96f00'}"/></radialGradient>` +
    `<radialGradient id="${id}c" gradientUnits="userSpaceOnUse" cx="${C[0]}" cy="${C[1]}" r="${rc}"><stop offset="0" stop-color="${night ? '#bff0ff' : '#35b3e4'}"/><stop offset=".55" stop-color="${night ? L.cool : '#1c9fd6'}"/><stop offset="1" stop-color="${night ? '#2a9fd6' : L.coolDeep}"/></radialGradient>`;
  return svg(size, `<defs>${defs}</defs><circle cx="${W[0]}" cy="${W[1]}" r="${rw}" fill="url(#${id}w)" mask="url(#${id}m)"/><circle cx="${C[0]}" cy="${C[1]}" r="${rc}" fill="url(#${id}c)"/>`, undefined, box);
}

// ——— E. Inspiral: two lights falling toward each other, each trailing an arm of the path it came by ———
function arm(cx: number, cy: number, a0: number, r0: number, k: number, turns: number, w0: number, N = 64): string {
  const o: Pt[] = [], i: Pt[] = [];
  for (let j = 0; j <= N; j++) { const u = j / N, a = a0 - turns * 2 * Math.PI * u, R = r0 * Math.exp(k * u), w = w0 * Math.pow(1 - u, 1.2);
    // normal to a log spiral ≈ radial for small k
    o.push([cx + (R + w) * Math.cos(a), cy + (R + w) * Math.sin(a)]); i.push([cx + (R - w) * Math.cos(a), cy + (R - w) * Math.sin(a)]); }
  const hx = cx + r0 * Math.cos(a0), hy = cy + r0 * Math.sin(a0), cap: Pt[] = [];
  for (let j = 1; j < 16; j++) { const ang = a0 + Math.PI * j / 16; cap.push([hx + w0 * Math.cos(ang), hy + w0 * Math.sin(ang)]); }
  return 'M' + pts(o.reverse()) + 'L' + pts(cap) + 'L' + pts(i) + 'Z';
}
export function inspiral(mood: Mood, size: number, o: { id?: string } = {}): string {
  const id = o.id ?? `isp-${mood}-${size}`;
  const r0 = 4.6, k = Math.log(13.2 / r0), turns = 0.5, w0 = size <= 20 ? 3.4 : 3.0;
  const aW = (-150 * Math.PI) / 180, aC = aW + Math.PI;
  const pw = arm(16, 16, aW, r0, k, turns, w0), pc = arm(16, 16, aC, r0, k, turns, w0);
  const hw: Pt = [16 + r0 * Math.cos(aW), 16 + r0 * Math.sin(aW)], hc: Pt = [16 + r0 * Math.cos(aC), 16 + r0 * Math.sin(aC)];
  if (mood === 'mono') return svg(size, `<path d="${pw}"/><path d="${pc}"/>`, 'currentColor');
  const L = LIGHT[mood];
  const g = (k2: string, h: Pt, c0: string, c: string) => `<radialGradient id="${id}${k2}" gradientUnits="userSpaceOnUse" cx="${f(h[0])}" cy="${f(h[1])}" r="15"><stop offset="0" stop-color="${c0}"/><stop offset=".22" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="${mood === 'day' ? .45 : .25}"/></radialGradient>`;
  return svg(size, `<defs>${g('w', hw, L.warmCore, L.warm)}${g('c', hc, L.coolCore, L.cool)}</defs><path d="${pw}" fill="url(#${id}w)"/><path d="${pc}" fill="url(#${id}c)"/>`);
}

// ——— F. Orbit: Binary on a tilted ellipse, so it reads as two lights in space, not a refresh arrow ———
function along(P: (t: number) => Pt, t0: number, sweep: number, r: number, N = 64): string {
  const o: Pt[] = [], i: Pt[] = [];
  const nrm = (t: number): Pt => { const a = P(t - 1e-3), b = P(t + 1e-3), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; };
  for (let j = 0; j <= N; j++) { const u = j / N, t = t0 - sweep * u, p = P(t), n = nrm(t), w = r * Math.pow(1 - u, 1.35);
    o.push([p[0] + n[0] * w, p[1] + n[1] * w]); i.push([p[0] - n[0] * w, p[1] - n[1] * w]); }
  const h = P(t0), n0 = nrm(t0), a0 = Math.atan2(n0[1], n0[0]), cap: Pt[] = [];
  // forward is increasing t; the cap turns from +n through forward to −n
  const fw = P(t0 + 1e-3), dir = Math.sign((fw[0] - h[0]) * Math.cos(a0 + Math.PI / 2) + (fw[1] - h[1]) * Math.sin(a0 + Math.PI / 2)) || 1;
  for (let j = 1; j < 16; j++) { const ang = a0 + dir * Math.PI * j / 16; cap.push([h[0] + r * Math.cos(ang), h[1] + r * Math.sin(ang)]); }
  return 'M' + pts(o.reverse()) + 'L' + pts(cap) + 'L' + pts(i) + 'Z';
}
export function orbit(mood: Mood, size: number, o: { id?: string } = {}): string {
  const id = o.id ?? `orb-${mood}-${size}`;
  const small = size <= 20, rx = small ? 11.8 : 12.6, ry = small ? 7.6 : 6.8, tilt = (-34 * Math.PI) / 180;
  const P = (t: number): Pt => { const x = rx * Math.cos(t), y = ry * Math.sin(t); return [16 + x * Math.cos(tilt) - y * Math.sin(tilt), 16 + x * Math.sin(tilt) + y * Math.cos(tilt)]; };
  const tW = Math.PI * 0.62, tC = tW + Math.PI, sweep = Math.PI * 0.8, r = small ? 4.5 : 3.3;
  const pw = along(P, tW, sweep, r), pc = along(P, tC, sweep, r * 0.92);
  const hw = P(tW), hc = P(tC), ew = P(tW - sweep), ec = P(tC - sweep);
  const box = fit([pw, pc], 0.6);
  if (mood === 'mono') return svg(size, `<path d="${pc}"/><path d="${pw}"/>`, 'currentColor', box);
  const L = LIGHT[mood], night = mood === 'night';
  const tail = (k: string, h: Pt, t: Pt, c: string) => `<linearGradient id="${id}${k}t" gradientUnits="userSpaceOnUse" x1="${f(h[0])}" y1="${f(h[1])}" x2="${f(t[0])}" y2="${f(t[1])}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="${night ? .15 : .3}"/></linearGradient>`;
  const core = (k: string, h: Pt, rr: number, c0: string, c1: string) => `<radialGradient id="${id}${k}c" gradientUnits="userSpaceOnUse" cx="${f(h[0])}" cy="${f(h[1])}" r="${f(rr)}"><stop offset=".3" stop-color="${c0}"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>`;
  return svg(size, `<defs>${tail('w', hw, ew, L.warm)}${tail('c', hc, ec, L.cool)}${core('w', hw, r, L.warmCore, L.warm)}${core('c', hc, r * .92, L.coolCore, L.cool)}</defs><path d="${pc}" fill="url(#${id}ct)"/><path d="${pw}" fill="url(#${id}wt)"/><circle cx="${f(hc[0])}" cy="${f(hc[1])}" r="${f(r * .92)}" fill="url(#${id}cc)"/><circle cx="${f(hw[0])}" cy="${f(hw[1])}" r="${f(r)}" fill="url(#${id}wc)"/>`, undefined, box);
}
