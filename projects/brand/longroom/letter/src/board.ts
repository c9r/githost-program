// Shared board shell: fonts as @font-face from $TMPDIR/tools, render through shot.ts, write webp to boards/.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { NM, TOOLS } from './oo.ts';

export const HERE = path.dirname(new URL(import.meta.url).pathname);
export const BOARDS = path.join(HERE, '..', 'boards');
export const SVGOUT = path.join(HERE, '..', 'svg');
const fp = (p: string) => 'file://' + path.join(NM, p);

const faces: [string, string, string][] = [
  ['Host Grotesk', '400', '@fontsource/host-grotesk/files/host-grotesk-latin-400-normal.woff2'],
  ['Host Grotesk', '500', '@fontsource/host-grotesk/files/host-grotesk-latin-500-normal.woff2'],
  ['Host Grotesk', '600', '@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff2'],
  ['Red Hat Text', '400', '@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2'],
  ['Red Hat Text', '500', '@fontsource/red-hat-text/files/red-hat-text-latin-500-normal.woff2'],
  ['Red Hat Text', '600', '@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2'],
  ['Instrument Sans', '400', '@fontsource/instrument-sans/files/instrument-sans-latin-400-normal.woff2'],
  ['Instrument Sans', '500', '@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff2'],
  ['Instrument Sans', '600', '@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff2'],
  ['JetBrains Mono', '400', '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'],
  ['IBM Plex Mono', '400', '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2'],
];
const varFaces: [string, string, string][] = [
  ['Newsreader', '200 800', '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2'],
  ['Fraunces', '100 900', '@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2'],
];
export const fontCSS = () =>
  faces.map(([f, w, p]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(${fp(p)})}`).join('\n') +
  varFaces.map(([f, w, p]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(${fp(p)})}`).join('\n');

export function render(name: string, html: string, w: number, h: number, scale = 1, trim = true, bg = '#ebe7df') {
  const tmp = process.env.TMPDIR ?? '/tmp';
  const f = path.join(tmp, `lr-letter-${name}.html`);
  fs.writeFileSync(f, html);
  const png = path.join(tmp, `lr-letter-${name}.png`);
  execFileSync('node', [path.join(TOOLS, 'shot.ts'), f, png, String(w), String(h), String(scale)], { stdio: 'inherit' });
  fs.mkdirSync(BOARDS, { recursive: true });
  const args = trim ? [png, '-trim', '+repage', '-bordercolor', bg, '-border', String(64 * scale)] : [png];
  execFileSync('magick', [...args, '-quality', '88', path.join(BOARDS, `${name}.webp`)]);
  console.log(`wrote boards/${name}.webp`);
  return png;
}
export const svgEl = (vb: [number, number, number, number], body: string, style = '') =>
  `<svg viewBox="${vb.map((v) => +v.toFixed(2)).join(' ')}" style="display:block;overflow:visible;${style}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

/** Rasterize an SVG string at its real pixel size through the browser; returns the PNG path. */
export function rasterize(name: string, svg: string, px: number, bg = 'transparent') {
  const tmp = process.env.TMPDIR ?? '/tmp';
  const f = path.join(tmp, `lr-letter-r-${name}.html`);
  fs.writeFileSync(f, `<!doctype html><style>*{margin:0}html,body{background:${bg};width:${px}px;height:${px}px;overflow:hidden}</style>${svg}`);
  const png = path.join(tmp, `lr-letter-r-${name}.png`);
  execFileSync('node', [path.join(TOOLS, 'shot.ts'), f, png, String(px), String(px), '1'], { stdio: 'ignore' });
  return png;
}
export const dataPng = (png: string) => 'data:image/png;base64,' + fs.readFileSync(png).toString('base64');
