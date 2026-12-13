// Writes the assets for both directions to svg/: wordmarks, marks, app icon, favicons (the 16px pixel drawing as SVG).
import fs from 'node:fs';
import path from 'node:path';
import { favicon, heroMark, pixelFavicon } from './apps.ts';
import { SVGOUT } from './board.ts';
import { PAL, tileSvg, wordSvg, type DirKey } from './ident.ts';

const clean = (s: string) => s.replace(/ style="[^"]*"/, '').replace(/ role="img" aria-label="Longroom"/, '').replace('<svg ', '<svg role="img" aria-label="Longroom" ');
fs.mkdirSync(SVGOUT, { recursive: true });
const w = (name: string, s: string) => fs.writeFileSync(path.join(SVGOUT, name), clean(s) + '\n');
for (const dir of ['A', 'G'] as DirKey[]) {
  const k = dir.toLowerCase();
  w(`${k}-wordmark-day.svg`, wordSvg(dir, PAL.day.ink, 100));
  w(`${k}-wordmark-night.svg`, wordSvg(dir, PAL.night.ink, 100));
  if (dir === 'G') { w(`${k}-wordmark-day-lit.svg`, wordSvg(dir, PAL.day.ink, 100, { lit: PAL.day.light })); w(`${k}-wordmark-night-lit.svg`, wordSvg(dir, PAL.night.ink, 100, { lit: PAL.night.light })); }
  w(`${k}-mark-day.svg`, heroMark(dir, 'day', 100));
  w(`${k}-mark-night.svg`, heroMark(dir, 'night', 100));
  w(`${k}-app-icon.svg`, tileSvg(dir, 512, { bg: PAL.night.ground, ring: PAL.night.light, weight: 700, fill: 0.8, radius: 0.22 }));
  w(`${k}-favicon-32.svg`, favicon(dir, 32, 'day'));
  w(`${k}-favicon-16.svg`, pixelFavicon(dir, 16));
}
console.log('wrote svg/');
