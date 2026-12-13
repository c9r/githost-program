// lr-room's mark directions for githost: what the colony is that no single critter is.
// Pure SVG strings in a 100 box. `ink` draws the one-color silhouette; `color` the full mark for a ground.
export type Ground = 'day' | 'night';
export const GROUND = { day: { paper: '#fbfaf7', ink: '#1f2328', glass: '#19648c', glassHi: '#4aa3cf', amber: '#ff9a14' }, night: { paper: '#1a1e24', ink: '#ebe8e3', glass: '#8fe3ff', glassHi: '#d6f6ff', amber: '#ffc46b' } };
const f = (n: number) => n.toFixed(2);

// ——— A. The float: the crested sail at the colony's head, from which every individual hangs. ———
export const FLOAT = 'M9,63 C6,52 17,45 29,47 C32,35 41,29 48,36 C52,25 62,22 67,32 C72,24 83,27 83,39 C92,43 95,55 87,62 C75,73 33,77 9,63Z';
/** A2: the float riding the waterline, the colony's threads below it as three lights. */
export function float(g: Ground | 'ink', o: { threads?: boolean } = {}) {
  if (g === 'ink') return `<path d="${FLOAT}" fill="currentColor"/>${o.threads ? threads('currentColor', 'currentColor') : ''}`;
  const c = GROUND[g];
  const id = 'fl' + g[0] + (o.threads ? 't' : '');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.glassHi}"/><stop offset=".55" stop-color="${c.glass}"/><stop offset="1" stop-color="${c.glass}"/></linearGradient></defs>
  <path d="${FLOAT}" fill="url(#${id})"/>
  <path d="M30,48 C34,38 41,33 47,38 M49,36 C53,28 61,26 66,33 M68,33 C73,28 81,30 82,39" fill="none" stroke="${g === 'day' ? '#ffffff' : '#ffffff'}" stroke-opacity="${g === 'day' ? 0.55 : 0.6}" stroke-width="2.4" stroke-linecap="round"/>
  ${o.threads ? threads(c.glass, c.amber) : ''}`;
}
function threads(stroke: string, light: string) {
  return [[34, 70, 88], [52, 71, 94], [70, 67, 86]].map(([x, y0, y1], i) => `<path d="M${x},${y0} L${x - 2 + i},${y1}" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${x - 2 + i}" cy="${y1 + 1}" r="4.6" fill="${light}"/>`).join('');
}

// ——— B. The head from above: the ring of swimming bells around the float. Many cups, one ring. ———
function bellRing(n: number, twist: number, r0: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + twist, c = Math.cos(a), s = Math.sin(a);
    // a bell in local coords: +y is outward; its dome outermost, its mouth (concave) toward the center
    const pts = [[-13, r0], [-15, r0 + 16], [-9, r0 + 25], [0, r0 + 25], [9, r0 + 25], [15, r0 + 16], [13, r0], [0, r0 + 7]];
    const T = (p: number[]) => { const [x, y] = [p[0] * Math.cos(twist * 0.6) - (p[1] - r0) * Math.sin(twist * 0.6), p[0] * Math.sin(twist * 0.6) + (p[1] - r0) * Math.cos(twist * 0.6) + r0]; return f(50 + x * -s + y * c) + ',' + f(50 + x * c + y * s); };
    d += `M${T(pts[0])} C${T(pts[1])} ${T(pts[2])} ${T(pts[3])} C${T(pts[4])} ${T(pts[5])} ${T(pts[6])} Q${T(pts[7])} ${T(pts[0])}Z`;
  }
  return d;
}
export function ring(g: Ground | 'ink', o: { n?: number; twist?: number } = {}) {
  const n = o.n ?? 5, tw = o.twist ?? 0, d = bellRing(n, tw, 15);
  if (g === 'ink') return `<path d="${d}" fill="currentColor"/><circle cx="50" cy="50" r="8" fill="currentColor"/>`;
  const c = GROUND[g];
  return `<path d="${d}" fill="${c.glass}"/><circle cx="50" cy="50" r="8.5" fill="${c.amber}"/><circle cx="50" cy="50" r="3.6" fill="#fffaf0"/>`;
}

export const svg = (inner: string, size: number, color?: string) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block;flex-shrink:0;${color ? `color:${color}` : ''}" aria-hidden="true">${inner}</svg>`;

// ——— A, second drawing: a man-o'-war float. A bladder, round at the rear, its tail pointed and upturned, one smooth crest. ———
export const BLADDER = 'M13,67 C4,59 9,45 24,45 C33,45 37,30 50,30 C61,30 65,40 73,38 C80,36 85,29 93,23 C94,36 89,48 82,56 C71,68 31,75 13,67Z';
const CREST = 'M24,45 C33,45 37,30 50,30 C61,30 65,40 73,38 C80,36 85,29 93,23';
export function bladder(g: Ground | 'ink', o: { strand?: boolean } = {}) {
  const strand = (stroke: string, light: string, w: number) => `<path d="M30,70 C30,80 22,84 20,93" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>` + [[29, 78, 3.6], [24, 86, 3.2], [20, 94, 2.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${light}"/>`).join('');
  if (g === 'ink') return `<path d="${BLADDER}" fill="currentColor"/>${o.strand ? strand('currentColor', 'currentColor', 3) : ''}`;
  const c = GROUND[g], id = 'bl' + g[0] + (o.strand ? 's' : '');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${c.glassHi}"/><stop offset=".6" stop-color="${c.glass}"/></linearGradient></defs>
  <path d="${BLADDER}" fill="url(#${id})"/><path d="${CREST}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round"/>${o.strand ? strand(c.glass, c.amber, 2.6) : ''}`;
}

// ——— C. The swimming column: the colony's bells, two files, interlocked, the float at the crown. ———
export function column(g: Ground | 'ink') {
  const cup = (x: number, y: number, w: number, rot: number) => `<path transform="translate(${x},${y}) rotate(${rot})" d="M${-w},${w * 0.55} C${-w * 1.1},${-w * 0.5} ${-w * 0.6},${-w} 0,${-w} C${w * 0.6},${-w} ${w * 1.1},${-w * 0.5} ${w},${w * 0.55} Q0,${w * 0.15} ${-w},${w * 0.55}Z"/>`;
  const cups = [cup(42, 33, 15, -14), cup(60, 47, 14, 12), cup(43, 62, 13, -12), cup(59, 75, 11, 10)].join('');
  if (g === 'ink') return `<g fill="currentColor">${cups}<ellipse cx="51" cy="12" rx="6" ry="7.5"/></g>`;
  const c = GROUND[g];
  return `<g fill="${c.glass}">${cups}</g><ellipse cx="51" cy="12" rx="6.5" ry="8" fill="${c.amber}"/><ellipse cx="49.5" cy="10" rx="2.4" ry="3" fill="#fffaf0"/>`;
}

// ——— A, third drawing: the float as Physalia has it, a pill-shaped bladder with a frilled sail standing on it. ———
export const PILL = 'M10,66 C6,55 15,47 29,48 C45,49 62,46 76,44 C88,42 96,48 93,58 C90,68 76,73 56,74 C34,75 14,76 10,66Z';
export const SAIL = 'M25,44 C27,34 33,24 41,20 C45,26 48,27 52,22 C56,17 61,15 66,19 C64,25 67,28 72,27 C76,26 80,28 82,32 C78,37 76,39 74,40 C58,42 40,45 25,44Z';
/** `lights`: the float carries three lights (one warm, two cool), cut through it in the one-color version. */
export function physalia(g: Ground | 'ink', o: { lights?: boolean } = {}) {
  const L = [[34, 62, 5.2, 'amber'], [52, 63, 4.6, 'glassHi'], [69, 59, 4.2, 'glassHi']] as const;
  if (g === 'ink') {
    const holes = o.lights ? L.map(([x, y, r]) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`).join('') : '';
    return `<path d="${PILL}${holes}" fill="currentColor" fill-rule="evenodd"/><path d="${SAIL}" fill="currentColor"/>`;
  }
  const c = GROUND[g], id = 'ph' + g[0] + (o.lights ? 'l' : '');
  const sailFill = g === 'day' ? '#7cc4e6' : '#cfeffc';
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.glassHi}"/><stop offset=".7" stop-color="${c.glass}"/></linearGradient></defs>
  <path d="${SAIL}" fill="${sailFill}"/><path d="M41,20 C45,26 48,27 52,22 C56,17 61,15 66,19 C64,25 67,28 72,27 C76,26 80,28 82,32" fill="none" stroke="${c.glass}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="${PILL}" fill="url(#${id})"/><path d="M22,52 C40,53 60,50 80,47" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round"/>
  ${o.lights ? L.map(([x, y, r, k]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k === 'amber' ? c.amber : g === 'day' ? '#ffffff' : '#ffffff'}"/>${k === 'amber' ? '' : `<circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${g === 'day' ? '#14aee6' : '#8fe3ff'}"/>`}`).join('') : ''}`;
}

// ——— P. The float as one body: a plump bladder on its side, its tip curled up, one smooth crest; warm at the rear, cool at the tip. ———
export const BODY = 'M14,62 C8,48 22,36 38,37 C46,30 58,28 66,34 C72,26 82,20 90,24 C95,27 94,35 88,37 C84,38 82,35 84,32 C80,33 78,38 80,44 C86,56 74,70 54,72 C36,74 18,72 14,62Z';
export function body(g: Ground | 'ink') {
  if (g === 'ink') return `<path d="${BODY}" fill="currentColor"/>`;
  const c = GROUND[g], id = 'bo' + g[0];
  const warm = g === 'day' ? '#ff9a14' : '#ffc46b', cool = g === 'day' ? '#14aee6' : '#8fe3ff', mid = g === 'day' ? '#19648c' : '#a9e6ff';
  return `<defs><linearGradient id="${id}" x1="0" y1=".5" x2="1" y2=".35"><stop offset=".05" stop-color="${warm}"/><stop offset=".45" stop-color="${mid}"/><stop offset=".95" stop-color="${cool}"/></linearGradient></defs>
  <path d="${BODY}" fill="url(#${id})"/><path d="M24,50 C30,42 40,40 47,41 M52,38 C58,34 64,35 68,39" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.8" stroke-linecap="round"/>`;
}

// ——— H. The colony's curl: one tapered stroke from the float, curling back, its lights cut through it. ———
export function taper(pts: [number, number][], w0: number, w1: number) {
  // sample a Catmull-Rom through pts and emit a filled outline whose width falls from w0 to w1
  const raw: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let t = 0; t < 1; t += 0.05) { const t2 = t * t, t3 = t2 * t; raw.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)) as [number, number]); } }
  raw.push(pts[pts.length - 1]);
  const L: string[] = [], R: string[] = [];
  raw.forEach((p, i) => { const a = raw[Math.max(0, i - 1)], b = raw[Math.min(raw.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / (raw.length - 1))) / 2; L.push(`${f(p[0] - dy / l * w)},${f(p[1] + dx / l * w)}`); R.push(`${f(p[0] + dy / l * w)},${f(p[1] - dx / l * w)}`); });
  return { d: `M${L.join('L')}L${R.reverse().join('L')}Z`, raw };
}
const CURL: [number, number][] = [[30, 24], [40, 30], [62, 34], [74, 50], [66, 70], [46, 76], [36, 66], [44, 56], [54, 58]];
export function curl(g: Ground | 'ink') {
  const { d, raw } = taper(CURL, 15, 4);
  const at = (q: number) => raw[Math.floor(q * (raw.length - 1))];
  const lights = [0.3, 0.5, 0.68].map((q, i) => ({ p: at(q), r: [3.2, 2.9, 2.4][i] }));
  const hole = (x: number, y: number, r: number) => `M${f(x - r)},${f(y)} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
  if (g === 'ink') return `<path d="${d}${lights.map((l) => hole(l.p[0], l.p[1], l.r)).join('')}" fill="currentColor" fill-rule="evenodd"/><circle cx="24" cy="21" r="9" fill="currentColor"/>`;
  const c = GROUND[g];
  return `<path d="${d}" fill="${c.glass}"/><circle cx="24" cy="21" r="9.5" fill="${c.amber}"/><circle cx="21.5" cy="18.5" r="3.2" fill="#fffaf0"/>${lights.map((l, i) => `<circle cx="${f(l.p[0])}" cy="${f(l.p[1])}" r="${l.r}" fill="${i === 1 ? c.amber : '#ffffff'}"/>`).join('')}`;
}

// ——— H, second drawing: the colony's curl, a longer swoop into a spiral. `small` drops the lights for 16px. ———
const SWOOP: [number, number][] = [[30, 22], [48, 20], [66, 28], [77, 45], [74, 64], [60, 77], [42, 77], [31, 66], [33, 52], [45, 46], [55, 52], [54, 61]];
export function swoop(g: Ground | 'ink', o: { small?: boolean } = {}) {
  const { d, raw } = taper(SWOOP, o.small ? 19 : 17, o.small ? 7 : 4.5);
  const at = (q: number) => raw[Math.floor(q * (raw.length - 1))];
  const L = o.small ? [] : [{ p: at(0.27), r: 3.8 }, { p: at(0.47), r: 3.4 }];
  const hole = (x: number, y: number, r: number) => `M${f(x - r)},${f(y)} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
  const fr = o.small ? 12 : 10.5;
  if (g === 'ink') return `<path d="${d}${L.map((l) => hole(l.p[0], l.p[1], l.r)).join('')}" fill="currentColor" fill-rule="evenodd"/><circle cx="22" cy="22" r="${fr}" fill="currentColor"/>`;
  const c = GROUND[g];
  return `<path d="${d}" fill="${c.glass}"/><circle cx="22" cy="22" r="${fr}" fill="${c.amber}"/><circle cx="19" cy="19" r="${fr * 0.34}" fill="#fffaf0"/>${L.map((l, i) => `<circle cx="${f(l.p[0])}" cy="${f(l.p[1])}" r="${l.r}" fill="${i ? '#ffffff' : c.amber}"/>`).join('')}`;
}

/** An app icon: the mark on its mood's ground, full bleed; the OS gives it its shape. No border. */
export function squircleless(g: Ground, inner: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512" role="img" aria-label="githost"><rect width="100" height="100" fill="${GROUND[g].paper}"/><g transform="translate(50,50) scale(.68) translate(-50,-50)">${inner}</g></svg>`;
}

// ——— G. Glass back, the float first. Body: translucent glass with a hairline highlight inside, no outline.
// The float: a warm lit core that survives at 16px. The body: an open hook, never a closed spiral (not a spinner). ———
const HOOK2: [number, number][] = [[52, 52], [60, 64], [62, 78], [52, 90], [38, 90], [32, 80], [38, 72]];
const HOOK1: [number, number][] = [[58, 50], [70, 60], [74, 76], [64, 90], [48, 92], [38, 84], [42, 74]];
function glassBody(g: Ground, d: string, hi: string, id: string) {
  const c = GROUND[g];
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.glassHi}" stop-opacity="${g === 'day' ? 0.9 : 0.95}"/><stop offset="1" stop-color="${c.glass}" stop-opacity="${g === 'day' ? 0.9 : 0.75}"/></linearGradient></defs><path d="${d}" fill="url(#${id})"/><path d="${hi}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`;
}
function lamp(g: Ground, cx: number, cy: number, r: number, id: string) {
  const c = GROUND[g];
  return `<defs><radialGradient id="${id}" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#fffaf0"/><stop offset=".35" stop-color="${c.amber}"/><stop offset="1" stop-color="${g === 'day' ? '#f07f00' : '#ffb347'}"/></radialGradient><filter id="${id}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r * 0.28}"/></filter></defs>
  <circle cx="${cx}" cy="${cy}" r="${r * 1.25}" fill="${c.amber}" opacity="${g === 'day' ? 0.28 : 0.4}" filter="url(#${id}b)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
}
const pathAlong = (pts: [number, number][]) => { let d = `M${pts[0][0]},${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(pts.length - 1, i + 1)]; d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]},${p2[1]}`; } return d; };
/** G2: the curl reworked. A big lit float; the body one open hook of glass. */
export function lantern(g: Ground | 'ink', o: { small?: boolean } = {}) {
  const t = taper(HOOK2, o.small ? 18 : 15, o.small ? 8 : 5);
  const R = o.small ? 25 : 22;
  if (g === 'ink') return `<path d="${t.d}" fill="currentColor"/><circle cx="40" cy="34" r="${R}" fill="currentColor"/>`;
  return glassBody(g, t.d, pathAlong(HOOK2.slice(0, 5).map(([x, y]) => [x + 2.2, y - 1] as [number, number])), 'lt' + g[0] + (o.small ? 's' : '')) + lamp(g, 40, 34, R, 'ltl' + g[0] + (o.small ? 's' : ''));
}
/** G1: the lit float. A glass float holding one warm core; the body a short hook below it. */
export function litFloat(g: Ground | 'ink', o: { small?: boolean } = {}) {
  const t = taper(HOOK1, o.small ? 16 : 13, o.small ? 7 : 4.5);
  const F = 'M14,38 C14,20 30,10 48,10 C68,10 84,22 84,38 C84,52 70,58 50,58 C28,58 14,52 14,38Z';
  if (g === 'ink') { const r = o.small ? 9 : 8; return `<path d="${t.d}" fill="currentColor"/><path d="${F}M${49 - r},36 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z" fill="currentColor" fill-rule="evenodd"/>`; }
  const c = GROUND[g], id = 'lf' + g[0] + (o.small ? 's' : '');
  return glassBody(g, t.d, pathAlong(HOOK1.slice(0, 5).map(([x, y]) => [x + 2, y - 1] as [number, number])), id + 'b') +
    `<defs><radialGradient id="${id}f" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity="${g === 'day' ? 0.95 : 0.35}"/><stop offset="1" stop-color="${c.glassHi}" stop-opacity="${g === 'day' ? 0.85 : 0.55}"/></radialGradient></defs><path d="${F}" fill="url(#${id}f)"/><path d="${F}" fill="none" stroke="${c.glass}" stroke-opacity="${g === 'day' ? 0.55 : 0.6}" stroke-width="1.8"/>` +
    lamp(g, 49, 36, o.small ? 14 : 12, id + 'l') + `<path d="M24,30 C28,21 38,17 47,17" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.4" stroke-linecap="round"/>`;
}

// ——— H, third drawing: the solid curl with its float grown to a head that survives at 16px. ———
const SWOOP3: [number, number][] = [[40, 30], [58, 26], [74, 36], [80, 54], [72, 71], [55, 79], [39, 73], [33, 59], [40, 48], [52, 47], [57, 56]];
export function curl3(g: Ground | 'ink', o: { small?: boolean } = {}) {
  const { d, raw } = taper(SWOOP3, o.small ? 17 : 15, o.small ? 7 : 4.5);
  const R = o.small ? 18 : 16, cx = 24, cy = 30;
  const at = (q: number) => raw[Math.floor(q * (raw.length - 1))];
  const L = o.small ? [] : [{ p: at(0.42), r: 3.4 }];
  const hole = (x: number, y: number, r: number) => `M${f(x - r)},${f(y)} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0Z`;
  const core = o.small ? 6.5 : 6;
  if (g === 'ink') return `<path d="${d}${L.map((l) => hole(l.p[0], l.p[1], l.r)).join('')}" fill="currentColor" fill-rule="evenodd"/><path d="M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0Z${hole(cx - 2, cy - 2, core)}" fill="currentColor" fill-rule="evenodd"/>`;
  const c = GROUND[g];
  return `<path d="${d}" fill="${c.glass}"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.amber}"/><circle cx="${cx - 2}" cy="${cy - 2}" r="${core}" fill="#fffaf0"/>${L.map((l) => `<circle cx="${f(l.p[0])}" cy="${f(l.p[1])}" r="${l.r}" fill="#ffffff"/>`).join('')}`;
}
