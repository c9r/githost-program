// The G critter told apart from Google's G. Each move keeps what makes the G critter strongest: one glass body in
// individual()'s hand (a 1.3-unit line, faint fill), the inner line along its inside (the glass's depth), the
// highlight, a person's light and an agent's in one body, and its hang from the colony's stem. It never thickens a line.
//
// Drawn from githost's master, brand/mark/g-critter.ts (main 2021e70b3): the same centerline, half-width profile,
// glass, inner line, highlight and lights. Only what each move names changes.
//
// What makes it read as Google's G: a near-perfect circle, upright, with a flat bar running into the center, and its
// warm light on the left and its cool one low, where Google's red-yellow and blue sit. Each move breaks one of those.
//   master   today's G critter, as drawn
//   hang     posture: it hangs from its stem as a creature does, turned on its hanging point, weight low
//   tall     construction: an upright egg, fuller low and narrow at the crown, as the critters' flask is
//   spur     the bar: no flat bar into the center; the tail turns in as a short spur, and a fishing tentacle drops
//   lights   the color: the cool light high on the left and the warm one low by the bar, away from Google's
//   hangspur hang and spur together
import { CREATURE, spine, squircle, type Mode, type Pt } from "../../longroom/room/kit/colony.ts";

export const MOVES = ["master", "hang", "tall", "spur", "lights", "hangspur", "turn", "one", "two"] as const;
/** The g board: today, hang (held for landing), and the lowercase gs. */
export const GS = ["master", "hang", "turn", "one", "two"] as const;
export type Move = (typeof MOVES)[number];
export const MOVE_NAMES: Record<Move, string> = {
  master: "today · the G critter as drawn",
  hang: "1 · hang: turned on its hanging point, weight low",
  tall: "2 · tall: an upright egg, full low, narrow at the crown",
  spur: "3 · spur: no bar into the center; a spur, and a tentacle drops",
  lights: "4 · lights: the cool one high on the left, the warm one low by the bar",
  hangspur: "5 · hang + spur together",
  turn: "g1 · turned over: the G critter rotated 180°, lit low",
  one: "g2 · single-story g: one stroke from the descender's tip, up the stem, round the bowl",
  two: "g3 · double-story g: a person's chamber above, an agent's below",
};

const f = (n: number) => n.toFixed(2);
const gauss = (u: number, c: number, s: number) => Math.exp(-(((u - c) / s) ** 2));
const smooth = (a: number, b: number, u: number) => {
  const x = Math.max(0, Math.min(1, (u - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

// the master's centerline: head at the top right, round the bowl, ending in the bar
const CURL: Pt[] = [
  [71, 33.5], [60, 28.6], [48, 27], [37, 28.6], [28, 34.5], [22, 44], [20.5, 55.5], [24.5, 66.5],
  [33, 74.5], [44, 78.6], [55, 77.2], [64, 71], [68.6, 62], [67.4, 55.6], [61.5, 53.6], [52.5, 54],
];
// the spur's: the same bowl, but the tail rises up the right side and turns in briefly, a spur, not a bar
const SPUR: Pt[] = [
  [71, 33.5], [60, 28.6], [48, 27], [37, 28.6], [28, 34.5], [22, 44], [20.5, 55.5], [24.5, 66.5],
  [33, 74.5], [44, 78.6], [55, 77.2], [64, 71], [69, 61.5], [70.2, 54.5], [66.5, 51.2],
];

// a single-story g in one stroke: from the descender's tip, hooking up into the stem, up it to the shoulder, then
// over the bowl, down its left and round its bottom, ending against the stem: the bowl closes on the stem
const ONE: Pt[] = [
  [31, 84], [43, 89.5], [56, 86], [62.5, 76], [63.5, 63], [63.5, 49], [63, 36], [60, 27.5], [51, 23.5], [39.5, 25],
  [30.5, 32.5], [27.5, 44], [31, 55], [40.5, 60.5], [52, 59.5], [59.5, 54],
];
// a double-story g in one stroke: the upper chamber round from its right, a link down and to the left, and the lower
// chamber swept round and closing back toward the link
const TWO: Pt[] = [
  [57.5, 31], [52, 25], [43.5, 24], [36.5, 29], [35, 37.5], [39.5, 44.5], [47.5, 46.5], [54.5, 42.5], [57.5, 35.5],
  [55, 47], [45, 52], [35, 55.5], [27.5, 64], [30, 74.5], [41, 81], [55, 80], [64, 72.5], [62.5, 62.5], [52, 57.5], [42, 57],
];

type Geo = { ctrl: Pt[]; sx: number; rot: number; hw: (u: number) => number; tent: boolean; lights: [number, number]; c?: Pt; inner?: [number, number] };
const masterHW = (u: number) => 1.3 + 6.4 * gauss(u, 0.43, 0.3) + 0.9 * smooth(0.7, 1, u);
const spurHW = (u: number) => 1.3 + 6.4 * gauss(u, 0.43, 0.3) + 0.6 * smooth(0.75, 1, u);
const GEO: Record<Move, Geo> = {
  master: { ctrl: CURL, sx: 1, rot: -4, hw: masterHW, tent: false, lights: [0.4, 0.66] },
  hang: { ctrl: CURL, sx: 1, rot: -27, hw: masterHW, tent: false, lights: [0.46, 0.68] },
  tall: { ctrl: CURL, sx: 0.78, rot: -4, hw: masterHW, tent: false, lights: [0.42, 0.66] },
  spur: { ctrl: SPUR, sx: 1, rot: -4, hw: spurHW, tent: true, lights: [0.4, 0.66] },
  lights: { ctrl: CURL, sx: 1, rot: -4, hw: masterHW, tent: false, lights: [0.64, 0.3] },
  hangspur: { ctrl: SPUR, sx: 1, rot: -27, hw: spurHW, tent: true, lights: [0.46, 0.68] },
  turn: { ctrl: CURL, sx: 1, rot: 180, hw: masterHW, tent: false, lights: [0.36, 0.14] },
  one: { ctrl: ONE, sx: 1, rot: 0, hw: (u) => 1.4 + 1.6 * smooth(0.04, 0.32, u) + 3.4 * gauss(u, 0.74, 0.2), tent: false, lights: [0.77, 0.1], c: [46, 56], inner: [0.42, 0.97] },
  two: { ctrl: TWO, sx: 1, rot: 0, hw: (u) => 1.6 + 1.6 * gauss(u, 0.2, 0.15) + 3.4 * gauss(u, 0.75, 0.16), tent: false, lights: [0.76, 0.2], c: [46, 54], inner: [0.05, 0.95] },
};

function body(g: Geo) {
  const a = (g.rot * Math.PI) / 180;
  const [cx0, cy0] = g.c ?? [46.5, 52.5];
  const pts = g.ctrl.map(([x, y]) => {
    const X = (x - cx0) * 0.9 * g.sx,
      Y = (y - cy0) * 0.9;
    return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)] as Pt;
  });
  return spine(pts);
}
function outlinePts(sp: ReturnType<typeof spine>, hw: (u: number) => number): Pt[] {
  const N = 160,
    L: Pt[] = [],
    R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      { p, t } = sp.at(u),
      w = hw(u);
    L.push([p[0] - t[1] * w, p[1] + t[0] * w]);
    R.push([p[0] + t[1] * w, p[1] - t[0] * w]);
  }
  const cap = (u: number, dir: 1 | -1) => {
    const { p, t } = sp.at(u),
      w = hw(u),
      out: Pt[] = [];
    for (let k = 1; k < 12; k++) {
      const an = (k / 12) * Math.PI;
      const n: Pt = dir === 1 ? [-t[1], t[0]] : [t[1], -t[0]];
      out.push([p[0] + n[0] * w * Math.cos(an) + dir * t[0] * w * Math.sin(an), p[1] + n[1] * w * Math.cos(an) + dir * t[1] * w * Math.sin(an)]);
    }
    return out;
  };
  return [...L, ...cap(1, 1), ...[...R].reverse(), ...cap(0, -1)];
}
const P = (pts: Pt[]) => "M" + pts.map((p) => p.map(f).join(",")).join("L");

/** The body's ink (glass only, no tentacle or stem) in the free drawing's coordinates: for setting it beside type. */
export function bodyInk(move: Move): [number, number, number, number] {
  const g = GEO[move];
  const ring = outlinePts(body(g), g.hw);
  const K = 1.08,
    dy = 55 - (g.tent ? 4 : 0);
  const xs = ring.map((p) => 50 + K * p[0]),
    ys = ring.map((p) => dy + K * p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

export type Opts = { ground?: "tile" | "round" | "none"; free?: boolean; stem?: boolean; label?: string; id?: string };

/** The G critter with one move made. On the tile by default; `free` for the lockup and the favicon (no ground, the
 * box trimmed to the ink, glows as gradients); `stem` keeps a short run of the colony's stem in the free drawing. */
export function gApart(move: Move, mode: Mode, size: number, o: Opts = {}) {
  const g = GEO[move];
  const day = mode === "day";
  const free = o.free === true;
  const id = o.id ?? `ga${move}${mode[0]}${String(size).replace(".", "_")}${free ? (o.stem ? "s" : "f") : (o.ground ?? "tile")[0]}`;
  const sp = body(g);
  const line = day ? "#1c5680" : CREATURE.night.glass;
  const warm = day ? CREATURE.day.person : CREATURE.night.person;
  const cool = day ? CREATURE.day.agent : CREATURE.night.agent;
  const sc = day ? "#c9772f" : CREATURE.night.body;
  const glass = day
    ? `fill="rgba(40,110,160,.07)" stroke="#1c5680" stroke-opacity=".7" stroke-width="1.3"`
    : `fill="rgba(170,225,255,.10)" stroke="#cdeeff" stroke-opacity=".62" stroke-width="1.3"`;
  const lk = free && size <= 64 ? 1.3 : 1;
  const light = (x: number, y: number, R0: number, c: string) => {
    const R = R0 * lk;
    return (
      (free
        ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2)}" fill="url(#${id}${c === warm ? "w" : "k"})"/>`
        : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.1)}" fill="${c}" opacity="${day ? 0.45 : 0.55}" filter="url(#${id}b)"${day ? ' style="mix-blend-mode:multiply"' : ""}/>`) +
      `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.45)}" fill="#fffaf0"/>`
    );
  };
  const side = (u0: number, u1: number, k: number, n = 60) =>
    P(Array.from({ length: n }, (_, i) => {
      const u = u0 + ((u1 - u0) * i) / (n - 1),
        { p, t } = sp.at(u),
        w = g.hw(u) * k;
      return [p[0] - t[1] * w, p[1] + t[0] * w] as Pt;
    }));
  const ring = outlinePts(sp, g.hw);
  // it hangs above its center of mass (weighted by the glass's width along the spine), as githost's master now does
  let mw = 0,
    mx = 0;
  for (let i = 0; i <= 100; i++) {
    const w = g.hw(i / 100);
    mw += w;
    mx += sp.at(i / 100).p[0] * w;
  }
  const cxm = mx / mw;
  const peak = ring.reduce((a, b) => (b[1] < a[1] ? b : a));
  const edge = ring.filter((p) => Math.abs(p[0] - cxm) < 1.2).reduce((a, b) => (b[1] < a[1] ? b : a));
  const top: Pt = [cxm, peak[1]];
  const reach = edge[1];
  let s = "";
  if (!free) s += `<path d="M-80,${f(top[1] - 38)} Q${f(top[0] - 22)},${f(top[1] - 4)} ${f(top[0])},${f(top[1] - 3)} T80,${f(top[1] - 26)}" fill="none" stroke="${sc}" stroke-opacity=".55" stroke-width="1.7" stroke-linecap="round"/><path d="M${f(top[0])},${f(top[1] - 3)} L${f(top[0])},${f(reach + 1)}" stroke="${sc}" stroke-opacity=".55" stroke-width="1.4"/>`;
  if (free && o.stem === true) {
    const x0 = top[0] - 24,
      x1 = top[0] + 24,
      yT = top[1] - 3;
    s += `<defs><linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="${f(x0)}" y1="0" x2="${f(x1)}" y2="0"><stop offset="0" stop-color="${sc}" stop-opacity="0"/><stop offset=".35" stop-color="${sc}" stop-opacity=".6"/><stop offset=".65" stop-color="${sc}" stop-opacity=".6"/><stop offset="1" stop-color="${sc}" stop-opacity="0"/></linearGradient></defs><path d="M${f(x0)},${f(yT - 4.5)} Q${f(top[0])},${f(yT + 1.5)} ${f(x1)},${f(yT - 6)}" fill="none" stroke="url(#${id}s)" stroke-width="1.7" stroke-linecap="round"/><path d="M${f(top[0])},${f(yT - 1)} L${f(top[0])},${f(top[1] + 1)}" stroke="${sc}" stroke-opacity=".55" stroke-width="1.4"/>`;
  }
  // the fishing tentacle: from the low belly, dropping below the body and curling, with an agent's bead at its end
  let tentEnd: Pt | null = null;
  if (g.tent) {
    const { p, t } = sp.at(0.55),
      w = g.hw(0.55);
    const b0: Pt = [p[0] - t[1] * w, p[1] + t[0] * w]; // the outside of the belly
    const pts: Pt[] = [];
    for (let i = 0; i <= 24; i++) {
      const q = i / 24;
      pts.push([b0[0] + 3 * Math.sin(q * Math.PI * 1.4) - q * 5, b0[1] + q * 15]);
    }
    s += `<path d="${P(pts)}" fill="none" stroke="${sc}" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/>`;
    tentEnd = pts[24]!;
  }
  s += `<path d="${P(ring)}Z" ${glass} stroke-linejoin="round"/>`;
  const [i0, i1] = g.inner ?? [0.05, g.ctrl === SPUR ? 0.9 : 0.86];
  s += `<path d="${side(i0, i1, -0.5)}" fill="none" stroke="${line}" stroke-opacity=".3" stroke-width=".8" stroke-linecap="round"/>`;
  s += `<path d="${side(0.13, 0.29, 0.6, 24)}" fill="none" stroke="${day ? "#1c5680" : "#fff"}" stroke-opacity="${day ? 0.35 : 0.7}" stroke-width="1.2" stroke-linecap="round"/>`;
  const h = sp.at(g.lights[0]).p,
    a = sp.at(g.lights[1]).p;
  s += light(h[0] + 0.6, h[1] + 1.2, 5, warm);
  s += light(a[0], a[1] + 0.6, 3.2, cool);
  if (tentEnd) s += light(tentEnd[0], tentEnd[1], 1.3, cool);

  const K = 1.08;
  const inner = `<g transform="translate(50,${f(55 - (g.tent ? 4 : 0))}) scale(${K})">${s}</g>`;
  const a11y = o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`;
  if (free) {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const [x, y] of [...ring, ...(tentEnd ? [tentEnd] : [])]) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    if (o.stem === true) y0 -= 7;
    const dy = 55 - (g.tent ? 4 : 0),
      pad = 4;
    const v = [50 + K * x0 - pad, dy + K * y0 - pad, K * (x1 - x0) + 2 * pad, K * (y1 - y0) + 2 * pad] as const;
    const gr = (k: string, c: string) =>
      `<radialGradient id="${id}${k}"><stop offset="0" stop-color="${c}" stop-opacity="${day ? 0.5 : 0.6}"/><stop offset=".45" stop-color="${c}" stop-opacity="${day ? 0.2 : 0.25}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.map(f).join(" ")}" width="${f((size * v[2]) / v[3])}" height="${size}" overflow="visible" ${a11y}><defs>${gr("w", warm)}${gr("k", cool)}</defs>${inner}</svg>`;
  }
  const ground = o.ground ?? "tile";
  const sq = squircle();
  const clip = ground === "round" ? `<circle cx="50" cy="50" r="50"/>` : `<path d="${sq}"/>`;
  const fill = ground === "none" ? "" : `<rect width="100" height="100" fill="${day ? CREATURE.day.ground : CREATURE.night.tile}"/>`;
  const glow = day || ground === "none" ? "" : `<rect width="100" height="100" fill="url(#${id}r)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" ${a11y}><defs><clipPath id="${id}c">${clip}</clipPath><filter id="${id}b" filterUnits="userSpaceOnUse" x="-60" y="-60" width="220" height="220"><feGaussianBlur stdDeviation="3"/></filter><radialGradient id="${id}r" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="${warm}" stop-opacity=".2"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#${id}c)">${fill}${glow}${inner}</g>${day && ground === "tile" ? `<path d="${sq}" fill="none" stroke="${CREATURE.day.tileEdge}" stroke-width="${f(100 / size)}"/>` : ""}</svg>`;
}
