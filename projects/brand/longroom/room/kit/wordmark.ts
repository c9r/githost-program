// The wordmark, for any name: Instrument Serif italic, outlined to paths so nothing depends on the font.
// A build step, not runtime code. It needs opentype.js and @fontsource/instrument-serif in a node_modules folder.
//
//   NM=<node_modules> node kit/wordmark.ts "Name" out.svg [color]
//
// Or import { wordmark } and get { svg, d, width, height, baseline } to compose your own lockup.
import fs from 'node:fs';
import path from 'node:path';

const NM = process.env.NM ?? '';
const FONT = '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff';
let font: any;
async function load() {
  if (font) return font;
  if (!NM) throw new Error('set NM to a node_modules folder with opentype.js and @fontsource/instrument-serif');
  const ot = await import(path.join(NM, 'opentype.js/dist/opentype.mjs'));
  const buf = fs.readFileSync(path.join(NM, FONT));
  font = ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  return font;
}

/**
 * Outline `name` at `size` px per em, set as the name is always set: italic, tracked a hair tight (-0.005em), kerned.
 * Returns the path with its box: x from 0, the baseline at `baseline`, and the cap height for aligning a mark.
 */
export async function wordmark(name: string, size = 100, color = 'currentColor') {
  const f = await load();
  const s = size / f.unitsPerEm, track = -0.005 * size;
  const glyphs = f.stringToGlyphs(name);
  let x = 0, d = '', x1 = 0;
  const asc = f.ascender * s;
  glyphs.forEach((g: any, i: number) => {
    const p = g.getPath(x, asc, size);
    d += p.toPathData(2);
    x1 = Math.max(x1, p.getBoundingBox().x2);
    x += g.advanceWidth * s + track;
    if (i < glyphs.length - 1) x += f.getKerningValue(g, glyphs[i + 1]) * s;
  });
  const width = Math.ceil(Math.max(x1, x - track) + 0.04 * size); // room for the italic's overhang
  const height = Math.ceil(asc - f.descender * s);
  const cap = f.tables.os2.sCapHeight * s, xh = f.tables.os2.sxHeight * s;
  const label = name.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${label}"><path d="${d}" fill="${color}"/></svg>`;
  return { svg, d, width, height, baseline: asc, cap, xh };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [name, out, color] = process.argv.slice(2);
  if (!name || !out) { console.error('usage: NM=<node_modules> node kit/wordmark.ts "Name" out.svg [color]'); process.exit(1); }
  const w = await wordmark(name, 100, color ?? '#1b2a3a');
  fs.writeFileSync(out, w.svg);
  console.log('wrote', out, `${w.width}×${w.height}`);
}
