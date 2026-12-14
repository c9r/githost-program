// githost's G as a critter: one individual of the colony whose glass body is the G.
// Drawn in individual()'s own hand (longroom/room/kit/colony.ts): the same glass (a 1.3-unit line, a faint
// fill), the bell's inner line and highlight, the same light() (blurred bloom, core, cream heart), hanging from
// the colony's stem as every critter does. Pure: (mode, size, opts) => SVG string.
import { CREATURE, spine, squircle, type Mode, type Pt } from "../../longroom/room/kit/colony.ts";

const f = (n: number) => n.toFixed(2);
const gauss = (u: number, c: number, s: number) => Math.exp(-(((u - c) / s) ** 2));
const smooth = (a: number, b: number, u: number) => {
  const x = Math.max(0, Math.min(1, (u - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

// The curl-G's centerline (the shipped mark's), head at the top right, around the bowl, ending in the bar.
// Centered on 0 and scaled to a critter's body.
const CURL: Pt[] = [
  [71, 33.5], [60, 28.6], [48, 27], [37, 28.6], [28, 34.5], [22, 44], [20.5, 55.5], [24.5, 66.5],
  [33, 74.5], [44, 78.6], [55, 77.2], [64, 71], [68.6, 62], [67.4, 55.6], [61.5, 53.6], [52.5, 54],
];

export type Opts = {
  /** 'tile' (the app icon's squircle), 'round' (an avatar's circle, as the critters sit), or 'none'. */
  ground?: "tile" | "round" | "none";
  label?: string;
  id?: string;
};

/** The body's half-width along the spine, 0 (head) to 1 (the bar's tip). A head that swells like a flask's bulb,
 * a neck where it hangs, a belly round the bowl, and a tail that tapers into the bar but never to a hair. */
export function halfWidth(u: number) {
  return 1.3 + 6.4 * gauss(u, 0.43, 0.3) + 0.9 * smooth(0.7, 1, u);
}

function body(sc: number) {
  const pts = CURL.map(([x, y]) => [(x - 46.5) * sc, (y - 52.5) * sc] as Pt);
  return spine(pts);
}

function outline(sp: ReturnType<typeof spine>) {
  const N = 160,
    L: Pt[] = [],
    R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      { p, t } = sp.at(u),
      w = halfWidth(u);
    L.push([p[0] - t[1] * w, p[1] + t[0] * w]);
    R.push([p[0] + t[1] * w, p[1] - t[0] * w]);
  }
  // round caps: a half-circle about each end, as the palpon's tip is round
  const cap = (u: number, dir: 1 | -1) => {
    const { p, t } = sp.at(u),
      w = halfWidth(u),
      out: Pt[] = [];
    for (let k = 1; k < 12; k++) {
      const a = (k / 12) * Math.PI;
      // from the R side round through the tip to the L side (tail), or L round to R (head)
      const n: Pt = dir === 1 ? [-t[1], t[0]] : [t[1], -t[0]];
      out.push([
        p[0] + n[0] * w * Math.cos(a) + dir * t[0] * w * Math.sin(a),
        p[1] + n[1] * w * Math.cos(a) + dir * t[1] * w * Math.sin(a),
      ]);
    }
    return out;
  };
  const ring = [...L, ...cap(1, 1), ...[...R].reverse(), ...cap(0, -1)];
  return "M" + ring.map((p) => p.map(f).join(",")).join("L") + "Z";
}

/** The G critter, on the app icon's tile by default. */
export function gCritter(mode: Mode, size: number, o: Opts = {}) {
  const day = mode === "day";
  const id = o.id ?? `gc${mode[0]}${size}${(o.ground ?? "tile")[0]}`;
  const sp = body(0.9);
  const line = day ? "#1c5680" : CREATURE.night.glass;
  const warm = day ? CREATURE.day.person : CREATURE.night.person;
  const cool = day ? CREATURE.day.agent : CREATURE.night.agent;
  const glass = day
    ? `fill="rgba(40,110,160,.07)" stroke="#1c5680" stroke-opacity=".7" stroke-width="1.3"`
    : `fill="rgba(170,225,255,.10)" stroke="#cdeeff" stroke-opacity=".62" stroke-width="1.3"`;
  const light = (x: number, y: number, R: number, c: string) =>
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.1)}" fill="${c}" opacity="${day ? 0.45 : 0.55}" filter="url(#${id}b)"${day ? ' style="mix-blend-mode:multiply"' : ""}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.45)}" fill="#fffaf0"/>`;

  // offset a run of the spine to one side, for the inner line and the highlight
  const side = (u0: number, u1: number, k: number, n = 60) =>
    "M" +
    Array.from({ length: n }, (_, i) => {
      const u = u0 + ((u1 - u0) * i) / (n - 1),
        { p, t } = sp.at(u),
        w = halfWidth(u) * k;
      return [p[0] - t[1] * w, p[1] + t[0] * w].map(f).join(",");
    }).join("L");

  let s = "";
  // it hangs from the colony's stem, which passes out of frame on either side; it hangs at the top of its arc
  const hang = sp.at(0.2).p,
    top = hang[1] - halfWidth(0.2);
  const sc = day ? "#c9772f" : CREATURE.night.body;
  s += `<path d="M${f(-80)},${f(top - 30 - 8)} Q${f(hang[0] - 22)},${f(top - 4)} ${f(hang[0])},${f(top - 3)} T${f(80)},${f(top - 34 + 8)}" fill="none" stroke="${sc}" stroke-opacity=".55" stroke-width="1.7" stroke-linecap="round"/><path d="M${f(hang[0])},${f(top - 3)} L${f(hang[0])},${f(top + 1)}" stroke="${sc}" stroke-opacity=".55" stroke-width="1.4"/>`;
  s += `<path d="${outline(sp)}" ${glass} stroke-linejoin="round"/>`;
  // the inner line, as the bell's: a fainter contour inside the glass, along the inner side
  s += `<path d="${side(0.05, 0.86, -0.5)}" fill="none" stroke="${line}" stroke-opacity=".3" stroke-width=".8" stroke-linecap="round"/>`;
  // the highlight, on the outer shoulder where the light falls
  s += `<path d="${side(0.13, 0.29, 0.6, 24)}" fill="none" stroke="${day ? "#1c5680" : "#fff"}" stroke-opacity="${day ? 0.35 : 0.7}" stroke-width="1.2" stroke-linecap="round"/>`;
  // two lights in one body: a person's, warm, in the head, and an agent's, cool, low in the bowl
  const h = sp.at(0.4).p,
    a = sp.at(0.66).p;
  s += light(h[0] + 0.6, h[1] + 1.2, 5, warm);
  s += light(a[0], a[1] + 0.6, 3.2, cool);

  const ground = o.ground ?? "tile";
  const sq = squircle();
  const clip = ground === "round" ? `<circle cx="50" cy="50" r="50"/>` : `<path d="${sq}"/>`;
  const fill = ground === "none" ? "" : `<rect width="100" height="100" fill="${day ? CREATURE.day.ground : CREATURE.night.tile}"/>`;
  const glow =
    day || ground === "none"
      ? ""
      : `<rect width="100" height="100" fill="url(#${id}r)"/>`;
  const a11y = o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" ${a11y}><defs><clipPath id="${id}c">${clip}</clipPath><filter id="${id}b" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter><radialGradient id="${id}r" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="${warm}" stop-opacity=".2"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#${id}c)">${fill}${glow}<g transform="translate(50,55) rotate(-4) scale(1.08)">${s}</g></g>${day && ground === "tile" ? `<path d="${sq}" fill="none" stroke="${CREATURE.day.tileEdge}" stroke-width="${f(100 / size)}"/>` : ""}</svg>`;
}
