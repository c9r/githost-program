// The favicon and touch icons: the curl-G drawn in the critters' materials (glass, line, light). brand-lead, 2026-12-13. The curl's outline is read from the favicon it replaces (sheets/today-favicon.svg), so the form is unchanged.
import fs from 'node:fs';
const cur = fs.readFileSync(new URL('./sheets/today-favicon.svg', import.meta.url), 'utf8');
export const D = cur.match(/<path d="([^"]+)"/)![1];
export type Mode = 'day' | 'night';
// family colors (colony.ts): day line #1c5680, glass fill rgba(40,110,160,.12); night glass #cdeeff, fill rgba(170,225,255,.10)
const C = {
  day: { line: '#1c5680', fill: 'rgba(40,110,160,.16)', warm: '#ff9a14', heart: '#fffaf0', bead: '#14aee6' },
  night: { line: '#cdeeff', fill: 'rgba(170,225,255,.22)', warm: '#ffc46b', heart: '#fffaf0', bead: '#8fe3ff' },
};
const f = (n: number) => n.toFixed(2);
// a light, as the critters draw it: a bloom (here a radial gradient, no filter), a core, a cream heart at its center
const light = (id: string, x: number, y: number, R: number, c: string, bloom: number, mode: Mode) =>
  `<radialGradient id="${id}" cx="${f(x)}" cy="${f(y)}" r="${f(R * bloom)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c}" stop-opacity="${mode === 'day' ? '.65' : '.7'}"/><stop offset=".45" stop-color="${c}" stop-opacity="${mode === 'day' ? '.22' : '.3'}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` +
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * bloom)}" fill="url(#${id})"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.45)}" fill="${C[mode].heart}"/>`;
/** px: the size it's drawn for. The line never goes under ~1.1 CSS px (the night floor's reasoning, both moods at tab size). */
export function favicon(mode: Mode, px: number, o: { id?: string; head?: number; beads?: number; glass?: boolean; bloom?: number; glassFill?: number; tube?: boolean } = {}) {
  const c = C[mode], id = o.id ?? `f${mode[0]}${px}`;
  const vb = 79.18, unit = px / vb; // css px per drawing unit
  const lineW = Math.max(1.1 / unit, 1.4);
  const glass = o.glass ?? true;
  const gf = o.glassFill ?? (px <= 16 ? 0.4 : mode === 'day' ? 0.3 : 0.34);
  const fillC = gf !== undefined ? (mode === 'day' ? `rgba(40,110,160,${gf})` : `rgba(170,225,255,${gf})`) : c.fill;
  // the head: the colony's warm light, centered heart, smaller core than today's disc so the bloom carries it
  const head = o.head ?? (px <= 16 ? 12 : px <= 32 ? 11 : 8.5);
  // At tab sizes (32 and under) the G is a lit glass tube, as the critters read small: a skin in the glass's
  // colors, darker at the edge, and a soft bright core inside it (the ribbon eroded to its middle, blurred).
  const dense = o.tube !== false;
  // The core without a filter (WebKit draws erode-and-blur as a blur over the whole stroke): the ribbon is
  // filled with the core's light, and the skin is the outline stroked wide, clipped to the ribbon, so it
  // covers the edges inward and leaves a lit middle. Two widths give the core a soft edge.
  const [wide, narrow] = px <= 16 ? [7.8, 6.6] : [7.0, 5.6];
  const skin = mode === 'day' ? '#1c5680' : '#7fc4e6';
  const body = dense && px >= 64
    ? `<filter id="${id}core" x="-10%" y="-10%" width="120%" height="120%"><feMorphology operator="erode" radius="2.6"/><feGaussianBlur stdDeviation="1.4"/></filter>` +
      `<path d="${D}" fill="${skin}"/>` +
      `<path d="${D}" fill="${mode === 'day' ? '#9fd6f0' : '#f4fbff'}" fill-opacity="${mode === 'day' ? '.9' : '1'}" filter="url(#${id}core)"/>`
    : dense
    ? `<clipPath id="${id}r"><path d="${D}"/></clipPath>` +
      `<path d="${D}" fill="${mode === 'day' ? '#a9dbf2' : '#f4fbff'}"/>` +
      `<g clip-path="url(#${id}r)" fill="none" stroke="${skin}" stroke-linejoin="round"><path d="${D}" stroke-width="${wide}" stroke-opacity=".55"/><path d="${D}" stroke-width="${narrow}"/></g>`
    : glass
    ? `<path d="${D}" fill="${fillC}" stroke="${c.line}" stroke-opacity="${mode === 'day' ? '.9' : '.85'}" stroke-width="${f(lineW)}" stroke-linejoin="round"/>`
    : `<path d="${D}" fill="${c.line}" fill-opacity="${mode === 'day' ? '.92' : '.9'}"/>`;
  // beads of light along the curl, as the coil critter carries them (agent-cool), fewer as it shrinks
  const beadsAt: [number, number][] = [[69.16, 73.4], [83.5, 46], [57, 20]];
  const n = Math.min(1, o.beads ?? (px <= 16 ? 0 : 1));
  let beads = '';
  for (let i = 0; i < n; i++) beads += light(`${id}b${i}`, beadsAt[i][0], beadsAt[i][1], px <= 32 ? 4.2 : 3, c.bead, px <= 32 ? 2.4 : 2.0, mode);
  const hl = px >= 64 && !dense ? `<clipPath id="${id}k"><path d="${D}"/></clipPath><g clip-path="url(#${id}k)"><path d="${D}" fill="none" stroke="#fff" stroke-opacity="${mode === 'day' ? '.85' : '.5'}" stroke-width="2.2" transform="translate(1.3,1.3)"/></g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${px <= 16 ? '13.42 7.34 81.18 81.18' : '13.42 5.34 83.18 83.18'}" width="${px}" height="${px}"><defs></defs><g transform="translate(100,0) scale(-1,1)">${body}${hl}${beads}${light(`${id}h`, 24, 30, head, c.warm, o.bloom ?? (px <= 16 ? 2.6 : px <= 32 ? 2.3 : 3), mode)}</g></svg>`;
}
/** The touch and app icon: the mark on its opaque tile (paper by day, ink by night), full detail. */
export function tile(mode: Mode, px: number, o: { id?: string } = {}) {
  const inner = favicon(mode, px, { id: o.id ?? `t${mode[0]}${px}`, glassFill: mode === 'day' ? 0.3 : 0.34, beads: 3 })
    .replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const ground = mode === 'day' ? '#fbfaf7' : '#1a1e24';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5.58 -9.66 117.19 117.19" width="${px}" height="${px}"><rect x="-5.58" y="-9.66" width="117.19" height="117.19" fill="${ground}"/>${inner}</svg>`;
}
