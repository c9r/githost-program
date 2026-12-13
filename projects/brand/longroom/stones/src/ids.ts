// The three crafted routes as Identities for the application mockups.
import * as K from './kit.ts';
import type { Identity } from './apps.ts';

const svgAt = (px: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}">${body}</svg>`;
// a big mark standing on a hairline ground, filling the hero's right side
const standing = (body: string, w: number, h: number, ground: string) => {
  const s = Math.min(w * 0.82, h * 0.78);
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g transform="translate(${(w - s) / 2 - 40} ${h - 90 - s * 0.94}) scale(${s / 100})">${body}</g><rect x="0" y="${h - 90 + s * 0.0}" width="${w}" height="1" fill="${ground}"/></svg>`;
};

// ── 05 Light between ──
export const LIGHT: Identity = {
  name: 'Light between',
  day: K.LB.day, night: K.LB.night,
  lockup: (h, night, small) => K.lbLockup(night, small).svg(h),
  mark: (px, night, small) => svgAt(px, K.lbMark(night, small ?? px <= 32)),
  fav16: () => K.favLB(16),
  icon: (px) => K.iconLB(px),
  display: "'Host Grotesk'",
  accent: { day: K.LB.day.light, night: K.LB.night.light },
  heroArt: (night, w, h) => night
    ? standing(K.lbMark(true, false, { stone: K.LB.night.dim, light: K.LB.night.pale }), w, h, '#2a2826')
    : standing(K.lbMark(false), w, h, '#d9d5ce'),
};

// ── 01 the stones, as they are ──
export const STONES: Identity = {
  name: 'The stones, as they are',
  day: K.ST.day, night: K.ST.night,
  lockup: (h, night, small) => K.stLockup(night, small).svg(h),
  mark: (px, night, small) => svgAt(px, K.stMark(night, small ?? px <= 32)),
  fav16: () => K.favST(16),
  icon: (px) => K.iconST(px),
  display: "'Host Grotesk'",
  accent: { day: K.ST.day.b, night: K.ST.night.b },
  heroArt: (night, w, h) => standing(K.stMark(night), w, h, night ? '#2e2a26' : '#d9d3c9'),
};

// ── 03 the stones in the word (in the stones' own colors) ──
const ooWord = (night: boolean) => K.WORD_OO(night ? [K.ST.night.a, K.ST.night.b] : [K.ST.day.a, K.ST.day.b]);
export const WORDSTONES: Identity = {
  name: 'The stones in the word',
  day: K.ST.day, night: K.ST.night,
  lockup: (h, night) => K.wordOnly(night ? K.ST.night.ink : K.ST.day.ink, ooWord(night)).svg(h * 0.92),
  mark: (px, night, small) => svgAt(px, K.stMark(night, small ?? px <= 32)),
  fav16: () => K.favST(16),
  icon: (px) => K.iconST(px),
  display: "'Host Grotesk'",
  accent: { day: K.ST.day.b, night: K.ST.night.b },
  heroArt: (night, w, h) => standing(K.stMark(night), w, h, night ? '#2e2a26' : '#d9d3c9'),
};
