// Shared drawing helpers for the Longroom stones boards.
// The stone geometry is the stones identity's own (identity/symbol/final/src), reused, not copied.
import { stone } from '../../../identity/symbol/final/src/stone.ts';
import { mk, VF } from '../../../identity/symbol/final/src/mark.ts';
import path from 'node:path';
import fs from 'node:fs';

export type StoneP = { x: number; y: number; rot?: number; t: number; b: number; l: number; r: number; q?: number[]; skew?: number };
export const d = (p: StoneP): string => stone({ q: [0.6, 0.62, 0.68, 0.58], ...p }).d;
export const lean = (): string[] => mk(VF).map((s: { d: string }) => s.d);

export const svg = (body: string, vb = '0 0 100 100', extra = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra}>${body}</svg>`;
export const path_ = (dd: string, fill: string): string => `<path d="${dd}" fill="${fill}"/>`;

// Fonts are installed outside the repository (see README). The build folder sits beside them in $TMPDIR.
export const TMP = process.env.TMPDIR ?? '.';
export const BUILD = path.join(TMP, 'build');
const FONTS = '../tools/node_modules';
export const fontCSS = `
@font-face{font-family:'Host Grotesk';font-weight:400;src:url(${FONTS}/@fontsource/host-grotesk/files/host-grotesk-latin-400-normal.woff2)}
@font-face{font-family:'Host Grotesk';font-weight:600;src:url(${FONTS}/@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff2)}
@font-face{font-family:'Host Grotesk';font-weight:700;src:url(${FONTS}/@fontsource/host-grotesk/files/host-grotesk-latin-700-normal.woff2)}
@font-face{font-family:'Red Hat Text';font-weight:400;src:url(${FONTS}/@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
@font-face{font-family:'Red Hat Text';font-weight:500;src:url(${FONTS}/@fontsource/red-hat-text/files/red-hat-text-latin-500-normal.woff2)}
@font-face{font-family:'Red Hat Text';font-weight:600;src:url(${FONTS}/@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}
@font-face{font-family:'Fraunces';font-weight:100 900;src:url(${FONTS}/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2)}
@font-face{font-family:'Instrument Serif';src:url(${FONTS}/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2)}
@font-face{font-family:'Newsreader';font-weight:200 800;src:url(${FONTS}/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2)}
@font-face{font-family:'Bricolage';font-weight:200 800;src:url(${FONTS}/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2)}
@font-face{font-family:'Young Serif';src:url(${FONTS}/@fontsource/young-serif/files/young-serif-latin-400-normal.woff2)}
`;
export const write = (name: string, html: string): string => {
  fs.mkdirSync(BUILD, { recursive: true });
  const f = path.join(BUILD, name);
  fs.writeFileSync(f, html);
  return f;
};
