// githost's mark as a creature of the colony, not a letter. Four readings, each drawn in individual()'s own hand
// (longroom/room/kit/colony.ts): the same glass (a 1.3-unit line, a faint fill), the inner line that gives glass its
// depth, the highlight, the same light() (bloom, core, cream heart), warm for a person and cool for an agent.
// Pure: creature(reading, mode, size, opts) => SVG string.
//
//   pair     a diphyid: two swimming bells, one behind the other, one body. A person's light and an agent's.
//   knot     a cormidium: the colony's unit, a glass bract sheltering a flask (a person) and a palpon (an agent).
//   cluster  the colony's buds: three glass bulbs grown together, a person's light, an agent's, and one still dark.
//   sailor   a raft colony: a glass float of rings with a sail, its people and agents in the fringe below.
import { CREATURE, squircle, type Mode, type Pt } from "../../longroom/room/kit/colony.ts";

export const READINGS = ["pair", "knot", "cluster", "sailor"] as const;
export type Reading = (typeof READINGS)[number];

const f = (n: number) => n.toFixed(2);
type Ctx = {
  day: boolean;
  id: string;
  free: boolean;
  /** lights a little larger when the drawing is shown at 64px and under, as the critters' small rule does */
  lk: number;
};

// ——— materials, exactly individual()'s ———
function mat(c: Ctx) {
  const line = c.day ? "#1c5680" : CREATURE.night.glass;
  const warm = c.day ? CREATURE.day.person : CREATURE.night.person;
  const cool = c.day ? CREATURE.day.agent : CREATURE.night.agent;
  const stemC = c.day ? "#c9772f" : CREATURE.night.body;
  const glassAttr = c.day
    ? `fill="rgba(40,110,160,.07)" stroke="#1c5680" stroke-opacity=".7" stroke-width="1.3"`
    : `fill="rgba(170,225,255,.10)" stroke="#cdeeff" stroke-opacity=".62" stroke-width="1.3"`;
  return {
    line,
    warm,
    cool,
    stemC,
    glass: (d: string) => `<path d="${d}" ${glassAttr} stroke-linejoin="round"/>`,
    /** the inner line: a fainter contour just inside the glass, its thickness */
    inner: (d: string) =>
      `<path d="${d}" fill="none" stroke="${line}" stroke-opacity=".3" stroke-width=".8" stroke-linecap="round"/>`,
    /** the highlight on the shoulder where the light falls */
    hi: (d: string) =>
      `<path d="${d}" fill="none" stroke="${c.day ? "#1c5680" : "#fff"}" stroke-opacity="${c.day ? 0.35 : 0.7}" stroke-width="1.2" stroke-linecap="round"/>`,
    stem: (d: string, w = 1.7) =>
      `<path d="${d}" fill="none" stroke="${stemC}" stroke-opacity=".55" stroke-width="${w}" stroke-linecap="round"/>`,
    /** a fishing tentacle: finer than the stem */
    tent: (d: string) =>
      `<path d="${d}" fill="none" stroke="${stemC}" stroke-opacity=".42" stroke-width=".9" stroke-linecap="round"/>`,
    light: (x: number, y: number, R0: number, kind: "w" | "k") => {
      const col = kind === "w" ? warm : cool;
      const R = R0 * c.lk;
      return (
        (c.free
          ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2)}" fill="url(#${c.id}${kind})"/>`
          : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.1)}" fill="${col}" opacity="${c.day ? 0.45 : 0.55}" filter="url(#${c.id}b)"${c.day ? ' style="mix-blend-mode:multiply"' : ""}/>`) +
        `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${col}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.45)}" fill="#fffaf0"/>`
      );
    },
  };
}

const P = (pts: Pt[]) => "M" + pts.map((p) => p.map(f).join(",")).join("L");
const rot = ([x, y]: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};
const at = (o: Pt, deg: number, p: Pt): Pt => {
  const r = rot(p, deg);
  return [o[0] + r[0], o[1] + r[1]];
};
/** sample a cubic bezier, for transforming curves point by point */
function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 24): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      u = 1 - t;
    out.push([0, 1].map((k) => u * u * u * p0[k]! + 3 * u * u * t * p1[k]! + 3 * u * t * t * p2[k]! + t * t * t * p3[k]!) as Pt);
  }
  return out;
}

/** A swimming bell (nectophore), apex up in its own frame: a faceted glass bell, not a dome. It's asymmetric, its
 * ridge off center, with its mouth (the ostium) open below. Returns the outline, the inner line, the ridge, and the
 * highlight, in the placed frame. */
function nectophore(o: Pt, deg: number, w: number, L: number, lean = 0.3) {
  const T = (p: Pt) => at(o, deg, p);
  const apex: Pt = [w * lean, -L];
  const left = cubic([-w, 0], [-w * 1.02, -L * 0.5], [apex[0] - w * 0.55, -L * 0.92], apex);
  const right = cubic(apex, [apex[0] + w * 0.5, -L * 0.88], [w * 1.05, -L * 0.42], [w, 0]);
  const mouth = cubic([w, 0], [w * 0.45, -w * 0.32], [-w * 0.45, -w * 0.32], [-w, 0], 12);
  const outline = P([...left, ...right.slice(1), ...mouth.slice(1)].map(T)) + "Z";
  const innerL = cubic([-w * 0.62, -w * 0.25], [-w * 0.64, -L * 0.45], [apex[0] - w * 0.4, -L * 0.74], [apex[0] - w * 0.05, -L * 0.78]);
  const innerR = cubic([apex[0] - w * 0.05, -L * 0.78], [apex[0] + w * 0.3, -L * 0.72], [w * 0.66, -L * 0.36], [w * 0.62, -w * 0.25]);
  const inner = P([...innerL, ...innerR.slice(1)].map(T));
  const ridge = P(cubic(apex, [apex[0] - w * 0.05, -L * 0.6], [w * 0.1, -L * 0.3], [w * 0.05, -w * 0.3], 16).map(T));
  const hi = P(cubic([-w * 0.85, -L * 0.35], [-w * 0.8, -L * 0.6], [apex[0] - w * 0.5, -L * 0.84], [apex[0] - w * 0.18, -L * 0.93], 16).map(T));
  return { outline, inner, ridge, hi, mouth: T([0, -w * 0.15]), mid: T([w * 0.05, -L * 0.45]) };
}

/** A flask (gastrozooid) or palpon: a glass body swelling low, hanging from its top. */
function flask(o: Pt, deg: number, pw: number, pl: number, nk = 0.25) {
  const T = (p: Pt) => at(o, deg, p);
  const r = cubic([0, 0], [pw * 0.45, pl * nk], [pw * 1.05, pl * 0.62], [0, pl], 20);
  const l = cubic([0, pl], [-pw * 1.05, pl * 0.62], [-pw * 0.45, pl * nk], [0, 0], 20);
  const outline = P([...r, ...l.slice(1)].map(T)) + "Z";
  const inner = P(cubic([pw * 0.42, pl * 0.45], [pw * 0.62, pl * 0.66], [pw * 0.4, pl * 0.82], [0, pl * 0.9], 16).map(T));
  const hi = P(cubic([-pw * 0.25, pl * 0.3], [-pw * 0.55, pl * 0.42], [-pw * 0.62, pl * 0.56], [-pw * 0.55, pl * 0.66], 12).map(T));
  return { outline, inner, hi, belly: T([0, pl * 0.66]), neck: T([0, pl * 0.34]), tip: T([0, pl]) };
}

/** A palpon: a glass tube with near-parallel sides and a round tip, bending as it hangs. */
function palpon(o: Pt, deg: number, pw: number, pl: number, bend = 0) {
  const T = (p: Pt) => at(o, deg, p);
  const spineAt = (u: number): Pt => [bend * u * u, u * pl];
  const wAt = (u: number) => pw * (0.75 + 0.4 * Math.sin(u * Math.PI * 0.8));
  const R: Pt[] = [],
    Lf: Pt[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24,
      p = spineAt(u),
      d = spineAt(Math.min(1, u + 0.01)),
      q = spineAt(Math.max(0, u - 0.01)),
      tl = Math.hypot(d[0] - q[0], d[1] - q[1]) || 1,
      n: Pt = [(d[1] - q[1]) / tl, -(d[0] - q[0]) / tl],
      w = wAt(u);
    R.push([p[0] - n[0] * w, p[1] - n[1] * w]);
    Lf.push([p[0] + n[0] * w, p[1] + n[1] * w]);
  }
  const e = spineAt(1),
    w1 = wAt(1),
    e0 = spineAt(0.98),
    ta = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
  const cap: Pt[] = [];
  for (let k = 1; k < 12; k++) {
    const a = ta + Math.PI / 2 - (k / 12) * Math.PI;
    cap.push([e[0] + w1 * Math.cos(a), e[1] + w1 * Math.sin(a)]);
  }
  const outline = P([...R, ...cap, ...[...Lf].reverse()].map(T)) + "Z";
  const inner = P(R.slice(4, 23).map((p, i) => {
    const s = spineAt((i + 4) / 24);
    return [s[0] + (p[0] - s[0]) * 0.5, s[1] + (p[1] - s[1]) * 0.5] as Pt;
  }).map(T));
  return { outline, inner, at: (u: number) => T(spineAt(u)) };
}

// ——— the readings, each in a 100 box around (0, 0), about ±40 ———

/** A diphyid: two bells, the second nestled into the mouth of the first, swimming up and to the right. Two lights,
 * one in each bell. The stem trails from between them, carrying a few buds. */
function pair(c: Ctx) {
  const m = mat(c);
  const A = nectophore([4, 0], 40, 14, 40, 0.28);
  const B = nectophore([-11, 15], 40, 11.5, 30, 0.22);
  let s = "";
  // the stem runs out of the front bell's mouth, through the back one, and trails away in a slow S
  const tail = cubic([1, 2], [-16, 20], [-12, 30], [-30, 38], 30);
  s += m.stem(P(tail), 1.4);
  // its buds: the next generation, a person's and an agent's, small
  for (const [u, k] of [[0.72, "w"], [0.95, "k"]] as const) {
    const p = tail[Math.round(u * 30)]!;
    s += m.light(p[0], p[1] + 1, 1.3, k);
  }
  s += m.glass(B.outline) + m.inner(B.inner);
  s += m.glass(A.outline) + m.inner(A.inner) + m.inner(A.ridge) + m.hi(A.hi);
  s += m.light(A.mid[0] - 1, A.mid[1] + 2, 5, "w");
  s += m.light(B.mid[0], B.mid[1] + 1.5, 3.6, "k");
  return s;
}

/** A cormidium: the colony's repeating unit. A glass bract (the shield) over a flask (a person, warm) and a palpon
 * (an agent, cool), hanging from one short run of the stem, with a fishing tentacle. Many kinds, one body. */
function knot(c: Ctx) {
  const m = mat(c);
  let s = "";
  // the run of stem it hangs from: it passes through, as every critter's does, but short, fading at both ends
  s += `<defs><linearGradient id="${c.id}g" gradientUnits="userSpaceOnUse" x1="-40" y1="0" x2="40" y2="0"><stop offset="0" stop-color="${m.stemC}" stop-opacity="0"/><stop offset=".3" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset=".7" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset="1" stop-color="${m.stemC}" stop-opacity="0"/></linearGradient></defs>`;
  if (!c.free) s += `<path d="M-40,-26 Q-4,-14 40,-31" fill="none" stroke="url(#${c.id}g)" stroke-width="1.7" stroke-linecap="round"/>`;
  const node: Pt = [-2, -21];
  // a fishing tentacle, behind, curling, with a bead at its end
  const tent = cubic([node[0] + 4, node[1] + 4], [30, -4], [26, 22], [16, 34], 30);
  s += m.tent(P(tent));
  // the palpon: an agent, a long tube leaning right
  const pal = palpon([node[0] + 5, node[1] + 2], -20, 5, 36, -4);
  s += m.glass(pal.outline) + m.inner(pal.inner);
  s += m.light(...pal.at(0.86), 3.2, "k");
  // the flask: a person, round-bellied, hanging a little left
  const fl = flask([node[0] - 3, node[1] + 2], 14, 21, 42, 0.12);
  s += m.glass(fl.outline) + m.inner(fl.inner) + m.hi(fl.hi);
  s += m.light(fl.belly[0] + 0.5, fl.belly[1] - 7, 5.2, "w");
  // the bract: a thick glass shield leaning over the flask from one side, a lens with a keel, blunt at both ends
  const B = (pts: Pt[]) => pts.map((p) => at([node[0] - 9, node[1] + 9], -38, [p[0] - node[0], p[1] - node[1]]));
  const br = [
    ...cubic([-26, -14], [-27, -34], [14, -40], [22, -25], 24),
    ...cubic([22, -25], [20, -20], [15, -19.5], [10, -20], 8).slice(1),
    ...cubic([10, -20], [-4, -22], [-16, -19], [-26, -14], 16).slice(1),
  ];
  s += m.glass(P(B(br)) + "Z");
  s += m.inner(P(B(cubic([-21, -18], [-21, -31], [10, -35], [16.5, -26], 20))));
  s += m.hi(P(B(cubic([-22, -24], [-19, -30], [-11, -33], [-3, -34], 10))));
  const end = tent[30]!;
  s += m.light(end[0], end[1], 1.5, "k");
  return s;
}

/** A cluster: the colony's buds (gonophores), three glass bulbs grown together on one short curl of stem. One holds a
 * person's light, one an agent's, and the third, the newest, is still dark. Many in one, as round as a seed. */
function cluster(c: Ctx) {
  const m = mat(c);
  let s = "";
  // the run of the colony's stem they grow from, passing through and fading at both ends, and the short drop to them
  s += `<defs><linearGradient id="${c.id}g" gradientUnits="userSpaceOnUse" x1="-36" y1="0" x2="36" y2="0"><stop offset="0" stop-color="${m.stemC}" stop-opacity="0"/><stop offset=".3" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset=".7" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset="1" stop-color="${m.stemC}" stop-opacity="0"/></linearGradient></defs>`;
  if (!c.free) s += `<path d="M-36,-30 Q-6,-19 36,-34" fill="none" stroke="url(#${c.id}g)" stroke-width="1.7" stroke-linecap="round"/>` + m.stem("M-3,-23.6 L-2,-18.5", 1.4);
  const bulb = (x: number, y: number, r: number, tilt: number) => {
    // a bulb, not a circle: a little fuller below, drawn as the flask's glass is
    const pts: Pt[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2,
        k = 1 + 0.08 * Math.sin(a);
      pts.push(at([x, y], tilt, [Math.cos(a) * r * k, Math.sin(a) * r * k * 1.04]));
    }
    const inner: Pt[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * (0.15 + (i / 24) * 0.75);
      inner.push(at([x, y], tilt, [Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.76]));
    }
    const hi: Pt[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1.12 + (i / 12) * 0.32);
      hi.push(at([x, y], tilt, [Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8]));
    }
    return m.glass(P(pts) + "Z") + m.inner(P(inner)) + m.hi(P(hi));
  };
  s += bulb(14, 12, 13, 20); // the agent's, behind, right
  s += bulb(-14, 16, 10, -20); // the newest, dark, left and low
  s += bulb(-1, -2, 17, 0); // the person's, in front, largest
  s += m.light(-1, 1, 5.4, "w");
  s += m.light(16.5, 15, 3.6, "k");
  return s;
}

/** A raft colony: a glass float of concentric rings, a sail set across it, and its fringe of individuals hanging
 * below, people and agents. It drifts where the wind takes the colony. */
function sailor(c: Ctx) {
  const m = mat(c);
  let s = "";
  const cx = 0,
    cy = 12;
  const ell = (rx: number, ry: number, k: number, dx = 0) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(rot([dx + Math.cos(a) * rx * k, Math.sin(a) * ry * k], -14));
    }
    return P(pts.map(([x, y]) => [x + cx, y + cy] as Pt)) + "Z";
  };
  // the fringe: short individuals hanging under the raft, a few lit
  const fringe: [number, number, number, "w" | "k" | ""][] = [
    [-20, 10, 14, "k"],
    [-8, 13, 6, ""],
    [4, 15, 0, "w"],
    [16, 12, -6, ""],
    [26, 9, -12, "k"],
  ];
  for (const [x, len, deg, k] of fringe) {
    const top = rot([x, 0], -14);
    const p = flask([x, cy + top[1] + 6], deg, k ? 5.5 : 4, len + 4, 0.35);
    s += m.glass(p.outline);
    if (k) s += m.light(p.belly[0], p.belly[1], 2.1, k);
  }
  // the raft: glass, its chambers as rings (the float's inner lines)
  s += m.glass(ell(33, 13, 1));
  s += m.inner(ell(33, 13, 0.7));
  s += m.inner(ell(33, 13, 0.4));
  // the sail: a glass fin set diagonally across the raft, its leading edge a long curve, the inner line its depth
  const sail = [
    ...cubic([-24, 15], [-18, -2], [-4, -24], [12, -30], 22),
    ...cubic([12, -30], [8, -18], [14, -4], [24, 2], 20).slice(1),
    ...cubic([24, 2], [10, 6], [-8, 11], [-24, 15], 12).slice(1),
  ];
  s += m.glass(P(sail) + "Z");
  s += m.inner(P(cubic([-17, 10], [-12, -2], [-1, -17], [9, -23], 16)));
  s += m.hi(P(cubic([-19, 7], [-14, -2], [-8, -11], [-1, -18], 12)));
  // the person's light and the agent's, in the sail's root, where the colony's body is
  s += m.light(-2, -3, 4.6, "w");
  s += m.light(13, 7, 3.2, "k");
  return s;
}

const DRAW: Record<Reading, (c: Ctx) => string> = { pair, knot, cluster, sailor };
/** each reading's ink in its own frame (for the free drawing's trimmed box), padded for blooms by the caller */
const INK: Record<Reading, [number, number, number, number]> = {
  pair: [-31, -40, 33, 40],
  knot: [-32, -36, 31, 35],
  cluster: [-26, -27, 29, 31],
  sailor: [-33, -39, 33, 32],
};

export type Opts = {
  /** 'tile' (the app icon's squircle, the default), 'round' (as the critters sit), or 'none' */
  ground?: "tile" | "round" | "none";
  /** no ground, viewBox trimmed to the ink, glows as gradients: the lockup and the favicon. `size` is the height. */
  free?: boolean;
  label?: string;
  id?: string;
};

export function creature(r: Reading, mode: Mode, size: number, o: Opts = {}) {
  const day = mode === "day";
  const free = o.free === true;
  const id = o.id ?? `cr${r}${mode[0]}${String(size).replace(".", "_")}${free ? "f" : (o.ground ?? "tile")[0]}`;
  const c: Ctx = { day, id, free, lk: free && size <= 64 ? 1.3 : 1 };
  const warm = day ? CREATURE.day.person : CREATURE.night.person;
  const cool = day ? CREATURE.day.agent : CREATURE.night.agent;
  const K = 1.08;
  const body = `<g transform="translate(50,50) scale(${K})">${DRAW[r](c)}</g>`;
  const a11y = o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`;
  if (free) {
    const [x0, y0, x1, y1] = INK[r];
    const pad = 3;
    const v = [50 + K * x0 - pad, 50 + K * y0 - pad, K * (x1 - x0) + 2 * pad, K * (y1 - y0) + 2 * pad];
    const g = (k: string, col: string) =>
      `<radialGradient id="${id}${k}"><stop offset="0" stop-color="${col}" stop-opacity="${day ? 0.5 : 0.6}"/><stop offset=".45" stop-color="${col}" stop-opacity="${day ? 0.2 : 0.25}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.map(f).join(" ")}" width="${f((size * v[2]!) / v[3]!)}" height="${size}" overflow="visible" ${a11y}><defs>${g("w", warm)}${g("k", cool)}</defs>${body}</svg>`;
  }
  const ground = o.ground ?? "tile";
  const sq = squircle();
  const clip = ground === "round" ? `<circle cx="50" cy="50" r="50"/>` : `<path d="${sq}"/>`;
  const fill = ground === "none" ? "" : `<rect width="100" height="100" fill="${day ? CREATURE.day.ground : CREATURE.night.tile}"/>`;
  const glow = day || ground === "none" ? "" : `<rect width="100" height="100" fill="url(#${id}r)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" ${a11y}><defs><clipPath id="${id}c">${clip}</clipPath><filter id="${id}b" filterUnits="userSpaceOnUse" x="-60" y="-60" width="220" height="220"><feGaussianBlur stdDeviation="3"/></filter><radialGradient id="${id}r" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="${warm}" stop-opacity=".2"/><stop offset="1" stop-color="${warm}" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#${id}c)">${fill}${glow}${body}</g>${day && ground === "tile" ? `<path d="${sq}" fill="none" stroke="${CREATURE.day.tileEdge}" stroke-width="${f(100 / size)}"/>` : ""}</svg>`;
}
