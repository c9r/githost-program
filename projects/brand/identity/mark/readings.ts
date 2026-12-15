// Round 1: four readings of the mark, drawn with the colony's own craft (colony.ts), for judging at 512.
// Each is (mode, size) => SVG string on the app-icon tile.
import { colony, squircle, CREATURE, spine, type Body, type Mode, type Pt } from "./colony.ts";

const P = CREATURE.night.person,
  A = CREATURE.night.agent;
const f = (n: number) => n.toFixed(2);
const blur = (id: string, std: number) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${std}"/></filter>`;

function tile(mode: Mode, size: number, id: string, inner: string, std: number, label: string) {
  const day = mode === "day";
  const ground = day
    ? `<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CREATURE.day.tileTop}"/><stop offset="1" stop-color="${CREATURE.day.tileBottom}"/></linearGradient>`
    : `<radialGradient id="${id}t" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#0b1a28"/><stop offset="1" stop-color="${CREATURE.night.deep}"/></radialGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${label}"><defs>${blur(id + "b", std)}${ground}</defs><path d="${squircle()}" fill="url(#${id}t)"${day ? ` stroke="${CREATURE.day.tileEdge}" stroke-width="${f(100 / size)}"` : ""}/>${inner}</svg>`;
}

// ——— A: the colony curled into a g. Float at the G's terminal, bells along the top arc, the lit body around the bowl and into the turn ———
const G_SPINE: Pt[] = [
  [72, 25],
  [58, 18.5],
  [40, 19.5],
  [26, 30],
  [19.5, 48],
  [24, 66],
  [37, 78],
  [55, 81],
  [70, 73],
  [76.5, 58],
  [70, 47.5],
  [58, 46],
  [50, 52],
];
export function readingA(mode: Mode, size: number) {
  const id = `ra${mode[0]}${size}`;
  const body: Body = {
    seed: 11,
    ctrl: G_SPINE,
    bells: 6,
    groups: 11,
    scale: 0.95,
    headEnd: 0.27,
    tentacles: 0,
    soft: true,
    bracts: false,
    bellScale: 1.15,
    taper: true,
    lightGlow: 2.2,
    stemW: 0.8,
    spread: 0.38,
    wash: false,
    t: 0.35,
    members: [P, A, A, P, A, A, P, A, A, P, A],
    glowBlend: "normal",
  };
  return tile(mode, size, id, colony(body, mode, id), 1.6, "A: the colony curled into a g");
}

// ——— C: the colony seen whole, small: a living sign. Float, a column of bells, the long lit body hanging in an S ———
export function readingC(mode: Mode, size: number) {
  const id = `rc${mode[0]}${size}`;
  const body: Body = {
    seed: 7,
    ctrl: [
      [50, 12],
      [49, 24],
      [51, 36],
      [56, 50],
      [53, 63],
      [44, 74],
      [44, 85],
      [52, 92],
    ],
    bells: 8,
    groups: 9,
    scale: 0.8,
    headEnd: 0.34,
    tentacles: 1,
    tentLen: 0.22,
    soft: true,
    bracts: true,
    bellScale: 1.1,
    taper: true,
    lightGlow: 2.4,
    stemW: 0.7,
    spread: 0.42,
    wash: false,
    t: 0.35,
    members: [P, A, A, P, A, A, P, A, A],
    glowBlend: "normal",
  };
  return tile(mode, size, id, colony(body, mode, id), 1.4, "C: the colony whole, a living sign");
}

// ——— D: the ring. The colony closes on itself: everyone in one body, the float at the crown, head nearly meeting tail ———
export function readingD(mode: Mode, size: number) {
  const id = `rd${mode[0]}${size}`;
  const ctrl: Pt[] = [];
  const R = 31;
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI / 2 - 0.42 - (i / 12) * (Math.PI * 2 - 0.95);
    ctrl.push([50 + Math.cos(a) * R, 52 + Math.sin(a) * R]);
  }
  const body: Body = {
    seed: 5,
    ctrl,
    bells: 5,
    groups: 12,
    scale: 0.92,
    headEnd: 0.24,
    tentacles: 0,
    soft: true,
    bracts: false,
    bellScale: 1.1,
    taper: true,
    lightGlow: 2.2,
    stemW: 0.75,
    spread: 0.38,
    wash: false,
    t: 0.35,
    members: [P, A, A, P, A, A, P, A, A, P, A, A],
    glowBlend: "normal",
  };
  return tile(mode, size, id, colony(body, mode, id), 1.6, "D: the ring");
}

// ——— B: one creature, not a letter. A great glass bell (the colony's swimming bell, drawn as an individual), a warm and a cool
// light held together inside, the float above it, and one fishing line coiled below, beaded with light ———
export function readingB(mode: Mode, size: number) {
  const day = mode === "day";
  const id = `rb${mode[0]}${size}`;
  const line = day ? "#1c5680" : CREATURE.night.glass;
  const warm = day ? CREATURE.day.person : P,
    cool = day ? CREATURE.day.agent : A;
  const stemC = day ? "#c9772f" : CREATURE.night.body;
  let s = "";
  let glow = "";
  // bell geometry, centered at (50, 44)
  const cx = 50,
    top = 22,
    lip = 58,
    w = 25;
  const bell = `M${cx - w},${lip} C${cx - w - 2},${top + 6} ${cx - 14},${top - 2} ${cx},${top - 2} C${cx + 14},${top - 2} ${cx + w + 2},${top + 6} ${cx + w},${lip} Q${cx},${lip - 8} ${cx - w},${lip}Z`;
  const ridge = (k: number) =>
    `M${f(cx - w * k)},${f(lip - 2 - (1 - k) * 3)} C${f(cx - w * k - 1)},${f(top + 8 + (1 - k) * 12)} ${f(cx - 12 * k)},${f(top + 1 + (1 - k) * 14)} ${cx},${f(top + 1 + (1 - k) * 14)} C${f(cx + 12 * k)},${f(top + 1 + (1 - k) * 14)} ${f(cx + w * k + 1)},${f(top + 8 + (1 - k) * 12)} ${f(cx + w * k)},${f(lip - 2 - (1 - k) * 3)}`;
  const gradStops = day
    ? `<stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".7" stop-color="#cfe9f3" stop-opacity=".3"/><stop offset="1" stop-color="#9fd0e4" stop-opacity=".5"/>`
    : `<stop offset="0" stop-color="#9adfff" stop-opacity=".03"/><stop offset=".7" stop-color="#9adfff" stop-opacity=".1"/><stop offset="1" stop-color="#c8efff" stop-opacity=".32"/>`;
  const defs = `<radialGradient id="${id}g" cx=".5" cy=".38" r=".62">${gradStops}</radialGradient>`;
  // the fishing line: a coil hanging from the bell's heart, beaded with lights
  const pts: Pt[] = [];
  for (let i = 0; i <= 90; i++) {
    const q = i / 90,
      a = q * 2.6 * Math.PI * 2 + 0.4;
    const R = 9 * (1 - q * 0.6);
    pts.push([cx + Math.sin(a) * R, lip - 6 + q * 34 + Math.cos(a) * R * 0.32]);
  }
  const coil = "M" + pts.map((p) => p.map(f).join(",")).join("L");
  s += `<path d="${coil}" fill="none" stroke="${stemC}" stroke-opacity=".75" stroke-width=".7" stroke-linecap="round"/>`;
  const light = (x: number, y: number, R: number, c: string) => {
    glow += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 2.4)}" fill="${c}" opacity="${day ? 0.6 : 0.8}"/>`;
    return day
      ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.45)}" fill="#fffdf7"/>`
      : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}" opacity=".7"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.42)}" fill="#fffdf7"/>`;
  };
  let beads = "";
  [0.18, 0.38, 0.58, 0.78, 0.95].forEach((q, i) => {
    const p = pts[Math.round(q * 90)]!;
    beads += light(p[0], p[1], 1.6 - q * 0.6, i % 2 === 0 ? cool : warm);
  });
  // the bell
  if (day) {
    glow += `<path d="${bell}" transform="translate(2.5,4)" fill="${CREATURE.day.caustic}" opacity=".45"/>`;
    s += `<path d="${bell}" fill="url(#${id}g)"/><path d="${ridge(0.72)}" fill="none" stroke="rgba(20,90,125,.18)" stroke-width=".35"/><path d="${ridge(0.45)}" fill="none" stroke="rgba(20,90,125,.14)" stroke-width=".3"/><path d="${bell}" fill="none" stroke="rgba(25,100,140,.55)" stroke-width=".45"/>`;
    s += `<path d="M${cx - 17},${top + 7} Q${cx - 9},${top + 1} ${cx + 2},${top + 0.5}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M${cx - w + 1},${lip} Q${cx},${lip - 8} ${cx + w - 1},${lip}" fill="none" stroke="rgba(30,150,200,.75)" stroke-width=".9" stroke-linecap="round"/>`;
  } else {
    s += `<g style="mix-blend-mode:screen"><path d="${bell}" fill="url(#${id}g)"/><path d="${bell}" fill="none" stroke="rgba(215,243,255,.55)" stroke-width=".55"/><path d="${ridge(0.72)}" fill="none" stroke="rgba(190,235,255,.3)" stroke-width=".45"/><path d="${ridge(0.45)}" fill="none" stroke="rgba(190,235,255,.2)" stroke-width=".4"/><path d="M${cx - 17},${top + 7} Q${cx - 9},${top + 1} ${cx + 2},${top + 0.5}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1" stroke-linecap="round"/><path d="M${cx - w + 1},${lip} Q${cx},${lip - 8} ${cx + w - 1},${lip}" fill="none" stroke="rgba(225,248,255,.85)" stroke-width="1.1" stroke-linecap="round"/></g>`;
    glow += `<path d="M${cx - w + 1},${lip} Q${cx},${lip - 8} ${cx + w - 1},${lip}" fill="none" stroke="#58c8ff" stroke-width="5" opacity=".45"/>`;
  }
  // two hearts inside: a person and an agent, held in one bell
  const hearts = light(cx - 6, 42, 3.6, warm) + light(cx + 6.5, 44, 3.1, cool);
  // the float, a lamp on the crown
  const fl = `<ellipse cx="${cx}" cy="${top - 5}" rx="3.2" ry="4.4" fill="${day ? "#fffaf0" : CREATURE.night.float}"${day ? ` stroke="rgba(230,140,30,.55)" stroke-width=".2"` : ""}/>`;
  glow += `<circle cx="${cx}" cy="${top - 5}" r="${day ? 11 : 8}" fill="${day ? "#ff9f1a" : CREATURE.night.float}"/>`;
  const inner = `<defs>${defs}</defs><g filter="url(#${id}b)" opacity=".9"${day ? ` style="mix-blend-mode:multiply"` : ""}>${glow}</g>${s}${beads}${hearts}${fl}`;
  void spine;
  void line;
  return tile(mode, size, id, inner, 2.2, "B: one creature");
}
