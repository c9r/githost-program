// The wordmark, for any name: Host Grotesk 600 (the word githost has shipped since the first landing; the UI is set in Red Hat Text), lowercase as given, one color, outlined to paths so nothing
// depends on the font. (Instrument Serif italic is retired; the owner found it appalling.) No dot or letter is
// colored apart: every letter is the same ink. A build step, not runtime code. It needs opentype.js and
// @fontsource/host-grotesk in a node_modules folder.
//
//   NM=<node_modules> node kit/wordmark.ts "Name" out.svg [color]
//
// Or import { wordmark } and get { svg, d, width, height, baseline } to compose your own lockup.
import fs from 'node:fs';
import path from 'node:path';

const NM = process.env.NM ?? '';
const FONT = '@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff';
let font: any;
async function load() {
  if (font) return font;
  if (!NM) throw new Error('set NM to a node_modules folder with opentype.js and @fontsource/host-grotesk');
  const ot = await import(path.join(NM, 'opentype.js/dist/opentype.mjs'));
  const buf = fs.readFileSync(path.join(NM, FONT));
  font = ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  return font;
}

/**
 * Outline `name` at `size` px per em, set as the name is always set: Host Grotesk 600, tracked a hair tight (-0.01em), kerned.
 * Returns the path with its box: x from 0, the baseline at `baseline`, and the cap height, x-height and
 * `ink` (the drawn ascender height: baseline to the top of the tallest letter, h's and t's) for sizing a mark,
 * `over`, the o's overshoot below the baseline, and `oh`, the o's drawn height, for setting a round mark optically on the line.
 */
export async function wordmark(name: string, size = 100, color = 'currentColor') {
  const f = await load();
  const s = size / f.unitsPerEm, track = -0.01 * size;
  const glyphs = f.stringToGlyphs(name);
  let x = 0, d = '', x1 = 0, asc1 = Infinity;
  const asc = f.ascender * s;
  glyphs.forEach((g: any, i: number) => {
    const p = g.getPath(x, asc, size);
    d += p.toPathData(2);
    x1 = Math.max(x1, p.getBoundingBox().x2);
    asc1 = Math.min(asc1, p.getBoundingBox().y1);
    x += g.advanceWidth * s + track;
    if (i < glyphs.length - 1) x += f.getKerningValue(g, glyphs[i + 1]) * s;
  });
  const width = Math.ceil(Math.max(x1, x - track));
  const height = Math.ceil(asc - f.descender * s);
  const cap = f.tables.os2.sCapHeight * s, xh = f.tables.os2.sxHeight * s;
  const label = name.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${label}"><path d="${d}" fill="${color}"/></svg>`;
  // Optical overshoot: how far a round letter's curve passes the baseline (the o's bottom below it), so a
  // round mark set beside the word can dip and rise by the same amount and sit on the line as the o does.
  const ob = f.charToGlyph('o').getPath(0, asc, size).getBoundingBox();
  const over = Math.max(0, ob.y2 - asc);
  return { svg, d, width, height, baseline: asc, cap, xh, ink: asc - asc1, over, oh: ob.y2 - ob.y1 };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [name, out, color] = process.argv.slice(2);
  if (!name || !out) { console.error('usage: NM=<node_modules> node kit/wordmark.ts "Name" out.svg [color]'); process.exit(1); }
  const w = await wordmark(name, 100, color ?? '#1b2a3a');
  fs.writeFileSync(out, w.svg);
  console.log('wrote', out, `${w.width}×${w.height}`);
}
