// Round 7: the mark as one critter, drawn in individual()'s own hand (its glass, its line weights, its light(),
// the colony's stem passing across the top). Four readings, each (mode, size) => SVG on the app-icon tile.
import { CREATURE, spine, squircle, type Mode, type Pt } from "./colony.ts";

const f = (n: number) => n.toFixed(2);
const WARM = { day: CREATURE.day.person, night: CREATURE.night.person };
const COOL = { day: CREATURE.day.agent, night: CREATURE.night.agent };
type Kit = {
  day: boolean;
  glass: string;
  line: string;
  light: (x: number, y: number, R: number, c: string) => string;
  stem: (cy: number, side: number, sag: number) => string;
  warm: string;
  cool: string;
};
function kit(mode: Mode, id: string): Kit {
  const day = mode === "day";
  // exactly individual()'s materials, at its full size
  const glass = day
    ? `fill="rgba(40,110,160,.07)" stroke="#1c5680" stroke-opacity=".7" stroke-width="1.3"`
    : `fill="rgba(170,225,255,.10)" stroke="#cdeeff" stroke-opacity=".62" stroke-width="1.3"`;
  const light = (x: number, y: number, R: number, c: string) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.1)}" fill="${c}" opacity="${day ? 0.45 : 0.55}" filter="url(#${id}b)"${day ? ' style="mix-blend-mode:multiply"' : ""}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.45)}" fill="#fffaf0"/>`;
  const sc = day ? "#c9772f" : CREATURE.night.body;
  const stem = (cy: number, side: number, sag: number) =>
    `<path d="M${f(-80 * side)},${f(cy - 30 - sag)} Q${f(-20 * side)},${f(cy - 4)} 0,${f(cy - 3)} T${f(80 * side)},${f(cy - 34 + sag)}" fill="none" stroke="${sc}" stroke-opacity=".55" stroke-width="1.7" stroke-linecap="round"/><path d="M0,${f(cy - 3)} L0,${f(cy + 1)}" stroke="${sc}" stroke-opacity=".55" stroke-width="1.4"/>`;
  return { day, glass, line: day ? "#1c5680" : CREATURE.night.glass, light, stem, warm: WARM[mode], cool: COOL[mode] };
}
function frame(mode: Mode, size: number, id: string, inner: string, tilt: number, glowC: string, label: string, dy = 54) {
  const day = mode === "day";
  const ground = day ? CREATURE.day.ground : CREATURE.night.tile;
  const sq = squircle();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${label}"><defs><clipPath id="${id}c"><path d="${sq}"/></clipPath><filter id="${id}b" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>${day ? "" : `<radialGradient id="${id}r" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="${glowC}" stop-opacity=".2"/><stop offset="1" stop-color="${glowC}" stop-opacity="0"/></radialGradient>`}</defs><g clip-path="url(#${id}c)"><rect width="100" height="100" fill="${ground}"/>${day ? "" : `<rect width="100" height="100" fill="url(#${id}r)"/>`}<g transform="translate(50,${dy}) rotate(${tilt}) scale(1.08)">${inner}</g></g>${day ? `<path d="${sq}" fill="none" stroke="${CREATURE.day.tileEdge}" stroke-width="${f(100 / size)}"/>` : ""}</svg>`;
}
// the curl-G's spine, centered on 0 and scaled to a critter's body (about 46 across)
const G: Pt[] = [
  [72.5, 31], [61, 28.2], [48.7, 26.6], [37.3, 27.5], [27.7, 34.1], [21.6, 44.2], [20.2, 55.7], [24.5, 66.6],
  [32.9, 74.7], [43.8, 78.8], [55.2, 76.7], [64, 69.2], [66.9, 58], [61.5, 48.6], [53.5, 47.6], [48.5, 50],
].map(([x, y]) => [(x - 46) * 0.82, (y - 54) * 0.82] as Pt);
const ptsD = (a: Pt[]) => "M" + a.map((p) => p.map(f).join(",")).join("L");

// ——— A: the coil-G. A single fishing tentacle wound once into the curl-G, beaded with light, warm at its root
// (where it hangs from the stem) and cool toward the tip: a person and agents along one line ———
export function coilG(mode: Mode, size: number) {
  const id = `ka${mode[0]}${size}`,
    k = kit(mode, id);
  const sp = spine(G);
  const head = sp.at(0).p;
  let s = k.stem(head[1] - 4, 1, 9);
  s += `<path d="M0,${f(head[1] - 3)} Q${f(head[0] * 0.5)},${f(head[1] - 5)} ${f(head[0])},${f(head[1])}" fill="none" stroke="${k.warm}" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>`;
  const line = Array.from({ length: 120 }, (_, i) => sp.at(i / 119).p);
  s += `<defs><linearGradient id="${id}l" gradientUnits="userSpaceOnUse" x1="${f(head[0])}" y1="${f(head[1])}" x2="0" y2="20"><stop offset="0" stop-color="${k.warm}"/><stop offset="1" stop-color="${k.cool}"/></linearGradient></defs>`;
  s += `<path d="${ptsD(line)}" fill="none" stroke="url(#${id}l)" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>`;
  const beads: [number, number, boolean][] = [[0.02, 4.2, true], [0.3, 2.6, true], [0.52, 3, false], [0.74, 2.6, false], [0.98, 3.4, false]];
  for (const [u, r, w] of beads) {
    const p = sp.at(u).p;
    s += k.light(p[0], p[1], r, w ? k.warm : k.cool);
  }
  return frame(mode, size, id, s, -6, k.warm, "A: the coil-G");
}

// ——— B: the palpon-G. The tube-shaped individual (a palpon), its glass body curled into the curl-G, lights inside ———
export function palponG(mode: Mode, size: number) {
  const id = `kb${mode[0]}${size}`,
    k = kit(mode, id);
  const sp = spine(G);
  const N = 120,
    L: Pt[] = [],
    R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      { p, t } = sp.at(u);
    const w = (u < 0.08 ? 3.2 + 3.2 * Math.sqrt(u / 0.08) : 6.4 - 3.4 * Math.pow((u - 0.08) / 0.92, 1.1)) * (u > 0.96 ? Math.sqrt(Math.max(0.15, 1 - Math.pow((u - 0.96) / 0.04, 2))) : 1);
    L.push([p[0] - t[1] * w, p[1] + t[0] * w]);
    R.push([p[0] + t[1] * w, p[1] - t[0] * w]);
  }
  const body = `${ptsD(L)}L${[...R].reverse().map((p) => p.map(f).join(",")).join("L")}Z`;
  const head = sp.at(0).p;
  let s = k.stem(head[1] - 6, 1, 9);
  s += `<path d="${body}" ${k.glass} stroke-linejoin="round"/>`;
  // its inner line and a highlight, as the bell draws them
  const inner = Array.from({ length: 80 }, (_, i) => sp.at(0.04 + (i / 79) * 0.88).p);
  s += `<path d="${ptsD(inner)}" fill="none" stroke="${k.line}" stroke-opacity=".22" stroke-width=".8"/>`;
  const hi = Array.from({ length: 30 }, (_, i) => {
    const { p, t } = sp.at(0.06 + (i / 29) * 0.26);
    return [p[0] - t[1] * 3.4, p[1] + t[0] * 3.4] as Pt;
  });
  s += `<path d="${ptsD(hi)}" fill="none" stroke="${k.day ? "#1c5680" : "#fff"}" stroke-opacity="${k.day ? 0.3 : 0.6}" stroke-width="1.2" stroke-linecap="round"/>`;
  for (const [u, r, w] of [[0.1, 4.2, true], [0.48, 3.2, false], [0.8, 2.6, false]] as [number, number, boolean][]) {
    const p = sp.at(u).p;
    s += k.light(p[0], p[1], r, w ? k.warm : k.cool);
  }
  return frame(mode, size, id, s, -4, k.warm, "B: the palpon-G");
}

// ——— C: the flask-G. A flask individual whose neck runs on and curls: the bulb with its warm light is the G's head,
// at the top right where the curl-G's float was, and the glass tapers around the bowl to a fine tip at the bar ———
export function flaskG(mode: Mode, size: number) {
  const id = `kc${mode[0]}${size}`,
    k = kit(mode, id);
  const sp = spine(G);
  const N = 140,
    L: Pt[] = [],
    R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      { p, t } = sp.at(u);
    // a flask's bulb at the head, a waist, then a long neck tapering to a hair
    const bulb = 8.6 * Math.exp(-Math.pow((u - 0.035) / 0.07, 2));
    const neck = 3.4 * Math.pow(1 - u, 1.25) + 0.5;
    const w = Math.max(bulb, neck) * (u < 0.01 ? Math.sqrt(u / 0.01) : 1);
    L.push([p[0] - t[1] * w, p[1] + t[0] * w]);
    R.push([p[0] + t[1] * w, p[1] - t[0] * w]);
  }
  const body = `${ptsD(L)}L${[...R].reverse().map((p) => p.map(f).join(",")).join("L")}Z`;
  const head = sp.at(0.035).p;
  let s = k.stem(sp.at(0).p[1] - 9, 1, 9);
  s += `<path d="${body}" ${k.glass} stroke-linejoin="round"/>`;
  const hi = Array.from({ length: 16 }, (_, i) => {
    const { p, t } = sp.at(0.0 + (i / 15) * 0.07);
    return [p[0] + t[1] * 5.2, p[1] - t[0] * 5.2] as Pt;
  });
  s += `<path d="${ptsD(hi)}" fill="none" stroke="${k.day ? "#1c5680" : "#fff"}" stroke-opacity="${k.day ? 0.35 : 0.7}" stroke-width="1.2" stroke-linecap="round"/>`;
  s += k.light(head[0], head[1], 4.4, k.warm);
  for (const [u, r] of [[0.45, 2.4], [0.72, 2.2]] as [number, number][]) {
    const p = sp.at(u).p;
    s += k.light(p[0], p[1], r, k.cool);
  }
  return frame(mode, size, id, s, -4, k.warm, "C: the flask-G");
}

// ——— D: berries along the curl. The gonophore cluster (berries), its glass spheres set along the curl-G, large
// at the root and smaller toward the tip, some lit warm, some cool ———
export function berryCurl(mode: Mode, size: number) {
  const id = `kd${mode[0]}${size}`,
    k = kit(mode, id);
  const sp = spine(G);
  const head = sp.at(0).p;
  let s = k.stem(head[1] - 8, 1, 10);
  s += `<path d="${ptsD(Array.from({ length: 100 }, (_, i) => sp.at(i / 99).p))}" fill="none" stroke="${k.line}" stroke-opacity=".45" stroke-width="1.1"/>`;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const u = 0.03 + (i / (n - 1)) * 0.95;
    const p = sp.at(u).p;
    const R = 7.2 - 4 * (i / (n - 1));
    s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(R)}" ${k.glass}/>`;
    if (i % 2 === 0) s += k.light(p[0], p[1], R * 0.4, i === 0 || i === 4 ? k.warm : k.cool);
  }
  return frame(mode, size, id, s, -4, k.warm, "D: berries along the curl");
}
