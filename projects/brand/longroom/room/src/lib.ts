// Shared helpers: fonts (as outlines and as @font-face), HTML page shell, render.
// NM points at a node_modules folder holding opentype.js, playwright-core and @fontsource packages.
import fs from 'node:fs';
import path from 'node:path';

export const NM = process.env.NM ?? '';
if (!NM) throw new Error('set NM to a node_modules folder with opentype.js and @fontsource');
const ot = await import(path.join(NM, 'opentype.js/dist/opentype.mjs'));

const cache = new Map<string, any>();
export function font(pkg: string, file: string) {
  const key = pkg + file;
  if (!cache.has(key)) {
    const buf = fs.readFileSync(path.join(NM, pkg, 'files', file));
    cache.set(key, ot.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  }
  return cache.get(key);
}
export const F = {
  host600: () => font('@fontsource/host-grotesk', 'host-grotesk-latin-600-normal.woff'),
  host700: () => font('@fontsource/host-grotesk', 'host-grotesk-latin-700-normal.woff'),
  inst600: () => font('@fontsource/instrument-sans', 'instrument-sans-latin-600-normal.woff'),
  frau600: () => font('@fontsource/fraunces', 'fraunces-latin-600-normal.woff'),
  frau500: () => font('@fontsource/fraunces', 'fraunces-latin-500-normal.woff'),
  schib600: () => font('@fontsource/schibsted-grotesk', 'schibsted-grotesk-latin-600-normal.woff'),
  inter600: () => font('@fontsource/inter-tight', 'inter-tight-latin-600-normal.woff'),
  funnel600: () => font('@fontsource/funnel-display', 'funnel-display-latin-600-normal.woff'),
  onest600: () => font('@fontsource/onest', 'onest-latin-600-normal.woff'),
  fig600: () => font('@fontsource/figtree', 'figtree-latin-600-normal.woff'),
  hanken600: () => font('@fontsource/hanken-grotesk', 'hanken-grotesk-latin-600-normal.woff'),
  rht600: () => font('@fontsource/red-hat-text', 'red-hat-text-latin-600-normal.woff'),
};

export type Glyph = { ch: string; d: string; x: number; adv: number; bb: { x1: number; y1: number; x2: number; y2: number } };
/** Lay out text at size (px per em), baseline y=0, with kerning and tracking (em). */
export function layout(f: any, text: string, size: number, tracking = 0): { glyphs: Glyph[]; width: number } {
  const scale = size / f.unitsPerEm;
  const gs = f.stringToGlyphs(text);
  let x = 0;
  const glyphs: Glyph[] = [];
  gs.forEach((g: any, i: number) => {
    const p = g.getPath(x, 0, size);
    const bb = p.getBoundingBox();
    glyphs.push({ ch: text[i], d: p.toPathData(3), x, adv: g.advanceWidth * scale, bb });
    x += g.advanceWidth * scale + tracking * size;
    if (i < gs.length - 1) x += f.getKerningValue(g, gs[i + 1]) * scale;
  });
  return { glyphs, width: x - tracking * size };
}
export const metrics = (f: any, size: number) => {
  const s = size / f.unitsPerEm;
  const os2 = f.tables.os2;
  return { xh: os2.sxHeight * s, cap: os2.sCapHeight * s, asc: f.ascender * s, desc: f.descender * s };
};

export const fontFace = (name: string, pkg: string, file: string, weight: string) =>
  `@font-face{font-family:'${name}';src:url('file://${path.join(NM, pkg, 'files', file)}') format('woff2');font-weight:${weight};}`;
export const webFonts = [
  fontFace('Host Grotesk', '@fontsource-variable/host-grotesk', 'host-grotesk-latin-wght-normal.woff2', '300 800'),
  fontFace('Red Hat Text', '@fontsource-variable/red-hat-text', 'red-hat-text-latin-wght-normal.woff2', '300 700'),
  fontFace('Fraunces', '@fontsource-variable/fraunces', 'fraunces-latin-full-normal.woff2', '100 900'),
  fontFace('Instrument Sans', '@fontsource-variable/instrument-sans', 'instrument-sans-latin-wght-normal.woff2', '400 700'),
  fontFace('Funnel Display', '@fontsource/funnel-display', 'funnel-display-latin-600-normal.woff2', '600'),
  fontFace('JetBrains Mono', '@fontsource/jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff2', '400'),
].join('\n');

/** Render HTML to PNG through $PROGRAM_BROWSER with a screencast frame, then webp. */
export async function render(html: string, out: string, w: number, h: number, scale = 2, colorScheme: 'light' | 'dark' = 'light') {
  const { chromium } = await import(path.join(NM, 'playwright-core/index.mjs'));
  const tmp = path.join(process.env.TMPDIR ?? '/tmp', 'lr-room-' + path.basename(out) + '.html');
  fs.writeFileSync(tmp, html);
  const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
  const ctx = await b.newContext({ viewport: { width: w * scale, height: h * scale }, colorScheme });
  const p = await ctx.newPage();
  await p.goto('file://' + tmp);
  await p.evaluate((z) => { (document.documentElement.style as any).zoom = String(z); return (document as any).fonts.ready; }, scale);
  await p.waitForTimeout(300);
  const cdp = await ctx.newCDPSession(p);
  const frame: string = await new Promise(async (res) => {
    cdp.on('Page.screencastFrame', async (f: any) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); res(f.data); });
    await cdp.send('Page.startScreencast', { format: 'png', maxWidth: w * scale, maxHeight: h * scale });
  });
  const png = out.replace(/\.webp$/, '.png');
  fs.writeFileSync(png, Buffer.from(frame, 'base64'));
  await b.close();
  if (out.endsWith('.webp')) {
    const { execFileSync } = await import('node:child_process');
    execFileSync('magick', [png, '-quality', '88', out]);
    fs.unlinkSync(png);
  }
}

export const page = (body: string, css: string, bg = '#ebe7df') => `<!doctype html><html><head><meta charset="utf-8"><style>
${webFonts}
*{box-sizing:border-box;margin:0;padding:0}
body{background:${bg};font-family:'Red Hat Text';color:#1d1b18;-webkit-font-smoothing:antialiased}
${css}
</style></head><body>${body}</body></html>`;
