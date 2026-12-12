// Avatars: each person and each agent is one individual of the colony, drawn alone.
// Seeded by the identity's name, so it's the same everywhere it appears and unlike its neighbors.
import { rng, hash } from './colony.ts';

export type Kind = 'person' | 'agent';
const WARM = ['#ffc46b', '#ffb35c', '#ffd27a', '#ffa772', '#ffcf9a'];
const COOL = ['#8fe3ff', '#7fcfff', '#9cf0e4', '#a8c6ff', '#b6f0ff'];
const f = (n: number) => n.toFixed(2);
let uid = 0;

/** The kinds of individual a colony is made of. Each identity is one, chosen by its name. */
export const MORPHS = ['flask', 'palpon', 'bell', 'berries', 'coil'] as const;

/** One individual in its own round of deep water. `size` in CSS pixels. */
export function avatar(name: string, kind: Kind, size: number, o: { ground?: string; ring?: boolean; morph?: (typeof MORPHS)[number]; paper?: boolean; toon?: boolean; lit?: boolean; clear?: boolean } = {}) {
  if (o.toon || o.lit || o.clear) o = { ...o, paper: true }; // by day: the toon drawing, on paper's inks where it doesn't set its own
  const r = rng(hash(name + '/' + kind));
  const id = 'av' + uid++;
  const small = size < 28;
  const lc0 = (kind === 'person' ? WARM : COOL)[Math.floor(r() * 5)];
  // on paper, light is a bloom of saturated color around a white core
  const lc = o.toon ? (kind === 'person' ? ['#ffb703', '#ff9f1c', '#ffc93c', '#ff8a3d', '#f4a259'] : ['#2ec4f1', '#3a9bff', '#2ad1b5', '#6c8cff', '#47d3f5'])[WARM.indexOf(lc0) >= 0 ? WARM.indexOf(lc0) : COOL.indexOf(lc0)] : o.paper ? (kind === 'person' ? ['#ff9a14', '#ff8a1f', '#f5a300', '#ff7a2e', '#f29a3a'] : ['#14aee6', '#1d9ff0', '#12b8b0', '#4f7bf0', '#1fc0e0'])[WARM.indexOf(lc0) >= 0 ? WARM.indexOf(lc0) : COOL.indexOf(lc0)] : lc0;
  const morph = o.morph ?? MORPHS[Math.floor(r() * MORPHS.length)];
  const tilt = (r() - 0.5) * 50;
  const INK = '#1d3550';
  const glass = o.lit ? `fill="rgba(190,228,245,.55)" stroke="#2f86b8" stroke-width="${small ? 3.4 : 1.8}" stroke-linejoin="round"` : o.toon ? `fill="#bfe6f6" stroke="${INK}" stroke-width="${small ? 4.2 : 2.4}" stroke-linejoin="round"` : o.paper ? `fill="rgba(40,110,160,.07)" stroke="#1c5680" stroke-opacity=".7" stroke-width="${small ? 2.6 : 1.3}"` : `fill="rgba(170,225,255,.10)" stroke="#cdeeff" stroke-opacity=".62" stroke-width="${small ? 2.6 : 1.3}"`;
  const light = (x: number, y: number, R: number) => o.lit ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.6)}" fill="${lc}" opacity=".55" filter="url(#${id}g)" style="mix-blend-mode:multiply"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 1.25)}" fill="${lc}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.8)}" fill="#fffdf7" opacity=".45"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.42)}" fill="#fffdf7"/>` : o.toon ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 1.5)}" fill="${lc}" stroke="${INK}" stroke-width="${small ? 3.6 : 2}"/><circle cx="${f(x - R * 0.45)}" cy="${f(y - R * 0.45)}" r="${f(R * 0.45)}" fill="#fff"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.1)}" fill="${lc}" opacity="${o.paper ? 0.45 : 0.55}" filter="url(#${id}g)"${o.paper ? ' style="mix-blend-mode:multiply"' : ''}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${lc}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.45)}" fill="#fffaf0"/>`;
  // a fragment of the body it belongs to, entering from the edge at its own angle
  const sa = r() * Math.PI * 2, sx = 50 + Math.cos(sa) * 70, sy = 50 + Math.sin(sa) * 70;
  let body = '', thread = '', cx = 50, cy = 50;
  const k = small ? 1.25 : 1; // fatter when small
  if (morph === 'flask') {
    const pw = (13 + r() * 7) * k, pl = 50 + r() * 10, nk = 0.15 + r() * 0.25;
    body = `<path d="M0,${f(-pl / 2)} C${f(pw * 0.45)},${f(-pl / 2 + pl * nk)} ${f(pw * 1.05)},${f(pl * 0.12)} 0,${f(pl / 2)} C${f(-pw * 1.05)},${f(pl * 0.12)} ${f(-pw * 0.45)},${f(-pl / 2 + pl * nk)} 0,${f(-pl / 2)}Z" ${glass}/>` + light(0, pl * 0.18, pw * 0.42);
    cx = 0; cy = -pl / 2;
  } else if (morph === 'palpon') {
    const pl = 64 + r() * 10, pw = (6 + r() * 3) * k, bend = (r() - 0.5) * 30;
    body = `<path d="M${f(-pw)},${f(-pl / 2)} Q${f(-pw + bend)},0 ${f(-pw * 0.4)},${f(pl / 2)} Q0,${f(pl / 2 + pw)} ${f(pw * 0.4)},${f(pl / 2)} Q${f(pw + bend)},0 ${f(pw)},${f(-pl / 2)}Z" ${glass}/>`;
    const n = small ? 2 : 3;
    for (let i = 0; i < n; i++) { const q = (i + 0.7) / (n + 0.2); body += light(bend * 0.5 * Math.sin(q * Math.PI), -pl / 2 + q * pl * 0.92, (3.2 - i * 0.5) * k); }
    cy = -pl / 2;
  } else if (morph === 'bell') {
    const w = (26 + r() * 8) * k, h = 34 + r() * 8;
    body = `<path d="M${f(-w)},${f(h / 2)} C${f(-w)},${f(-h * 0.9)} ${f(w)},${f(-h * 0.9)} ${f(w)},${f(h / 2)} Q0,${f(h / 2 - 16)} ${f(-w)},${f(h / 2)}Z" ${glass}/>` +
      (small ? '' : `<path d="M${f(-w * 0.6)},${f(h / 2 - 3)} C${f(-w * 0.6)},${f(-h * 0.45)} ${f(w * 0.6)},${f(-h * 0.45)} ${f(w * 0.6)},${f(h / 2 - 3)}" fill="none" stroke="${o.paper ? "#1c5680" : "#cdeeff"}" stroke-opacity=".3" stroke-width=".8"/><path d="M${f(-w * 0.55)},${f(-h * 0.3)} Q${f(-w * 0.2)},${f(-h * 0.55)} ${f(w * 0.2)},${f(-h * 0.52)}" fill="none" stroke="${o.paper ? '#1c5680' : '#fff'}" stroke-opacity="${o.paper ? 0.35 : 0.7}" stroke-width="1.2" stroke-linecap="round"/>`) +
      light(0, -h * 0.05, 5.5 * k);
    cy = -h * 0.42;
  } else if (morph === 'berries') {
    const n = small ? 3 : 4 + Math.floor(r() * 3);
    body = `<path d="M0,-30 Q${f(4 - r() * 8)},-8 0,6" fill="none" stroke="${o.paper ? "#1c5680" : "#cdeeff"}" stroke-opacity=".5" stroke-width="${small ? 2.4 : 1.2}"/>`;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r(), d = i === 0 ? 0 : 9 + r() * 4; const R = (small ? 9 : 7 + r() * 3); const x = Math.cos(a) * d, y = 12 + Math.sin(a) * d * 0.9; body += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" ${glass}/>` + light(x, y, R * 0.38); }
    cy = -30;
  } else {
    // coil: a long fishing tentacle wound into a spring, beaded with light
    const turns = 2.2 + r() * 1.2, R0 = (14 + r() * 6) * k;
    let d = 'M0,-36';
    const pts: [number, number][] = [];
    for (let i = 0; i <= 80; i++) { const q = i / 80, a = q * turns * Math.PI * 2; const R = R0 * (1 - q * 0.55); const x = Math.sin(a) * R, y = -26 + q * 56 + Math.cos(a) * R * 0.35; d += ` L${f(x)},${f(y)}`; pts.push([x, y]); }
    body = o.lit ? `<path d="${d}" fill="none" stroke="${lc}" stroke-width="${small ? 3.6 : 2}" stroke-linecap="round" stroke-linejoin="round"/>` : o.toon ? `<path d="${d}" fill="none" stroke="#1d3550" stroke-width="${small ? 6 : 3.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${lc}" stroke-width="${small ? 3 : 1.6}" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${d}" fill="none" stroke="${lc}" stroke-opacity=".75" stroke-width="${small ? 3.2 : 1.6}" stroke-linecap="round"/>`;
    const n = small ? 2 : 4 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) { const [x, y] = pts[Math.floor(((i + 1) / (n + 1)) * 80)]; body += light(x, y, (2.6 + (i === 0 ? 1.4 : 0)) * k); }
    cy = -36;
  }
  // attachment: the body fragment runs from the edge to the individual's top
  // it hangs from the colony's body, which passes out of frame on either side
  const side = Math.cos(sa) > 0 ? 1 : -1, sag = 6 + r() * 10;
  const sd = `M${f(-80 * side)},${f(cy - 30 - sag)} Q${f(-20 * side)},${f(cy - 4)} 0,${f(cy - 3)} T${f(80 * side)},${f(cy - 34 + sag)}`;
  const stem = small ? '' : o.lit ? `<path d="${sd}" fill="none" stroke="#ff9a3c" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>` : o.toon ? `<path d="${sd}" fill="none" stroke="#1d3550" stroke-width="5" stroke-linecap="round"/><path d="${sd}" fill="none" stroke="#ff8a3d" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M${f(-80 * side)},${f(cy - 30 - sag)} Q${f(-20 * side)},${f(cy - 4)} 0,${f(cy - 3)} T${f(80 * side)},${f(cy - 34 + sag)}" fill="none"  stroke="${o.paper ? '#c9772f' : '#ffd9a8'}" stroke-opacity=".55" stroke-width="1.7" stroke-linecap="round"/><path d="M0,${f(cy - 3)} L0,${f(cy + 1)}" stroke="${o.paper ? '#c9772f' : '#ffd9a8'}" stroke-opacity=".55" stroke-width="1.4"/>`;
  void sx; void sy;
  void cx; void thread;
  const g = small ? 2.2 : 3;
  const ground = o.ground ?? (o.lit || o.clear ? '#e6f4f8' : o.toon ? '#dcf0f5' : o.paper ? '#f7f6f2' : '#071019');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${name}"><defs>
<clipPath id="${id}c"><circle cx="50" cy="50" r="50"/></clipPath>
<filter id="${id}g" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${g}"/></filter>
<radialGradient id="${id}r" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="${lc}" stop-opacity=".2"/><stop offset="1" stop-color="${lc}" stop-opacity="0"/></radialGradient></defs>
<g clip-path="url(#${id}c)"><rect width="100" height="100" fill="${ground}"/>${o.paper ? '' : `<rect width="100" height="100" fill="url(#${id}r)"/>`}
<g transform="translate(50,${f(small ? 50 : 54)}) rotate(${f(tilt)}) scale(${small ? 1.22 : 1.08})">${stem}${body}</g></g>
${o.ring ? `<circle cx="50" cy="50" r="49.3" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="1.4"/>` : ''}</svg>`;
}
