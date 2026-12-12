// The colony: a siphonophore drawn generatively. A float, a head of swimming bells, and a long
// stem of repeated groups (a bract, a light, a few tentacles), all on one curving spine.
// Every group is an individual; the colony is one long body.

export type Pt = [number, number];
export function rng(seed: number) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function hash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const f = (n: number) => n.toFixed(2);

/** A smooth spine through control points (Catmull-Rom), sampled evenly by arc length. */
export function spine(ctrl: Pt[], n = 400) {
  const raw: Pt[] = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.02) {
      const t2 = t * t, t3 = t2 * t;
      raw.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)) as Pt);
    }
  }
  raw.push(ctrl[ctrl.length - 1]);
  const L = [0]; for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const total = L[L.length - 1];
  const at = (u: number): { p: Pt; t: Pt } => {
    const d = Math.max(0, Math.min(1, u)) * total; let j = 1; while (j < L.length - 1 && L[j] < d) j++;
    const a = raw[j - 1], b = raw[j], s = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
    const p: Pt = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { p, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
  };
  return { at, total, d: 'M' + raw.map((p) => p.map(f).join(',')).join('L') };
}

/** A swimming bell: a rounded, slightly heart-shaped cup, opening backward along the spine. Local coords: +y along spine. */
function bell(w: number, h: number) {
  return `M0,${f(-h * 0.5)} C${f(w * 0.3)},${f(-h * 0.46)} ${f(w * 0.52)},${f(-h * 0.1)} ${f(w * 0.5)},${f(h * 0.18)} C${f(w * 0.48)},${f(h * 0.4)} ${f(w * 0.34)},${f(h * 0.5)} ${f(w * 0.18)},${f(h * 0.5)} L${f(-w * 0.18)},${f(h * 0.5)} C${f(-w * 0.34)},${f(h * 0.5)} ${f(-w * 0.48)},${f(h * 0.4)} ${f(-w * 0.5)},${f(h * 0.18)} C${f(-w * 0.52)},${f(-h * 0.1)} ${f(-w * 0.3)},${f(-h * 0.46)} 0,${f(-h * 0.5)}Z`;
}
function bellInner(w: number, h: number) {
  return `M0,${f(-h * 0.12)} C${f(w * 0.24)},${f(-h * 0.1)} ${f(w * 0.28)},${f(h * 0.3)} ${f(w * 0.13)},${f(h * 0.5)} L${f(-w * 0.13)},${f(h * 0.5)} C${f(-w * 0.28)},${f(h * 0.3)} ${f(-w * 0.24)},${f(-h * 0.1)} 0,${f(-h * 0.12)}Z`;
}
/** A bract: a leaf of glass. */
function bract(w: number, h: number) {
  return `M0,0 C${f(w * 0.7)},${f(-h * 0.1)} ${f(w * 0.6)},${f(h * 0.8)} 0,${f(h)} C${f(-w * 0.2)},${f(h * 0.6)} ${f(-w * 0.1)},${f(h * 0.2)} 0,0Z`;
}

export type Palette = { bg: string; stem: string; bell: string; bellEdge: string; bellCore: string; lights: string[]; glow: string; float: string; tentacle: string };
export const NIGHT: Palette = {
  bg: '#03050a', stem: '#ffd9a8', bell: 'rgba(150,215,255,0.07)', bellEdge: 'rgba(205,240,255,0.9)', bellCore: 'rgba(150,220,255,0.45)',
  lights: ['#ffc46b', '#ffd98f', '#ffb04d', '#ffe7bd'], glow: '#58c8ff', float: '#fff4dc', tentacle: 'rgba(255,214,160,0.42)',
};
export const DAY: Palette = {
  bg: '#f6f4ef', stem: '#d0552c', bell: 'rgba(40,120,170,0.10)', bellEdge: 'rgba(20,70,110,0.9)', bellCore: 'rgba(40,130,190,0.18)',
  lights: ['#f5a524', '#e35a2a', '#1aa3c8', '#c27400'], glow: '#000', float: '#e35a2a', tentacle: 'rgba(160,60,30,0.55)',
};

export type ColonyOpts = { seed: number; ctrl: Pt[]; bells: number; groups: number; scale: number; glow: boolean; pal: Palette; tail?: number; stemW?: number; tentacles?: number; headEnd?: number; bracts?: boolean; soft?: boolean; tentLen?: number; bellScale?: number; taper?: boolean; lightGlow?: number; members?: string[] };

/** Returns SVG content for one colony. */
export function colony(o: ColonyOpts) {
  const r = rng(o.seed), P = o.pal, S = o.scale;
  const sp = spine(o.ctrl);
  const headEnd = o.headEnd ?? 0.2; // fraction of the spine that is the swimming head
  let back = '', bells = '', stemParts = '', lights = '', glowParts = '';
  // stem
  if (o.taper) {
    const N = 60; for (let i = 0; i < N; i++) { const a = sp.at(i / N).p, b = sp.at((i + 1) / N).p; const wv = S * (o.stemW ?? 0.5) * (1.9 - 1.6 * (i / N)); stemParts += `<path d="M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}" stroke="${P.stem}" stroke-width="${f(wv)}" stroke-linecap="round" opacity=".85"/>`; }
  } else stemParts += `<path d="${sp.d}" fill="none" stroke="${P.stem}" stroke-width="${f(S * (o.stemW ?? 0.5))}" stroke-linecap="round" opacity=".75"/>`;
  // float at the very head
  const h0 = sp.at(0);
  lights += `<ellipse cx="${f(h0.p[0])}" cy="${f(h0.p[1])}" rx="${f(S * 2.2)}" ry="${f(S * 3.2)}" transform="rotate(${f(Math.atan2(h0.t[1], h0.t[0]) * 180 / Math.PI - 90)} ${f(h0.p[0])} ${f(h0.p[1])})" fill="${P.float}"/>`;
  glowParts += `<circle cx="${f(h0.p[0])}" cy="${f(h0.p[1])}" r="${f(S * 7)}" fill="${P.float}"/>`;
  // bells: glass cups stacked in two files along the head, openings facing back
  for (let i = 0; i < o.bells; i++) {
    const u = 0.02 + (i / Math.max(1, o.bells - 1)) * (headEnd - 0.035);
    const { p, t } = sp.at(u);
    const side = i % 2 ? 1 : -1, nx = -t[1], ny = t[0];
    const k = Math.sin(Math.PI * (0.3 + 0.7 * (i + 0.5) / o.bells));
    const bs = o.bellScale ?? 1; const w = bs * S * (10 + 3.5 * k) * (0.94 + r() * 0.12), h = bs * S * (8.5 + 3 * k);
    const cx = p[0] + nx * side * w * 0.3, cy = p[1] + ny * side * w * 0.3;
    const ang = Math.atan2(t[1], t[0]) * 180 / Math.PI - 90 + side * (8 + r() * 6);
    const tr = `translate(${f(cx)},${f(cy)}) rotate(${f(ang)})`;
    // cup: a rounded box, wider at the opening; an inner canal; a bright lip
    const cup = o.soft
      ? `M0,${f(-h * 0.55)} C${f(w * 0.42)},${f(-h * 0.55)} ${f(w * 0.56)},${f(-h * 0.05)} ${f(w * 0.44)},${f(h * 0.5)} Q0,${f(h * 0.36)} ${f(-w * 0.44)},${f(h * 0.5)} C${f(-w * 0.56)},${f(-h * 0.05)} ${f(-w * 0.42)},${f(-h * 0.55)} 0,${f(-h * 0.55)}Z`
      : `M${f(-w * 0.36)},${f(-h * 0.5)} Q0,${f(-h * 0.62)} ${f(w * 0.36)},${f(-h * 0.5)} Q${f(w * 0.52)},${f(-h * 0.4)} ${f(w * 0.5)},${f(h * 0.1)} L${f(w * 0.46)},${f(h * 0.5)} L${f(-w * 0.46)},${f(h * 0.5)} L${f(-w * 0.5)},${f(h * 0.1)} Q${f(-w * 0.52)},${f(-h * 0.4)} ${f(-w * 0.36)},${f(-h * 0.5)}Z`;
    const lip = o.soft ? `M${f(-w * 0.44)},${f(h * 0.5)} Q0,${f(h * 0.36)} ${f(w * 0.44)},${f(h * 0.5)}` : `M${f(-w * 0.46)},${f(h * 0.5)} L${f(w * 0.46)},${f(h * 0.5)}`;
    const canal = `M${f(-w * 0.05)},${f(-h * 0.3)} C${f(w * 0.3)},${f(-h * 0.25)} ${f(w * 0.28)},${f(h * 0.2)} ${f(w * 0.16)},${f(h * 0.5)} M${f(-w * 0.05)},${f(-h * 0.3)} C${f(-w * 0.32)},${f(-h * 0.2)} ${f(-w * 0.28)},${f(h * 0.2)} ${f(-w * 0.16)},${f(h * 0.5)}`;
    bells += `<g transform="${tr}"><path d="${cup}" fill="${P.bell}" stroke="${P.bellEdge}" stroke-width="${f(S * 0.42)}" stroke-linejoin="round"/><path d="${canal}" fill="none" stroke="${P.bellCore}" stroke-width="${f(S * 0.5)}" stroke-linecap="round"/><path d="${lip}" fill="none" stroke="${P.bellEdge}" stroke-width="${f(S * 0.8)}" stroke-linecap="round"/></g>`;
    glowParts += `<g transform="${tr}"><path d="${cup}" fill="${P.glow}" opacity=".22"/></g>`;
  }
  // the long body: repeated groups, spacing opening and sizes falling toward the tail
  const tail = o.tail ?? 1;
  for (let i = 0; i < o.groups; i++) {
    const q = i / Math.max(1, o.groups - 1);
    const u = headEnd + 0.03 + (tail - headEnd - 0.05) * Math.pow(q, 0.9);
    const { p, t } = sp.at(u);
    const nx = -t[1], ny = t[0];
    const size = S * (1 - 0.55 * q);
    const side = i % 2 ? 1 : -1;
    // bract
    const ba = Math.atan2(t[1], t[0]) * 180 / Math.PI - 90 + side * (40 + r() * 25);
    if (o.bracts !== false) back += `<path d="${bract(7 * size, 10 * size)}" transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(ba)})" fill="${P.bellCore}" stroke="${P.bellEdge}" stroke-width="${f(S * 0.3)}" opacity=".7"/>`;
    // tentacles: fine threads that hang below the body, a curtain of light
    const nt = o.tentacles ?? (1 + (r() > 0.4 ? 1 : 0));
    for (let k = 0; k < nt; k++) {
      const len = (30 + r() * 70) * (o.tentLen ?? 1) * size * (1 - 0.3 * q), sway = (r() - 0.5) * 0.35;
      const ex = p[0] + (sway - 0.12) * len, ey = p[1] + len;
      const mx = p[0] + sway * len * 0.2 - t[0] * len * 0.15, my = p[1] + len * 0.5;
      back += `<path d="M${f(p[0])},${f(p[1])} Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}" fill="none" stroke="${P.tentacle}" stroke-width="${f(S * 0.22)}" stroke-linecap="round"/>`;
      for (let b = 1; b <= 5; b++) { const s2 = b / 5.6; const bx = (1 - s2) * (1 - s2) * p[0] + 2 * (1 - s2) * s2 * mx + s2 * s2 * ex, by = (1 - s2) * (1 - s2) * p[1] + 2 * (1 - s2) * s2 * my + s2 * s2 * ey; back += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(S * 0.32 * (1 - s2 * 0.5))}" fill="${P.lights[(i + b) % P.lights.length]}" opacity="${f(0.85 - s2 * 0.5)}"/>`; }
    }
    // the individual: a small flask-shaped polyp hanging from the stem, lit at its tip
    const lc = o.members ? o.members[i % o.members.length] : P.lights[i % P.lights.length];
    const pl = S * (5.5 + 2.5 * r()) * (1 - 0.45 * q), pw = pl * 0.36;
    const pa = Math.atan2(t[1], t[0]) * 180 / Math.PI - 90 + side * (25 + r() * 20) * 0.6 + 70 * (Math.atan2(1, 0) / Math.PI) * 0;
    const down = Math.atan2(1, 0) * 180 / Math.PI - 90 + side * 18 + (r() - 0.5) * 20; // hang mostly downward
    const flask = `M0,0 C${f(pw * 0.5)},${f(pl * 0.2)} ${f(pw * 0.7)},${f(pl * 0.7)} 0,${f(pl)} C${f(-pw * 0.7)},${f(pl * 0.7)} ${f(-pw * 0.5)},${f(pl * 0.2)} 0,0Z`;
    void pa;
    lights += `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(down)})"><path d="${flask}" fill="${P.bellCore}" stroke="${P.bellEdge}" stroke-width="${f(S * 0.25)}" opacity=".9"/><circle cx="0" cy="${f(pl * 0.78)}" r="${f(pw * 0.42)}" fill="${lc}"/></g>`;
    const gx = p[0] - Math.sin(down * Math.PI / 180) * pl * 0.78, gy = p[1] + Math.cos(down * Math.PI / 180) * pl * 0.78;
    glowParts += `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(pw * (o.lightGlow ?? 2.6))}" fill="${lc}" opacity=".9"/>`;
  }
  const glow = o.glow ? `<g filter="url(#lr-glow)" opacity=".9">${glowParts}<path d="${sp.d}" fill="none" stroke="${P.stem}" stroke-width="${f(S * 1.6)}" opacity=".22"/></g>` : '';
  return `${glow}${back}${stemParts}${bells}${lights}`;
}
export const glowFilter = (std = 6) => `<filter id="lr-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}"/></filter>`;
