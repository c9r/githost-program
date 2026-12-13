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

export type ColonyOpts = { seed: number; ctrl: Pt[]; bells: number; groups: number; scale: number; glow: boolean; pal: Palette; tail?: number; stemW?: number; tentacles?: number; headEnd?: number; bracts?: boolean; soft?: boolean; tentLen?: number; bellScale?: number; taper?: boolean; lightGlow?: number; members?: string[]; glass?: boolean; t?: number; spread?: number; paper?: boolean; wash?: boolean; bold?: boolean; toon?: boolean; lineW?: number; lit?: boolean; glowBlend?: string; clear?: boolean };

/** Returns SVG content for one colony. */
export function colony(o: ColonyOpts) {
  if (o.toon) return toon(o);
  if (o.lit || o.clear) o = { ...o, paper: true }; // by day, lit: paper's inks, with the light kept
  const r = rng(o.seed), S = o.scale;
  // paper: the same creature drawn for a light ground. Ink for glass and body; light becomes a bloom of saturated color around a white core.
  const P: Palette = o.paper ? { ...o.pal, stem: o.bold ? '#b0561a' : '#c9772f', glow: '#2aa7e0', float: '#fffdf7', tentacle: o.clear ? 'rgba(180,105,45,.42)' : 'rgba(170,95,40,.5)' } : o.pal;
  const ink = (warm: boolean) => (warm ? '#ff9a14' : '#14aee6');
  const sat = (c: string) => (!o.paper ? c : /^#ff/i.test(c) ? ink(true) : ink(false));
  const sp = spine(o.ctrl);
  const headEnd = o.headEnd ?? 0.2; // fraction of the spine that is the swimming head
  let back = '', bells = '', stemParts = '', lights = '', glowParts = '';
  // stem
  if (o.taper) {
    // one smooth body: a filled outline whose width falls from head to tail
    const N = 120, L: Pt[] = [], R: Pt[] = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = sp.at(u); const wv = (o.lit ? Math.max(S * (o.stemW ?? 0.5) * 1.3, (o.lineW ?? 0) * 1.3) : o.clear && o.lineW ? Math.max(S * (o.stemW ?? 0.5), o.lineW * 1.4) : S * (o.stemW ?? 0.5)) * (0.95 - 0.8 * Math.pow(u, 0.8)); L.push([a.p[0] - a.t[1] * wv, a.p[1] + a.t[0] * wv]); R.push([a.p[0] + a.t[1] * wv, a.p[1] - a.t[0] * wv]); }
    stemParts += `<path d="M${L.map((p) => p.map(f).join(',')).join('L')}L${R.reverse().map((p) => p.map(f).join(',')).join('L')}Z" fill="${o.lit ? '#ff9a3c' : o.clear ? (o.bold ? '#ef8a34' : '#d98a45') : P.stem}" opacity="${o.clear ? 0.85 : 0.9}"/>`;
    stemParts += `<path d="${sp.d}" fill="none" stroke="${o.paper ? '#fff3df' : '#fff8ec'}" stroke-width="${f(S * 0.12)}" opacity="${o.paper ? 0.7 : 0.55}"/>`;
  } else stemParts += `<path d="${sp.d}" fill="none" stroke="${P.stem}" stroke-width="${f(S * (o.stemW ?? 0.5))}" stroke-linecap="round" opacity=".75"/>`;
  // float at the very head
  const h0 = sp.at(0);
  lights += `<ellipse cx="${f(h0.p[0])}" cy="${f(h0.p[1])}" rx="${f(S * 2.2 * (o.clear && o.bold ? 1.35 : 1))}" ry="${f(S * 3.2 * (o.clear && o.bold ? 1.35 : 1))}" transform="rotate(${f(Math.atan2(h0.t[1], h0.t[0]) * 180 / Math.PI - 90)} ${f(h0.p[0])} ${f(h0.p[1])})" fill="${o.lit ? '#fff3cf' : o.clear ? '#fffaf0' : o.paper ? '#ffd27a' : P.float}"${o.clear ? ` stroke="rgba(230,140,30,.55)" stroke-width="${f(S * 0.14)}"` : ''}${o.lit ? ` stroke="#ffa51f" stroke-width="${f((o.lineW ?? S * 0.24) * 1.2)}"` : ''}/>${o.paper ? `<ellipse cx="${f(h0.p[0] - S * 0.5)}" cy="${f(h0.p[1] - S * 0.8)}" rx="${f(S * 0.8)}" ry="${f(S * 1.1)}" fill="#fffdf6"/>` : ''}`;
  glowParts += `<circle cx="${f(h0.p[0])}" cy="${f(h0.p[1])}" r="${f(S * (o.lit || o.clear ? 10 : 7))}" fill="${o.lit || o.clear ? '#ff9f1a' : o.paper ? '#ffb13b' : P.float}"/>`;
  if (o.paper && o.wash !== false) glowParts += `<path d="${sp.d}" fill="none" stroke="#cfeaf2" stroke-width="${f(S * 16)}" stroke-linecap="round" opacity=".55"/>`;
  // bells: glass cups stacked in two files along the head, openings facing back
  for (let i = 0; i < o.bells; i++) {
    const u = 0.02 + (i / Math.max(1, o.bells - 1)) * (headEnd - 0.035);
    const { p, t } = sp.at(u);
    const side = i % 2 ? 1 : -1, nx = -t[1], ny = t[0];
    const k = Math.sin(Math.PI * (0.3 + 0.7 * (i + 0.5) / o.bells));
    const bs = o.bellScale ?? 1; const w = bs * S * (10 + 3.5 * k) * (0.94 + r() * 0.12), h = bs * S * (8.5 + 3 * k);
    const spr = o.spread ?? 0.3; const cx = p[0] + nx * side * w * spr, cy = p[1] + ny * side * w * spr;
    const ang = Math.atan2(t[1], t[0]) * 180 / Math.PI - 90 + side * (8 + r() * 6) * (o.glass ? 2.2 : 1);
    const tr = `translate(${f(cx)},${f(cy)}) rotate(${f(ang)})`;
    // cup: a rounded box, wider at the opening; an inner canal; a bright lip
    const cup = o.soft
      ? `M0,${f(-h * 0.55)} C${f(w * 0.42)},${f(-h * 0.55)} ${f(w * 0.56)},${f(-h * 0.05)} ${f(w * 0.44)},${f(h * 0.5)} Q0,${f(h * 0.36)} ${f(-w * 0.44)},${f(h * 0.5)} C${f(-w * 0.56)},${f(-h * 0.05)} ${f(-w * 0.42)},${f(-h * 0.55)} 0,${f(-h * 0.55)}Z`
      : `M${f(-w * 0.36)},${f(-h * 0.5)} Q0,${f(-h * 0.62)} ${f(w * 0.36)},${f(-h * 0.5)} Q${f(w * 0.52)},${f(-h * 0.4)} ${f(w * 0.5)},${f(h * 0.1)} L${f(w * 0.46)},${f(h * 0.5)} L${f(-w * 0.46)},${f(h * 0.5)} L${f(-w * 0.5)},${f(h * 0.1)} Q${f(-w * 0.52)},${f(-h * 0.4)} ${f(-w * 0.36)},${f(-h * 0.5)}Z`;
    const lip = o.soft ? `M${f(-w * 0.44)},${f(h * 0.5)} Q0,${f(h * 0.36)} ${f(w * 0.44)},${f(h * 0.5)}` : `M${f(-w * 0.46)},${f(h * 0.5)} L${f(w * 0.46)},${f(h * 0.5)}`;
    const canal = `M${f(-w * 0.05)},${f(-h * 0.3)} C${f(w * 0.3)},${f(-h * 0.25)} ${f(w * 0.28)},${f(h * 0.2)} ${f(w * 0.16)},${f(h * 0.5)} M${f(-w * 0.05)},${f(-h * 0.3)} C${f(-w * 0.32)},${f(-h * 0.2)} ${f(-w * 0.28)},${f(h * 0.2)} ${f(-w * 0.16)},${f(h * 0.5)}`;
    const T = o.t ?? 0;
    const pulse = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (T / 1.0) - i * 0.9)), 3); // each bell contracts in turn
    if (o.glass) {
      const sx = 1 - 0.1 * pulse, sy = 1 + 0.05 * pulse;
      const gtr = `${tr} scale(${f(sx)},${f(sy)})`;
      const ridge = (k2: number) => `M${f(-w * 0.44 * k2)},${f(h * 0.48)} C${f(-w * 0.5 * k2)},${f(-h * 0.05)} ${f(-w * 0.36 * k2)},${f(-h * 0.5 * k2)} 0,${f(-h * 0.52 * k2)} C${f(w * 0.36 * k2)},${f(-h * 0.5 * k2)} ${f(w * 0.5 * k2)},${f(-h * 0.05)} ${f(w * 0.44 * k2)},${f(h * 0.48)}`;
      if (o.clear) {
        bells += `<g transform="${gtr}">
        <path d="${cup}" fill="${o.bold ? 'rgba(125,200,232,.85)' : 'url(#lr-glass)'}"/>
        <path d="${ridge(0.72)}" fill="none" stroke="rgba(20,90,125,.16)" stroke-width="${f(S * 0.1)}"/>
        <path d="${ridge(0.42)}" fill="none" stroke="rgba(20,90,125,.12)" stroke-width="${f(S * 0.09)}"/>
        <path d="${cup}" fill="none" stroke="rgba(25,100,140,${o.bold ? 0.35 : 0.5})" stroke-width="${f(o.bold ? (o.lineW ?? S * 0.11) * 0.6 : S * 0.11)}"/>
        <path d="M${f(-w * 0.3)},${f(-h * 0.32)} Q${f(-w * 0.12)},${f(-h * 0.5)} ${f(w * 0.08)},${f(-h * 0.48)}" fill="none" stroke="#fff" stroke-width="${f(S * 0.42)}" stroke-linecap="round"/>
        <path d="M${f(-w * 0.27)},${f(-h * 0.25)} Q${f(-w * 0.1)},${f(-h * 0.41)} ${f(w * 0.06)},${f(-h * 0.4)}" fill="none" stroke="rgba(18,70,100,.22)" stroke-width="${f(S * 0.08)}" stroke-linecap="round"/>
        <path d="${lip}" fill="none" stroke="rgba(${o.bold ? '90,190,230' : '30,150,200'},${f(0.55 + 0.35 * pulse)})" stroke-width="${f(o.lineW ? o.lineW * 0.8 : S * 0.24)}" stroke-linecap="round"/></g>`;
        // daylight through glass: a soft caustic shadow on the page, below and behind
        glowParts += `<g transform="translate(${f(S * 2.5)},${f(S * 4)}) ${gtr}"><path d="${cup}" fill="#8fd0e8" opacity="${o.bold ? 0.85 : 0.55}"/><path d="${lip}" fill="none" stroke="#5cc0e6" stroke-width="${f(S * 1.2)}" opacity=".6"/></g>`;
      } else if (o.paper) bells += `<g transform="${gtr}">
        <path d="${cup}" fill="url(#lr-glass)"/>
        <path d="${cup}" fill="none" stroke="${o.lit ? '#2f86b8' : `rgba(22,74,112,${o.bold ? 0.95 : 0.62})`}" stroke-width="${f(o.lit ? (o.lineW ?? S * 0.24) : S * (o.bold ? 0.5 : 0.17))}" stroke-linejoin="round"/>
        <path d="M${f(-w * 0.3)},${f(-h * 0.32)} Q${f(-w * 0.12)},${f(-h * 0.5)} ${f(w * 0.08)},${f(-h * 0.48)}" fill="none" stroke="#fffdf6" stroke-width="${f(S * 0.55)}" stroke-linecap="round" opacity=".95"/>
        <path d="${ridge(0.72)}" fill="none" stroke="rgba(28,86,128,.3)" stroke-width="${f(S * 0.16)}"/>
        <path d="${ridge(0.42)}" fill="none" stroke="rgba(28,86,128,.2)" stroke-width="${f(S * 0.14)}"/>
        <path d="${lip}" fill="none" stroke="${o.lit ? '#3fb8ea' : `rgba(20,90,140,${f((o.bold ? 0.9 : 0.42) + 0.3 * pulse)})`}" stroke-width="${f(o.lit ? (o.lineW ?? S * 0.24) * 1.5 : S * (o.bold ? 0.6 : 0.34))}" stroke-linecap="round" opacity="${o.lit ? f(0.75 + 0.25 * pulse) : 1}"/></g>`;
      else bells += `<g transform="${gtr}" style="mix-blend-mode:screen">
        <path d="${cup}" fill="url(#lr-glass)"/>
        <path d="${cup}" fill="none" stroke="rgba(215,243,255,.55)" stroke-width="${f(S * 0.2)}"/>
        <path d="${ridge(0.72)}" fill="none" stroke="rgba(190,235,255,.28)" stroke-width="${f(S * 0.16)}"/>
        <path d="${ridge(0.42)}" fill="none" stroke="rgba(190,235,255,.18)" stroke-width="${f(S * 0.14)}"/>
        <path d="M${f(-w * 0.3)},${f(-h * 0.32)} Q${f(-w * 0.12)},${f(-h * 0.5)} ${f(w * 0.08)},${f(-h * 0.48)}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="${f(S * 0.32)}" stroke-linecap="round"/>
        <path d="${lip}" fill="none" stroke="rgba(225,248,255,${f(0.75 + 0.25 * pulse)})" stroke-width="${f(S * 0.42)}" stroke-linecap="round"/></g>`;
      glowParts += `<g transform="${gtr}"><path d="${lip}" fill="none" stroke="${P.glow}" stroke-width="${f(S * 2.2)}" opacity="${f((o.lit ? 0.3 : o.clear ? 0.15 : o.paper ? 0.12 : 0.35) + 0.4 * pulse)}"/></g>`;
    } else {
      bells += `<g transform="${tr}"><path d="${cup}" fill="${P.bell}" stroke="${P.bellEdge}" stroke-width="${f(S * 0.42)}" stroke-linejoin="round"/><path d="${canal}" fill="none" stroke="${P.bellCore}" stroke-width="${f(S * 0.5)}" stroke-linecap="round"/><path d="${lip}" fill="none" stroke="${P.bellEdge}" stroke-width="${f(S * 0.8)}" stroke-linecap="round"/></g>`;
      glowParts += `<g transform="${tr}"><path d="${cup}" fill="${P.glow}" opacity=".22"/></g>`;
    }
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
    if (o.bracts !== false) back += `<path d="${bract(7 * size, 10 * size)}" transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(ba)})" fill="${o.glass ? 'url(#lr-glass)' : P.bellCore}" stroke="${o.glass ? 'rgba(210,242,255,.45)' : P.bellEdge}" stroke-width="${f(S * (o.glass ? 0.16 : 0.3))}" opacity="${o.glass ? 0.9 : 0.7}"/>`;
    // tentacles: fine threads that hang below the body, a curtain of light
    const nt = o.tentacles ?? (1 + (r() > 0.4 ? 1 : 0));
    for (let k = 0; k < nt; k++) {
      const len = (30 + r() * 70) * (o.tentLen ?? 1) * size * (1 - 0.3 * q), sway = (r() - 0.5) * 0.35 + 0.07 * Math.sin(2 * Math.PI * ((o.t ?? 0) / 4) + i * 0.7 + k);
      const ex = p[0] + (sway - 0.12) * len, ey = p[1] + len;
      const mx = p[0] + sway * len * 0.2 - t[0] * len * 0.15, my = p[1] + len * 0.5;
      back += `<path d="M${f(p[0])},${f(p[1])} Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}" fill="none" stroke="${P.tentacle}" stroke-width="${f(S * 0.22)}" stroke-linecap="round"/>`;
      for (let b = 1; b <= 5; b++) { const s2 = b / 5.6; const bx = (1 - s2) * (1 - s2) * p[0] + 2 * (1 - s2) * s2 * mx + s2 * s2 * ex, by = (1 - s2) * (1 - s2) * p[1] + 2 * (1 - s2) * s2 * my + s2 * s2 * ey; back += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(S * 0.32 * (1 - s2 * 0.5))}" fill="${sat(P.lights[(i + b) % P.lights.length])}" opacity="${f(0.85 - s2 * 0.5)}"/>`; }
    }
    // the individual: a small flask-shaped polyp hanging from the stem, lit at its tip
    const lc = o.members ? o.members[i % o.members.length] : P.lights[i % P.lights.length];
    // a wave of light runs from head to tail: one individual tells the next
    const ph = (((o.t ?? 0) / 4) % 1) * 1.6 - 0.3, wave = Math.exp(-Math.pow((q - ph) / 0.07, 2));
    const lum = o.t === undefined ? 1 : 0.55 + 0.9 * wave;
    const pl = S * (5.5 + 2.5 * r()) * (1 - 0.45 * q), pw = pl * 0.36;
    const pa = Math.atan2(t[1], t[0]) * 180 / Math.PI - 90 + side * (25 + r() * 20) * 0.6 + 70 * (Math.atan2(1, 0) / Math.PI) * 0;
    const down = Math.atan2(1, 0) * 180 / Math.PI - 90 + side * 18 + (r() - 0.5) * 20; // hang mostly downward
    const flask = `M0,0 C${f(pw * 0.5)},${f(pl * 0.2)} ${f(pw * 0.7)},${f(pl * 0.7)} 0,${f(pl)} C${f(-pw * 0.7)},${f(pl * 0.7)} ${f(-pw * 0.5)},${f(pl * 0.2)} 0,0Z`;
    void pa;
    if (o.lit) {
      // a lit bulb: round, saturated, a white core, hanging on a short neck
      const bw = pl * 0.42, cy0 = pl * 0.68;
      const bulb = `M${f(-bw * 0.3)},0 L${f(bw * 0.3)},0 C${f(bw * 0.9)},${f(pl * 0.22)} ${f(bw)},${f(pl * 0.4)} ${f(bw)},${f(cy0)} C${f(bw)},${f(pl * 1.02)} ${f(-bw)},${f(pl * 1.02)} ${f(-bw)},${f(cy0)} C${f(-bw)},${f(pl * 0.4)} ${f(-bw * 0.9)},${f(pl * 0.22)} ${f(-bw * 0.3)},0Z`;
      lights += `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(down)}) scale(${f(o.t === undefined ? 1 : 1 + 0.12 * wave)})"><path d="${bulb}" fill="${sat(lc)}" stroke="${/^#ff/i.test(lc) ? '#d9741a' : '#1d8fc2'}" stroke-width="${f(o.lineW ?? S * 0.2)}" stroke-linejoin="round"/><circle cx="0" cy="${f(cy0)}" r="${f(bw * 0.6)}" fill="#fffdf7" opacity=".45"/><circle cx="0" cy="${f(cy0)}" r="${f(bw * 0.3)}" fill="#fffdf7"/></g>`;
    } else if (o.clear) {
      lights += `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(down)})"><path d="${flask}" fill="rgba(150,205,230,.12)" stroke="rgba(18,70,100,.38)" stroke-width="${f(S * 0.09)}"/><circle cx="0" cy="${f(pl * 0.74)}" r="${f(pw * (o.bold ? 1.35 : 0.78))}" fill="${sat(lc)}"/><circle cx="0" cy="${f(pl * 0.74)}" r="${f(pw * (o.bold ? 0.5 : 0.36))}" fill="#fffdf7"/></g>`;
    } else
    lights += `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(down)})"><path d="${flask}" fill="${o.paper ? 'rgba(40,110,160,.06)' : 'rgba(170,225,255,.08)'}" stroke="${o.paper ? 'rgba(28,86,128,.5)' : 'rgba(205,240,255,.4)'}" stroke-width="${f(S * 0.16)}"/><circle cx="0" cy="${f(pl * 0.74)}" r="${f(pw * 0.62)}" fill="${sat(lc)}" opacity="${o.paper ? 0.85 : 0.55}"/><circle cx="0" cy="${f(pl * 0.74)}" r="${f(pw * (o.paper ? 0.34 : 0.26))}" fill="#fffdf7"/></g>`;
    if (o.bold && !o.lit) lights += `<circle cx="${f(p[0] - Math.sin(down * Math.PI / 180) * pl * 0.74)}" cy="${f(p[1] + Math.cos(down * Math.PI / 180) * pl * 0.74)}" r="${f(pw * 0.75)}" fill="${sat(lc)}"/>`;
    const gx = p[0] - Math.sin(down * Math.PI / 180) * pl * 0.78, gy = p[1] + Math.cos(down * Math.PI / 180) * pl * 0.78;
    glowParts += `<circle cx="${f(gx)}" cy="${f(gy)}" r="${f(pw * (o.lightGlow ?? 2.6) * (0.8 + 0.45 * lum))}" fill="${sat(lc)}" opacity="${f(Math.min(1, (o.lit || o.clear ? 0.95 : o.paper ? 0.8 : 0.9) * lum))}"/>`;
  }
  const glow = o.glow ? `<g filter="url(#lr-glow)" opacity=".9"${o.paper ? ` style="mix-blend-mode:${o.glowBlend ?? 'multiply'}"` : ''}>${glowParts}<path d="${sp.d}" fill="none" stroke="${P.stem}" stroke-width="${f(S * 1.6)}" opacity=".22"/></g>` : '';
  const defs = !o.glass ? '' : o.clear
    ? `<defs><radialGradient id="lr-glass" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".7" stop-color="#cfe9f3" stop-opacity=".3"/><stop offset="1" stop-color="#9fd0e4" stop-opacity=".45"/></radialGradient></defs>`
    : o.paper
    ? `<defs><radialGradient id="lr-glass" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#eaf6fb" stop-opacity=".7"/><stop offset=".65" stop-color="#9fd0e6" stop-opacity=".32"/><stop offset="1" stop-color="#4f9cc4" stop-opacity=".42"/></radialGradient></defs>`
    : `<defs><radialGradient id="lr-glass" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#9adfff" stop-opacity=".03"/><stop offset=".7" stop-color="#9adfff" stop-opacity=".1"/><stop offset="1" stop-color="#c8efff" stop-opacity=".32"/></radialGradient></defs>`;
  const out = `${defs}${glow}${back}${stemParts}${bells}${lights}`;
  return o.paper ? out.replace(/lr-glass/g, 'lr-glassp') : out;
}
export const glowFilter = (std = 6) => `<filter id="lr-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}"/></filter>`;

/** By day: the colony as a picture-book creature in sunlit shallows. One rounded ink line, flat bright fills, no glow. */
export const TOON = { ink: '#1d3550', glass: '#bfe6f6', glassHi: '#e9f7fc', body: '#ff8a3d', float: '#ffd23f', person: '#ffb703', agent: '#2ec4f1', water: '#d6eef4', bead: '#ff8a3d' };
function toon(o: ColonyOpts) {
  const r = rng(o.seed), S = o.scale, C = TOON;
  const sp = spine(o.ctrl);
  const headEnd = o.headEnd ?? 0.2;
  const lw = o.lineW ?? S * (o.bold ? 0.62 : 0.34); // the ink line, in drawing units; callers pass it for a target pixel weight
  const line = `stroke="${C.ink}" stroke-width="${f(lw)}" stroke-linejoin="round" stroke-linecap="round"`;
  let wash = '', back = '', body = '', bells = '', lights = '';
  if (o.wash !== false) wash = [17, 13, 9].map((k) => `<path d="${sp.d}" fill="none" stroke="${C.water}" stroke-width="${f(S * k)}" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>`).join('');
  // body: a tapered tangerine ribbon, inked
  const N = 120, L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = sp.at(u); const wv = Math.max(S * (o.stemW ?? 0.5) * 2.1, (o.lineW ?? 0) * (o.bold ? 2.1 : 1.1)) * (o.bold ? 0.95 - 0.45 * u : 0.95 - 0.7 * Math.pow(u, 0.8)); L.push([a.p[0] - a.t[1] * wv, a.p[1] + a.t[0] * wv]); R.push([a.p[0] + a.t[1] * wv, a.p[1] - a.t[0] * wv]); }
  body += `<path d="M${L.map((p) => p.map(f).join(',')).join('L')}L${R.reverse().map((p) => p.map(f).join(',')).join('L')}Z" fill="${C.body}" ${line}/>`;
  const T = o.t ?? 0;
  for (let i = 0; i < o.bells; i++) {
    const u = 0.02 + (i / Math.max(1, o.bells - 1)) * (headEnd - 0.035);
    const { p, t } = sp.at(u);
    const side = i % 2 ? 1 : -1, nx = -t[1], ny = t[0];
    const k = Math.sin(Math.PI * (0.3 + 0.7 * (i + 0.5) / o.bells));
    const bs = o.bellScale ?? 1; const w = bs * S * (10 + 3.5 * k) * (0.94 + r() * 0.12), h = bs * S * (8.5 + 3 * k);
    const spr = o.spread ?? 0.3; const cx = p[0] + nx * side * w * spr, cy = p[1] + ny * side * w * spr;
    const ang = Math.atan2(t[1], t[0]) * 180 / Math.PI - 90 + side * (8 + r() * 6) * 2.2;
    const pulse = Math.pow(Math.max(0, Math.sin(2 * Math.PI * T - i * 0.9)), 3);
    const tr = `translate(${f(cx)},${f(cy)}) rotate(${f(ang)}) scale(${f(1 - 0.1 * pulse)},${f(1 + 0.05 * pulse)})`;
    const cup = `M0,${f(-h * 0.55)} C${f(w * 0.42)},${f(-h * 0.55)} ${f(w * 0.56)},${f(-h * 0.05)} ${f(w * 0.44)},${f(h * 0.5)} Q0,${f(h * 0.3)} ${f(-w * 0.44)},${f(h * 0.5)} C${f(-w * 0.56)},${f(-h * 0.05)} ${f(-w * 0.42)},${f(-h * 0.55)} 0,${f(-h * 0.55)}Z`;
    const inner = `M${f(-w * 0.26)},${f(h * 0.4)} C${f(-w * 0.3)},${f(-h * 0.1)} ${f(-w * 0.2)},${f(-h * 0.34)} 0,${f(-h * 0.34)} C${f(w * 0.2)},${f(-h * 0.34)} ${f(w * 0.3)},${f(-h * 0.1)} ${f(w * 0.26)},${f(h * 0.4)}`;
    bells += `<g transform="${tr}"><path d="${cup}" fill="${o.bold ? '#eaf8fd' : C.glass}" ${line}/>${o.bold ? '' : `<path d="${inner}" fill="${C.glassHi}" stroke="${C.ink}" stroke-opacity=".35" stroke-width="${f(lw * 0.5)}"/>`}<path d="M${f(-w * 0.28)},${f(-h * 0.3)} Q${f(-w * 0.12)},${f(-h * 0.46)} ${f(w * 0.06)},${f(-h * 0.45)}" fill="none" stroke="#fff" stroke-width="${f(S * 0.7)}" stroke-linecap="round"/></g>`;
  }
  const tail = o.tail ?? 1;
  for (let i = 0; i < o.groups; i++) {
    const q = i / Math.max(1, o.groups - 1);
    const u = headEnd + 0.03 + (tail - headEnd - 0.05) * Math.pow(q, 0.9);
    const { p } = sp.at(u);
    const size = S * (1 - 0.45 * q);
    const side = i % 2 ? 1 : -1;
    const nt = o.tentacles ?? (1 + (r() > 0.4 ? 1 : 0));
    for (let k = 0; k < nt; k++) {
      const len = (30 + r() * 60) * (o.tentLen ?? 1) * size * (1 - 0.3 * q), sway = (r() - 0.5) * 0.35 + 0.07 * Math.sin(2 * Math.PI * (T / 4) + i * 0.7 + k);
      const ex = p[0] + (sway - 0.12) * len, ey = p[1] + len, mx = p[0] + sway * len * 0.25, my = p[1] + len * 0.5;
      back += `<path d="M${f(p[0])},${f(p[1])} Q${f(mx)},${f(my)} ${f(ex)},${f(ey)}" fill="none" stroke="${C.ink}" stroke-opacity=".55" stroke-width="${f(S * 0.16)}" stroke-linecap="round"/>`;
      for (let b = 1; b <= 4; b++) { const s2 = b / 4.6; const bx = (1 - s2) * (1 - s2) * p[0] + 2 * (1 - s2) * s2 * mx + s2 * s2 * ex, by = (1 - s2) * (1 - s2) * p[1] + 2 * (1 - s2) * s2 * my + s2 * s2 * ey; back += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(S * 0.45 * (1 - s2 * 0.4))}" fill="${C.bead}"/>`; }
    }
    const m = o.members ? o.members[i % o.members.length] : '#ffc46b';
    const lc = /^#ff/i.test(m) ? C.person : C.agent;
    const ph = ((T / 4) % 1) * 1.6 - 0.3, wave = Math.exp(-Math.pow((q - ph) / 0.07, 2));
    const pl = S * (5 + 2 * r()) * (1 - 0.4 * q) * (o.bold ? 1.35 : 1), pw = pl * 0.62;
    const down = side * 18 + (r() - 0.5) * 20;
    const flask = `M0,0 C${f(pw * 0.35)},${f(pl * 0.15)} ${f(pw * 0.95)},${f(pl * 0.4)} ${f(pw * 0.8)},${f(pl * 0.78)} C${f(pw * 0.6)},${f(pl * 1.08)} ${f(-pw * 0.6)},${f(pl * 1.08)} ${f(-pw * 0.8)},${f(pl * 0.78)} C${f(-pw * 0.95)},${f(pl * 0.4)} ${f(-pw * 0.35)},${f(pl * 0.15)} 0,0Z`;
    const pop = o.t === undefined ? 1 : 1 + 0.25 * wave; // the wave of light, by day, is a little swell
    if (o.lit) {
      // a lit bulb: round, saturated, a white core, hanging on a short neck
      const bw = pl * 0.42, cy0 = pl * 0.68;
      const bulb = `M${f(-bw * 0.3)},0 L${f(bw * 0.3)},0 C${f(bw * 0.9)},${f(pl * 0.22)} ${f(bw)},${f(pl * 0.4)} ${f(bw)},${f(cy0)} C${f(bw)},${f(pl * 1.02)} ${f(-bw)},${f(pl * 1.02)} ${f(-bw)},${f(cy0)} C${f(-bw)},${f(pl * 0.4)} ${f(-bw * 0.9)},${f(pl * 0.22)} ${f(-bw * 0.3)},0Z`;
      lights += `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(down)}) scale(${f(o.t === undefined ? 1 : 1 + 0.12 * wave)})"><path d="${bulb}" fill="${sat(lc)}" stroke="${/^#ff/i.test(lc) ? '#d9741a' : '#1d8fc2'}" stroke-width="${f(o.lineW ?? S * 0.2)}" stroke-linejoin="round"/><circle cx="0" cy="${f(cy0)}" r="${f(bw * 0.6)}" fill="#fffdf7" opacity=".45"/><circle cx="0" cy="${f(cy0)}" r="${f(bw * 0.3)}" fill="#fffdf7"/></g>`;
    } else if (o.clear) {
      lights += `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(down)})"><path d="${flask}" fill="rgba(150,205,230,.12)" stroke="rgba(18,70,100,.38)" stroke-width="${f(S * 0.09)}"/><circle cx="0" cy="${f(pl * 0.74)}" r="${f(pw * (o.bold ? 1.35 : 0.78))}" fill="${sat(lc)}"/><circle cx="0" cy="${f(pl * 0.74)}" r="${f(pw * (o.bold ? 0.5 : 0.36))}" fill="#fffdf7"/></g>`;
    } else
    lights += `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(down)})"><path d="${flask}" fill="${lc}" ${line} transform="scale(${f(pop)})"/><circle cx="${f(-pw * 0.18)}" cy="${f(pl * 0.55)}" r="${f(pw * 0.2)}" fill="#fff" opacity=".9"/></g>`;
  }
  const h0 = sp.at(0);
  const rot = Math.atan2(h0.t[1], h0.t[0]) * 180 / Math.PI - 90;
  const fl = `<g transform="translate(${f(h0.p[0])},${f(h0.p[1])}) rotate(${f(rot)})"><ellipse rx="${f(S * 2.5)}" ry="${f(S * 3.4)}" fill="${C.float}" ${line}/><ellipse cx="${f(-S * 0.8)}" cy="${f(-S * 1.2)}" rx="${f(S * 0.7)}" ry="${f(S * 1)}" fill="#fff"/></g>`;
  return `${wash}${back}${body}${lights}${bells}${fl}`;
}
