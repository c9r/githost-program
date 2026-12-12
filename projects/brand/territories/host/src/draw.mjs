// Draws the carried-forward marks and the wordmark as SVG sources in ../svg/.
// node src/draw.mjs   (needs opentype.js and @fontsource fonts in $TMPDIR/tools; see src/README.md)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const req = createRequire(path.join(process.env.TMPDIR, 'tools', 'x.js'));
const opentype = req('opentype.js');
const FONTS = path.join(process.env.TMPDIR, 'tools', 'node_modules', '@fontsource');
const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..', 'svg');

export const INK = '#26221e', CLAY = '#b4481f', PAPER = '#fbfaf7', INK_D = '#efe8de', CLAY_D = '#e8875c';

// ---- Marks on a 32-unit grid, stroke 4, every edge on an even unit, so at 16 px (2 units a pixel)
// each edge lands on a whole pixel. The door stands on a step: a letter never has a threshold, so the
// mark can't be read as an "n" beside the word.
// "Fanlight" (recommended): a doorway on its step, the light kept on in the fanlight over it. Where
// the lamp of sketch 04 went when it had to stop looking like a head: into the architecture.
export const markFanlight = (ink = INK, clay = CLAY) =>
  `<path d="M10 26V12a6 6 0 0 1 12 0v14" fill="none" stroke="${ink}" stroke-width="4"/>` +
  `<path d="M12 12a4 4 0 0 1 8 0z" fill="${clay}"/>` +
  `<rect x="4" y="26" width="24" height="4" fill="${ink}"/>`;
// The large cut (above ~48 px): same geometry, lighter jambs and step, so it reads as architecture
// drawn, not a block. The small cut above is the one for favicons and headers.
export const markFanlightLarge = (ink = INK, clay = CLAY) =>
  `<path d="M10 26.5V12a6 6 0 0 1 12 0v14.5" fill="none" stroke="${ink}" stroke-width="3.25"/>` +
  `<path d="M11.625 12a4.375 4.375 0 0 1 8.75 0z" fill="${clay}"/>` +
  `<rect x="5" y="26.5" width="22" height="2.75" fill="${ink}"/>`;
// The drawing (hero sizes, 200 px and up): the door as an architect's line, the fanlight still solid.
// At this size the mark stops being a sign and becomes a picture of the place.
export const markFanlightLine = (ink = INK, clay = CLAY, w = 0.9) =>
  `<path d="M10 26.5V12a6 6 0 0 1 12 0v14.5M8.2 26.5V12a7.8 7.8 0 0 1 15.6 0v14.5" fill="none" stroke="${ink}" stroke-width="${w}"/>` +
  `<path d="M10.45 12a5.55 5.55 0 0 1 11.1 0z" fill="${clay}"/>` +
  `<path d="M10.45 12h11.1M16 6.45V12M12.1 8.1L16 12l3.9-3.9" fill="none" stroke="${ink}" stroke-width="${w * 0.6}"/>` +
  `<path d="M4.5 26.95h23M3.5 29.3h25" fill="none" stroke="${ink}" stroke-width="${w}"/>`;
// "Open door": a solid arched door on its step, standing ajar; the light is the gap.
export const markOpenDoor = (ink = INK, clay = CLAY) =>
  `<path d="M8 26V12a8 8 0 0 1 16 0v14z" fill="${ink}"/>` +
  `<path d="M18 4.25V26h3V5.6a8 8 0 0 0-3-1.35z" fill="${clay}"/>` +
  `<rect x="4" y="26" width="24" height="4" fill="${ink}"/>`;
// "Porch light": sketch 04 kept literal, the lamp moved beside the door so it reads as a lamp.
export const markPorch = (ink = INK, clay = CLAY) =>
  `<path d="M8 26V13a6 6 0 0 1 12 0v13" fill="none" stroke="${ink}" stroke-width="4"/>` +
  `<circle cx="25.5" cy="11" r="2.75" fill="${clay}"/>` +
  `<rect x="3" y="26" width="26" height="4" fill="${ink}"/>`;
// The crop of every mark to its own bounds, for lockups and large drawings.
export const MARK_BOX = [4, 4, 24, 26];

const svg = (inner, vb = '0 0 32 32', title = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${title ? `<title>${title}</title>` : ''}${inner}</svg>\n`;

// ---- Wordmark: Red Hat Display, redrawn. Glyph outlines from the open font (OFL), then:
// the i's tittle becomes the lamp (a clay disc, a touch larger and higher than the tittle it replaces),
// spacing is set by eye for display sizes (tighter than the font's text spacing), and the word is
// one outline, not live type.
function load(file) { const b = fs.readFileSync(file); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
export function wordmark({ face = 'red-hat-display', weight = 600, size = 100, kern = {}, lampR = 0.074, lampLift = 0, ink = INK, clay = CLAY, text = 'githost' } = {}) {
  const f = load(path.join(FONTS, face, 'files', `${face}-latin-${weight}-normal.woff`));
  let x = 0, parts = [], lamp = '', minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const chars = [...text];
  chars.forEach((ch, i) => {
    const isI = ch === 'i';
    const g = f.charToGlyph(isI ? 'ı' : ch);
    const p = g.getPath(x, 0, size), bb = p.getBoundingBox();
    parts.push(p.toPathData(2));
    minX = Math.min(minX, bb.x1); maxX = Math.max(maxX, bb.x2); minY = Math.min(minY, bb.y1); maxY = Math.max(maxY, bb.y2);
    if (isI) {
      const cx = (bb.x1 + bb.x2) / 2, stem = bb.x2 - bb.x1, r = size * lampR;
      const cy = bb.y1 - stem * 0.95 - r - lampLift * size;
      lamp = `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="${clay}"/>`;
      minY = Math.min(minY, cy - r);
    }
    x += g.advanceWidth * size / f.unitsPerEm + (kern[ch + (chars[i + 1] ?? '')] ?? kern['*'] ?? 0) * size;
  });
  const pad = 0;
  const vb = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad].map(v => +v.toFixed(2));
  return { vb, inner: `<path d="${parts.join('')}" fill="${ink}"/>${lamp}`, xh: (f.tables.os2.sxHeight) * size / f.unitsPerEm, base: -minY };
}

// Display spacing, tightened by eye: open pairs (t-h, o-s) closed, the round pairs left their air.
export const KERN = { '*': -0.012, 'th': -0.02, 'ho': -0.01, 'st': -0.018, 'gi': -0.004, 'it': -0.008 };

if (process.argv[1] === new URL(import.meta.url).pathname) {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'mark-fanlight.svg'), svg(markFanlight(), '0 0 32 32', 'githost'));
  fs.writeFileSync(path.join(out, 'mark-fanlight-dark.svg'), svg(markFanlight(INK_D, CLAY_D), '0 0 32 32', 'githost'));
  fs.writeFileSync(path.join(out, 'mark-fanlight-mono.svg'), svg(markFanlight('currentColor', 'currentColor'), '0 0 32 32', 'githost'));
  fs.writeFileSync(path.join(out, 'mark-fanlight-large.svg'), svg(markFanlightLarge(), '0 0 32 32', 'githost'));
  fs.writeFileSync(path.join(out, 'mark-fanlight-drawing.svg'), svg(markFanlightLine(), '0 0 32 32', 'githost'));
  fs.writeFileSync(path.join(out, 'mark-porch-light.svg'), svg(markPorch(), '0 0 32 32', 'githost'));
  fs.writeFileSync(path.join(out, 'mark-open-door.svg'), svg(markOpenDoor(), '0 0 32 32', 'githost'));
  // Favicon: the mark on an ink tile, square corners (the product's rule), light inverted.
  fs.writeFileSync(path.join(out, 'favicon.svg'), svg(
    `<style>.i{stroke:${INK}}.f{fill:${INK}}.t{fill:${PAPER}}@media (prefers-color-scheme:dark){.i{stroke:${INK_D}}.f{fill:${INK_D}}.t{fill:#1b1815}}</style>` +
    `<rect class="t" width="32" height="32"/>` + markFanlight('x', CLAY).replace('stroke="x"', 'class="i"').replace('fill="x"', 'class="f"'), '0 0 32 32', 'githost'));
  for (const w of [500, 600]) {
    const m = wordmark({ weight: w, kern: KERN });
    fs.writeFileSync(path.join(out, `wordmark-${w}.svg`), svg(m.inner, m.vb.join(' '), 'githost'));
  }
  const m = wordmark({ weight: 600, kern: KERN, ink: INK_D, clay: CLAY_D });
  fs.writeFileSync(path.join(out, 'wordmark-600-dark.svg'), svg(m.inner, m.vb.join(' '), 'githost'));
  console.log('drawn');
}
