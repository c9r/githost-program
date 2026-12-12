// Three long creatures in cut paper, on a 1000 x 700 sheet. Each piece is a list of control points.
import { shape, paperDefs, type Pt } from './paper.ts';

export type Colors = { ground: string; a: string; b: string; c: string; eye?: string };
const piece = (pts: Pt[], fill: string, seed: number, o?: any) => `<path d="${shape(pts, seed, o)}" fill="${fill}" filter="url(#ps)"/>`;

const sheet = (inner: string, c: Colors, vb = '0 0 1000 700') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${paperDefs()}<rect x="-50" y="-50" width="1100" height="800" fill="${c.ground}" filter="url(#pg)"/>${inner}</svg>`;

/**
 * The long dog. `len` stretches the body (default 520): the dog is as long as the room it's in.
 * Pieces, back to front: far legs, tail, body, near legs, head, ear, eye, nose.
 */
export function dog(c: Colors, seed = 1, o: { len?: number; x?: number; y?: number; sleep?: boolean } = {}) {
  const L = o.len ?? 520, X = o.x ?? 0, Y = o.y ?? 0;
  const bx = 200 + X, fx = bx + L; // rump and chest
  const P = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x, y + Y]);
  const leg = (x: number, front: boolean, far: boolean, i: number) => piece(P(front
    ? [[x, 372], [x + 36, 372], [x + 34, 430], [x + 50, 452], [x + 46, 466], [x - 4, 466], [x + 2, 428]]
    : [[x - 6, 362], [x + 40, 366], [x + 30, 424], [x + 46, 452], [x + 42, 466], [x - 6, 466], [x - 2, 420]]), far ? c.b : c.a, seed + 10 + i, CUT);
  const body = piece(P([[bx + 20, 300], [bx + L * 0.3, 284], [bx + L * 0.7, 288], [fx + 8, 292], [fx + 58, 330], [fx + 52, 378], [fx - 10, 404], [bx + L * 0.55, 400], [bx + L * 0.25, 392], [bx - 8, 384], [bx - 22, 340]]), c.a, seed + 1, CUT);
  const tail = o.sleep
    ? piece(P([[bx - 2, 372], [bx - 60, 388], [bx - 118, 392, 1], [bx - 60, 400], [bx + 6, 396]]), c.a, seed + 2, CUT)
    : piece(P([[bx - 6, 322], [bx - 42, 298], [bx - 72, 262], [bx - 86, 222], [bx - 82, 198, 1], [bx - 66, 230], [bx - 40, 272], [bx + 8, 340]]), c.a, seed + 2, CUT);
  const hx = fx + 30;
  if (o.sleep) return sleeping();
  const head = piece(P([[hx, 270], [hx + 54, 214], [hx + 118, 220], [hx + 196, 258], [hx + 214, 282], [hx + 190, 304], [hx + 120, 308], [hx + 60, 330], [hx + 16, 334], [hx - 6, 300]]), c.a, seed + 3, CUT);
  const ear = piece(P([[hx + 40, 236], [hx + 84, 240], [hx + 98, 298], [hx + 84, 362], [hx + 52, 360], [hx + 32, 300]]), c.c, seed + 4, CUT);
  const eye = `<circle cx="${hx + 122}" cy="${256 + Y}" r="7.5" fill="${c.eye ?? c.ground}"/>`;
  const nose = piece(P([[hx + 204, 270], [hx + 218, 276], [hx + 216, 292], [hx + 202, 290]]), c.c, seed + 5, { step: 6, wander: 0.3, per: 6 });
  const far = leg(bx + 52, false, true, 0) + leg(fx - 74, true, true, 1);
  const near = leg(bx + 8, false, false, 2) + leg(fx - 28, true, false, 3);
  return far + tail + body + near + head + ear + eye + nose;

  // Asleep: lying flat, legs tucked, chin on its front paws, eye shut. For waiting, and for overnight.
  function sleeping() {
    const D = 66; // everything lies lower
    const Q = (pts: Pt[]): Pt[] => pts.map(([x, y, k]) => (k ? [x, y + Y + D, k] : [x, y + Y + D]) as Pt);
    const sbody = piece(Q([[bx + 20, 300], [bx + L * 0.3, 288], [bx + L * 0.7, 290], [fx + 8, 296], [fx + 50, 330], [fx + 40, 370], [fx - 10, 380], [bx + L * 0.5, 382], [bx, 380], [bx - 22, 344]]), c.a, seed + 1, CUT);
    const paws = piece(Q([[fx + 10, 362], [fx + 150, 360], [fx + 176, 372], [fx + 150, 384], [fx + 10, 384]]), c.b, seed + 7, CUT);
    const hy = 54;
    const shead = piece(Q([[hx, 270 + hy], [hx + 54, 230 + hy], [hx + 118, 236 + hy], [hx + 196, 270 + hy], [hx + 214, 292 + hy], [hx + 190, 312 + hy], [hx + 120, 316 + hy], [hx + 60, 330 + hy], [hx + 16, 334 + hy], [hx - 6, 304 + hy]]), c.a, seed + 3, CUT);
    const sear = piece(Q([[hx + 40, 252 + hy], [hx + 84, 254 + hy], [hx + 104, 300 + hy], [hx + 112, 336 + hy], [hx + 70, 330 + hy], [hx + 34, 300 + hy]]), c.c, seed + 4, CUT);
    const lid = `<path d="M${hx + 110} ${272 + hy + Y + D}q12 9 26 0" fill="none" stroke="${c.eye ?? c.ground}" stroke-width="5" stroke-linecap="round"/>`;
    const snose = piece(Q([[hx + 204, 282 + hy], [hx + 218, 288 + hy], [hx + 216, 304 + hy], [hx + 202, 302 + hy]]), c.c, seed + 5, { step: 6, wander: 0.3, per: 6 });
    return tail + sbody + paws + shead + sear + lid + snose;
  }
}
const CUT = { step: 9, wander: 0.6, per: 24 };
export const dachshund = (c: Colors, seed = 1, o: { len?: number; sleep?: boolean } = {}) => sheet(dog(c, seed, { len: o.len, sleep: o.sleep, x: -(o.len ?? 520) / 2 + 260 - 60 }), c);
export { sheet };

/** The heron: the patient watcher, on one leg. */
export function heron(c: Colors, seed = 1) {
  const body = piece([[430, 352], [520, 318], [620, 330], [700, 392], [736, 456], [660, 432], [560, 444], [470, 430], [428, 398]], c.a, seed + 1);
  const wing = piece([[500, 340], [600, 336], [690, 396], [720, 446], [640, 420], [540, 404]], c.b, seed + 2);
  const neck = piece([[446, 356], [404, 300], [398, 236], [432, 186], [446, 150], [430, 118], [392, 112], [262, 128], [390, 136], [408, 150], [412, 188], [378, 236], [382, 306], [418, 370]], c.a, seed + 3, { per: 20 });
  const plume = piece([[432, 112], [486, 98], [540, 104], [486, 110], [440, 122]], c.c, seed + 4, { per: 12 });
  const leg = piece([[560, 436], [572, 436], [574, 640], [602, 652], [600, 660], [548, 660], [560, 640]], c.c, seed + 5, { per: 10 });
  const leg2 = piece([[600, 436], [612, 436], [640, 520], [600, 540], [598, 530], [626, 516]], c.c, seed + 6, { per: 10 });
  const eye = `<circle cx="414" cy="124" r="5" fill="${c.eye ?? c.ground}"/>`;
  return sheet(leg + leg2 + body + wing + neck + plume + eye, c);
}

/** The caterpillar: many segments, one body, on its way somewhere. */
export function caterpillar(c: Colors, seed = 1) {
  let s = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), x = 170 + t * 640, y = 430 - Math.sin(Math.PI * Math.min(1, t * 1.25)) * 150 * (t < 0.8 ? 1 : 1);
    const r = 62 - Math.abs(t - 0.5) * 18 + (i === n - 1 ? 12 : 0);
    const pts: Pt[] = Array.from({ length: 8 }, (_, k) => { const a = k / 8 * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.96] as Pt; });
    s += piece(pts, i === n - 1 ? c.a : (i % 2 ? c.b : c.a), seed + i, { per: 10 });
    if (i < n - 1) s += `<rect x="${x - 6}" y="${y + r - 6}" width="12" height="26" rx="5" fill="${c.c}"/>`;
    if (i === n - 1) s += `<circle cx="${x + 22}" cy="${y - 10}" r="8" fill="${c.eye ?? c.ground}"/>` + piece([[x + 10, y - 60], [x + 22, y - 120], [x + 40, y - 128], [x + 30, y - 112], [x + 22, y - 60]], c.c, seed + 40, { per: 8 });
  }
  return sheet(s, c);
}
