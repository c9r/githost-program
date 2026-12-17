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
/** Round 2: A refined, C regrown as one budding body, and a lowercase g. */
export const READINGS2 = ["pair2", "bud", "g"] as const;
export type Reading = (typeof READINGS)[number] | (typeof READINGS2)[number];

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
function nectophore(o: Pt, deg: number, w: number, L: number, lean = 0.3, round = 0) {
  const T = (p: Pt) => at(o, deg, p);
  const apex: Pt = [w * lean, -L];
  // round > 0 blunts the apex: the two sides meet level, as a real nectophore's rounded crown does
  const left = cubic([-w, 0], [-w * 1.02, -L * 0.5], round > 0 ? [apex[0] - w * round, -L] : [apex[0] - w * 0.55, -L * 0.92], apex);
  const right = cubic(apex, round > 0 ? [apex[0] + w * round, -L] : [apex[0] + w * 0.5, -L * 0.88], [w * 1.05, -L * 0.42], [w, 0]);
  const mouth = cubic([w, 0], [w * 0.45, -w * 0.32], [-w * 0.45, -w * 0.32], [-w, 0], 12);
  const outline = P([...left, ...right.slice(1), ...mouth.slice(1)].map(T)) + "Z";
  const innerL = cubic([-w * 0.62, -w * 0.25], [-w * 0.64, -L * 0.45], [apex[0] - w * 0.4, -L * 0.74], [apex[0] - w * 0.05, -L * 0.78]);
  const innerR = cubic([apex[0] - w * 0.05, -L * 0.78], [apex[0] + w * 0.3, -L * 0.72], [w * 0.66, -L * 0.36], [w * 0.62, -w * 0.25]);
  const inner = P([...innerL, ...innerR.slice(1)].map(T));
  const ridge = P(cubic(apex, [apex[0] - w * 0.05, -L * 0.6], [w * 0.1, -L * 0.3], [w * 0.05, -w * 0.3], 16).map(T));
  const hi = P(cubic([-w * 0.85, -L * 0.35], [-w * 0.8, -L * 0.6], [apex[0] - w * 0.5, -L * 0.84], [apex[0] - w * 0.18, -L * 0.93], 16).map(T));
  return { outline, inner, ridge, hi, mouth: T([0, -w * 0.15]), mid: T([w * 0.05, -L * 0.45]), low: T([w * 0.05, -L * 0.2]) };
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

// ——— round 2 ———

/** A, refined: the pair swims level and a little down, its crowns rounded as real nectophores' are. The stem doesn't
 * trail straight back like exhaust: it leaves the back bell, hangs, and curls under, carrying its buds. */
function pair2(c: Ctx) {
  const m = mat(c);
  const deg = 102;
  const d: Pt = [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];
  const fo: Pt = [9, -12];
  const Lb = 27;
  const bo: Pt = [fo[0] - d[0] * (Lb - 5), fo[1] - d[1] * (Lb - 5)];
  const A = nectophore(fo, deg, 13.5, 36, 0.12, 0.42);
  const B = nectophore(bo, deg, 11, Lb, 0.1, 0.42);
  let s = "";
  // the stem: out of the back bell's mouth, down, and curling under, as a colony's stem hangs when it rests
  const st = [
    ...cubic([bo[0] + 2, bo[1]], [bo[0] - 10, bo[1] + 1], [-27, 2], [-23, 13], 20),
    ...cubic([-23, 13], [-19, 25], [-3, 27], [-2, 17], 20).slice(1),
    ...cubic([-2, 17], [-1.5, 11], [-8, 10], [-9.5, 14.5], 12).slice(1),
  ];
  s += m.stem(P(st), 1.4);
  // its buds hang from it on short drops: small glass flasks, a person's and an agent's
  for (const [i, k, deg2] of [[16, "w", 8], [27, "k", -12]] as const) {
    const p = st[i]!;
    const b = flask([p[0], p[1] + 0.6], deg2, 3.8, 9.5, 0.3);
    s += m.glass(b.outline);
    s += m.light(b.belly[0], b.belly[1], 1.5, k);
  }
  s += m.glass(B.outline) + m.inner(B.inner);
  s += m.glass(A.outline) + m.inner(A.inner) + m.hi(A.hi);
  // the lights sit back toward each mouth, low in the bell: near the crown a light reads as an eye (as it did on the G)
  s += m.light(A.low[0], A.low[1] + 2, 4.8, "w");
  s += m.light(B.low[0], B.low[1] + 1.6, 3.4, "k");
  return s;
}

/** The contour where a metaball field (Σ r²/d²) crosses 1: circles that have grown together, with necks where they
 * meet, as one glass. Marching squares, its edges chained into closed loops. */
function grown(balls: [number, number, number][], step = 0.5, box = 45): Pt[][] {
  const n = Math.round((2 * box) / step);
  const X = (i: number) => -box + i * step;
  const v: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const row: number[] = [];
    for (let j = 0; j <= n; j++) {
      const x = X(i),
        y = X(j);
      let fv = 0;
      for (const [cx, cy, r] of balls) fv += ((r * r) / Math.max(1e-6, (x - cx) ** 2 + (y - cy) ** 2)) ** 2.4;
      row.push(fv - 1);
    }
    v.push(row);
  }
  const pt = new Map<string, Pt>();
  const adj = new Map<string, string[]>();
  const edge = (i0: number, j0: number, i1: number, j1: number) => {
    const k = `${i0},${j0},${i1},${j1}`;
    if (!pt.has(k)) {
      const a = v[i0]![j0]!,
        b = v[i1]![j1]!,
        t = a / (a - b);
      pt.set(k, [X(i0) + (X(i1) - X(i0)) * t, X(j0) + (X(j1) - X(j0)) * t]);
    }
    return k;
  };
  const link = (a: string, b: string) => {
    adj.set(a, [...(adj.get(a) ?? []), b]);
    adj.set(b, [...(adj.get(b) ?? []), a]);
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const c4 = [v[i]![j]!, v[i + 1]![j]!, v[i + 1]![j + 1]!, v[i]![j + 1]!];
      const E = [
        () => edge(i, j, i + 1, j),
        () => edge(i + 1, j, i + 1, j + 1),
        () => edge(i, j + 1, i + 1, j + 1),
        () => edge(i, j, i, j + 1),
      ];
      const crosses = [0, 1, 2, 3].filter((e) => {
        const a = c4[e]!,
          b = c4[(e + 1) % 4]!;
        return a > 0 !== b > 0;
      });
      if (crosses.length === 2) link(E[crosses[0]!]!(), E[crosses[1]!]!());
      else if (crosses.length === 4) {
        link(E[0]!(), E[1]!());
        link(E[2]!(), E[3]!());
      }
    }
  const seen = new Set<string>(),
    loops: Pt[][] = [];
  for (const start of adj.keys()) {
    if (seen.has(start)) continue;
    const loop: Pt[] = [];
    let prev = "",
      cur = start;
    while (!seen.has(cur)) {
      seen.add(cur);
      loop.push(pt.get(cur)!);
      const nb = adj.get(cur)!.filter((x) => x !== prev);
      prev = cur;
      cur = nb[0] ?? start;
    }
    loops.push(loop.filter((_, i) => i % 2 === 0));
  }
  return loops;
}

/** C, regrown: one glass body that has budded. The mother holds a person's light; the bud grown from her holds an
 * agent's; the newest bud is still dark, with only its seed. The drop from the stem curls as it comes down, and a
 * fishing tentacle trails from the agent's bud. Not three circles but one creature, growing. */
function bud(c: Ctx) {
  const m = mat(c);
  const balls: [number, number, number][] = [
    [-2, -3, 15],
    [14, 12.5, 9.5],
    [-13, 16.5, 6],
  ];
  let s = "";
  if (!c.free)
    s += `<defs><linearGradient id="${c.id}g" gradientUnits="userSpaceOnUse" x1="-36" y1="0" x2="36" y2="0"><stop offset="0" stop-color="${m.stemC}" stop-opacity="0"/><stop offset=".3" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset=".7" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset="1" stop-color="${m.stemC}" stop-opacity="0"/></linearGradient></defs><path d="M-36,-34 Q-4,-24 36,-38" fill="none" stroke="url(#${c.id}g)" stroke-width="1.7" stroke-linecap="round"/>`;
  // the drop: it leaves the stem and curls once on its way down to her crown
  s += m.stem("M6,-30.5 C11,-27 9,-22.5 4.5,-23 C1,-23.5 1.5,-20 0,-18.6", 1.4);
  // the fishing tentacle from the agent's bud, trailing and curling, a bead at its end
  const tent = cubic([18, 21], [23, 28], [15, 32], [22, 38], 20);
  s += m.tent(P(tent));
  for (const loop of grown(balls)) s += m.glass(P(loop) + "Z");
  // the walls where each bud grew from her: short bowed lines across each neck, the inner line of the glass
  const wall = (a: number, b: number, bow: number) => {
    const [x1, y1, r1] = balls[a]!,
      [x2, y2, r2] = balls[b]!;
    const dx = x2 - x1,
      dy = y2 - y1,
      dd = Math.hypot(dx, dy);
    const t = (r1 * r1 - r2 * r2 + dd * dd) / (2 * dd);
    const h = Math.sqrt(Math.max(0, r1 * r1 - t * t)) * 0.92;
    const mx = x1 + (dx * t) / dd,
      my = y1 + (dy * t) / dd,
      nx = -dy / dd,
      ny = dx / dd;
    return m.inner(`M${f(mx + nx * h)},${f(my + ny * h)} Q${f(mx + (dx / dd) * bow)},${f(my + (dy / dd) * bow)} ${f(mx - nx * h)},${f(my - ny * h)}`);
  };
  s += wall(0, 1, 2.6) + wall(0, 2, 1.8);
  // each chamber's inner line, low on its far side, and the highlight on her shoulder
  const arc = (cx: number, cy: number, r: number, a0: number, a1: number) =>
    P(Array.from({ length: 20 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / 19;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as Pt;
    }));
  s += m.inner(arc(-2, -3, 10.8, Math.PI * 0.62, Math.PI * 1.02));
  s += m.inner(arc(14, 12.5, 6.8, Math.PI * 0.05, Math.PI * 0.55));
  s += m.hi(arc(-2, -3, 11.6, Math.PI * 1.12, Math.PI * 1.42));
  // the newest bud's seed: not lit yet, a fleck of glass
  s += `<circle cx="-13.6" cy="17.4" r="1.5" fill="none" stroke="${m.line}" stroke-opacity=".5" stroke-width=".8"/>`;
  s += m.light(-2.5, -2, 5.2, "w");
  s += m.light(14.6, 13.5, 3.4, "k");
  const end = tent[20]!;
  s += m.light(end[0], end[1], 1.3, "k");
  return s;
}

/** A lowercase g: a glass bowl holding a person's light and an agent's, hanging from the colony's stem by the g's own
 * stem, which runs on down past the bowl as its tentacle and hooks under it, a bud at its tip: the descender. */
function g(c: Ctx) {
  const m = mat(c);
  let s = "";
  if (!c.free)
    s += `<defs><linearGradient id="${c.id}g" gradientUnits="userSpaceOnUse" x1="-38" y1="0" x2="38" y2="0"><stop offset="0" stop-color="${m.stemC}" stop-opacity="0"/><stop offset=".3" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset=".7" stop-color="${m.stemC}" stop-opacity=".6"/><stop offset="1" stop-color="${m.stemC}" stop-opacity="0"/></linearGradient></defs><path d="M-38,-36 Q0,-26 38,-36" fill="none" stroke="url(#${c.id}g)" stroke-width="1.7" stroke-linecap="round"/>`;
  // the g's stem: the drop from the colony, straight down the bowl's right side, then the descender's hook
  const st = [
    ...cubic([14, -29], [14.2, -16], [14.3, -2], [14.2, 10], 16),
    ...cubic([14.2, 10], [14, 28], [3, 33], [-8, 30], 20).slice(1),
  ];
  s += m.stem(P(st), 1.7);
  // the bowl: glass, a little fuller below, its right side resting on the stem where it hangs
  const bowl: Pt[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    bowl.push([-1.6 + Math.cos(a) * 15.6, -7 + Math.sin(a) * (Math.sin(a) > 0 ? 15.4 : 14.2)]);
  }
  s += m.glass(P(bowl) + "Z");
  s += m.inner(P(Array.from({ length: 24 }, (_, i) => {
    const a = Math.PI * (0.18 + (i / 23) * 0.7);
    return [-0.5 + Math.cos(a) * 12, -7 + Math.sin(a) * 11.6] as Pt;
  })));
  s += m.hi(P(Array.from({ length: 14 }, (_, i) => {
    const a = Math.PI * (1.1 + (i / 13) * 0.34);
    return [-0.5 + Math.cos(a) * 12.6, -7 + Math.sin(a) * 11.4] as Pt;
  })));
  s += m.light(-3, -9, 5, "w");
  s += m.light(6.5, -1.5, 3.2, "k");
  // the bud at the descender's tip
  const tip = st[st.length - 1]!;
  const b = flask([tip[0], tip[1]], 60, 3.6, 8.5, 0.3);
  s += m.glass(b.outline);
  s += m.light(b.belly[0], b.belly[1], 1.4, "k");
  return s;
}

/** The ink's box, read from the drawing itself: every point of every path, and every circle drawn at its own size
 * (a bloom, drawn larger and faded, is left out: the free box's pad holds it). */
function inkOf(svg: string): [number, number, number, number] {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  const add = (x: number, y: number, r = 0) => {
    x0 = Math.min(x0, x - r);
    y0 = Math.min(y0, y - r);
    x1 = Math.max(x1, x + r);
    y1 = Math.max(y1, y + r);
  };
  for (const m of svg.matchAll(/<path d="([^"]+)"/g))
    for (const p of m[1]!.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)) add(+p[1]!, +p[2]!, 0.65);
  for (const m of svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)" fill="(#[^"]+)"/g)) add(+m[1]!, +m[2]!, +m[3]!);
  return [x0, y0, x1, y1];
}

const DRAW: Record<Reading, (c: Ctx) => string> = { pair, knot, cluster, sailor, pair2, bud, g };
/** each reading's ink in its own frame (for the free drawing's trimmed box), padded for blooms by the caller */
const INK: Record<Reading, [number, number, number, number]> = {
  pair: [-31, -40, 33, 40],
  knot: [-32, -36, 31, 35],
  cluster: [-26, -27, 29, 31],
  sailor: [-33, -39, 33, 32],
  pair2: [-28, -22, 36, 30],
  bud: [-19, -31, 24, 38],
  g: [-17, -30, 18, 33],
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
    const [x0, y0, x1, y1] = (READINGS as readonly string[]).includes(r) ? INK[r] : inkOf(DRAW[r]({ ...c, id: "ink" }));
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
