// The app icon: the mark on the product's own warm ground, in the kit's superellipse (n = 4.6), with no outline.
// Day is warm paper, night warm charcoal; the light carries the color in both.
import { squircle } from '../../../longroom/room/kit/colony.ts';
import type { Mood, Opts } from './marks.ts';

export const TILE = {
  day: { top: '#f8f5ef', bottom: '#ebe6dd' },
  night: { top: '#2a2521', bottom: '#151311' },
} as const;

/** `draw` is a mark; `scale` is the share of the tile the mark's 100 box takes. */
export function appIcon(draw: (o: Opts) => string, mood: Mood, size: number, o: { scale?: number; label?: string; dx?: number; dy?: number } = {}) {
  const s = o.scale ?? 0.8, off = (100 - 100 * s) / 2;
  const id = `ai${mood}${size}`;
  const inner = draw({ mood, size: 100, id: id + 'm' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const a11y = o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" ${a11y}><defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TILE[mood].top}"/><stop offset="1" stop-color="${TILE[mood].bottom}"/></linearGradient></defs><path d="${squircle()}" fill="url(#${id}t)"/><g transform="translate(${off + (o.dx ?? 0)},${off + (o.dy ?? 0)}) scale(${s})">${inner}</g></svg>`;
}
