// The Longroom wordmark: Instrument Sans 600, with its L drawn as the mark
// (a round-headed upright standing on a floor of light).
import { font, layout, metrics, type Font } from './type.ts';

export type Word = { body: string; w: number; top: number; bottom: number; size: number };

export const display = () => font('instrument-sans', 600);
export const TRACK = -0.012;

/** Set text as outlines (no drawing). */
export function setWord(text: string, size: number, fill: string, f: Font = display(), track = TRACK): Word {
  const ps = layout(f, text, size, 0, 0, track);
  const m = metrics(f, size);
  return { body: `<g fill="${fill}">${ps.map(p => `<path d="${p.d}"/>`).join('')}</g>`, w: ps[ps.length - 1].box.x2, top: -m.asc, bottom: m.desc, size };
}

/**
 * Longroom with the drawn L. figure = the upright, light = the floor.
 * Small sizes (< 24px) open the seam and thicken the floor so the light survives.
 */
export function lightWord(size: number, figure: string, light: string, ink: string, f: Font = display()): Word {
  const ps = layout(f, 'Longroom', size, 0, 0, TRACK);
  const m = metrics(f, size), L = ps[0];
  const l = layout(f, 'l', size)[0];
  const stem = l.box.x2 - l.box.x1;
  const small = size < 24;
  const ft = stem * (small ? 1.05 : 0.95);
  const seam = Math.max(stem * (small ? 0.3 : 0.2), small ? 0.9 : 0);
  const x = L.box.x1, x2 = L.box.x2 + stem * 0.15, top = -m.cap, r = stem / 2;
  const bot = -ft - seam;
  const up = `M${x} ${bot - r}V${top + r}a${r} ${r} 0 0 1 ${stem} 0V${bot - r}a${r} ${r} 0 0 1 ${-stem} 0Z`;
  const body = `<path fill="${figure}" d="${up}"/><rect fill="${light}" x="${x}" y="${-ft}" width="${x2 - x}" height="${ft}"/>` +
    `<g fill="${ink}">${ps.slice(1).map(p => `<path d="${p.d}"/>`).join('')}</g>`;
  return { body, w: ps[ps.length - 1].box.x2, top: -m.asc, bottom: m.desc, size };
}

/** A Word as standalone SVG; `h` sets the rendered height in px (defaults to natural). */
export function svgWord(w: Word, o: { pad?: number; h?: number; tight?: boolean } = {}) {
  const p = w.size * (o.pad ?? 0.04);
  const top = o.tight ? -w.size * 0.74 : w.top; // tight: cap height box, for lockups
  const bottom = o.tight ? w.size * 0.02 : w.bottom;
  const x = -p, y = top - p, W = w.w + 2 * p, H = bottom - top + 2 * p;
  const sc = o.h ? o.h / H : 1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x.toFixed(2)} ${y.toFixed(2)} ${W.toFixed(2)} ${H.toFixed(2)}" width="${(W * sc).toFixed(1)}" height="${(H * sc).toFixed(1)}">${w.body}</svg>`;
}
