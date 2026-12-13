// Builds the kit's static assets for a name: marks, favicons, app icons, lockups, README headers, tokens.css,
// and the contrast table. The name is an argument because it isn't settled; nothing here bakes one in.
//
//   NM=<node_modules> node kit/build.ts ["Name"]
//
// NM holds opentype.js, @fontsource/red-hat-text and playwright-core. PNGs are drawn through a
// headless Chrome at $PROGRAM_BROWSER (a DevTools endpoint) and resized with ImageMagick (`magick`).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { mark, hero, colony, CREATURE, type Mode, type Pt } from './colony.ts';
import { wordmark } from './wordmark.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, 'assets');
const NAME = process.argv[2] ?? 'Name';
const NM = process.env.NM ?? '';
fs.mkdirSync(OUT, { recursive: true });
const write = (f: string, s: string) => { fs.writeFileSync(path.join(OUT, f), s); return f; };
const strip = (svg: string) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const WORD = { day: '#1b2a3a', night: '#efe9e1' }; // the ink token in each mood: the name is plain ink

// ——— marks ———
for (const mode of ['day', 'night'] as Mode[]) {
  write(`mark-${mode}.svg`, mark(mode, 512, { label: 'mark' }));
  write(`mark-${mode}-small.svg`, mark(mode, 32, { label: 'mark' }));
}
write('mark-day-tile.svg', mark('day', 512, { tile: true, label: 'mark' }));
write('mark-day-tile-small.svg', mark('day', 32, { tile: true, label: 'mark' }));

// ——— favicon.svg: day (free) in a light browser, the deep tile in a dark one ———
const fav = (mode: Mode, tile: boolean) => strip(mark(mode, 100, { detail: 'small', tile, id: 'f' + mode[0] }));
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="32" height="32"><style>.n{display:none}@media (prefers-color-scheme:dark){.d{display:none}.n{display:inline}}</style><g class="d">${fav('day', false)}</g><g class="n">${fav('night', true)}</g></svg>`);

// ——— lockups and wordmarks ———
async function lockup(mode: Mode, M = 120) {
  const w = await wordmark(NAME, M * 0.62, WORD[mode]);
  const gap = M * 0.2, H = M, W = Math.ceil(M + gap + w.width);
  const y = H / 2 + w.ink / 2 - w.baseline; // the word's ascender height centered on the mark
  const m = mark(mode, M, { tile: mode === 'night', id: 'lk' + mode[0], label: undefined });
  return { W, H, inner: `<svg x="0" y="0" width="${M}" height="${M}" viewBox="0 0 100 100" overflow="visible">${strip(m)}</svg><path transform="translate(${(M + gap).toFixed(1)},${y.toFixed(1)})" d="${w.d}" fill="${WORD[mode]}"/>` };
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
for (const mode of ['day', 'night'] as Mode[]) {
  const l = await lockup(mode);
  write(`lockup-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l.W} ${l.H}" width="${l.W}" height="${l.H}" role="img" aria-label="${esc(NAME)}" overflow="visible">${l.inner}</svg>`);
  write(`wordmark-${mode}.svg`, (await wordmark(NAME, 100, WORD[mode])).svg);
}

// ——— README headers: a colony crossing, the lockup at left. Use with <picture> and prefers-color-scheme. ———
for (const mode of ['day', 'night'] as Mode[]) {
  const W = 1280, H = 320, l = await lockup(mode, 104);
  const id = 'rh' + mode[0];
  const MEM = ['#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff', '#8fe3ff', '#ffc46b', '#8fe3ff'];
  const ctrl: Pt[] = [[690, 56], [712, 130], [790, 186], [930, 200], [1060, 168], [1170, 196], [1300, 236]];
  const body = colony({ seed: 8, ctrl, bells: 5, groups: 11, scale: 2.4, headEnd: 0.2, taper: true, lightGlow: 2.4, members: MEM, tentLen: 0.5, spread: 0.42, stemW: 0.6, t: 0.35 }, mode, id);
  const ground = mode === 'day' ? CREATURE.day.ground : CREATURE.night.deep;
  write(`readme-header-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(NAME)}"><defs><filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><clipPath id="${id}c"><rect width="${W}" height="${H}" rx="${mode === 'day' ? 0 : 16}"/></clipPath></defs><g clip-path="url(#${id}c)"><rect width="${W}" height="${H}" fill="${ground}"/>${body}</g><g transform="translate(72,${(H - l.H) / 2})">${l.inner}</g></svg>`);
}

// ——— tokens.css, from tokens.json ———
const tokens = JSON.parse(fs.readFileSync(path.join(HERE, 'tokens.json'), 'utf8'));
const vars = (k: 'light' | 'dark') => Object.entries(tokens.color).filter(([n]) => !n.startsWith('$')).map(([n, v]: [string, any]) => `  --cl-${n}: ${v[k]};`).join('\n');
const fonts = `  --cl-font-display: '${tokens.font.display.family}', system-ui, sans-serif;\n  --cl-font-ui: '${tokens.font.ui.family}', system-ui, sans-serif;\n  --cl-font-mono: '${tokens.font.mono.family}', ui-monospace, monospace;\n  --cl-loop: ${tokens.motion.loop};\n  --cl-beat: ${tokens.motion.beat};`;
fs.writeFileSync(path.join(HERE, 'tokens.css'), `/* Generated from tokens.json by build.ts. Prefix cl- (colony) until the name is settled. */
/* Light is the day mood, dark the night mood. Each is drawn for its own light; neither is the other inverted. */
:root {
${vars('light')}
${fonts}
  color-scheme: light dark;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
${vars('dark').replace(/^/gm, '  ')}
  }
}
:root[data-theme='dark'] {
${vars('dark')}
}
/* Show the creature drawn for the current mood: render both, mark each with its class. */
.cl-night { display: none; }
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) .cl-day { display: none; } :root:not([data-theme='light']) .cl-night { display: revert; } }
:root[data-theme='dark'] .cl-day { display: none; }
:root[data-theme='dark'] .cl-night { display: revert; }
`);

// ——— contrast, WCAG 2 ———
const lum = (hex: string) => { const c = hex.replace('#', '').match(/../g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const C = tokens.color;
const pairs: [string, string, string][] = [['ink', 'ground', 'text'], ['ink-muted', 'ground', 'text'], ['ink', 'surface', 'text'], ['accent-follow', 'ground', 'links, focus (needs 4.5 / 3)'], ['accent-follow', 'surface', 'links on panels'], ['accent-action', 'ground', "fill only, never a state's sole cue"], ['on-accent-action', 'accent-action', 'button label'], ['attention', 'ground', 'text'], ['person-ink', 'ground', 'text'], ['agent-ink', 'ground', 'text'], ['person', 'ground', 'dot or fill (non-text)'], ['agent', 'ground', 'dot or fill (non-text)']];
const row = ([a, b, use]: [string, string, string]) => `| ${a} on ${b} | ${ratio(C[a].light, C[b].light).toFixed(1)} | ${ratio(C[a].dark, C[b].dark).toFixed(1)} | ${use} |`;
fs.writeFileSync(path.join(HERE, 'contrast.md'), `# Contrast (generated by build.ts from tokens.json)\n\nWCAG 2 contrast ratios. Body text needs 4.5, large text and non-text (focus rings, a fill's edge, icons) 3.\n\n| pair | day | night | used for |\n|---|---|---|---|\n${pairs.map(row).join('\n')}\n`);

// ——— PNGs: favicon 16/32 and .ico, app icons (full bleed) at 180 and 512, in both moods ———
if (process.env.PROGRAM_BROWSER && NM) {
  const { chromium } = await import(path.join(NM, 'playwright-core/index.mjs'));
  const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  const png = async (svg: string, px: number, out: string) => {
    const R = 512; // small viewports come back from the screencast cropped; draw everything at 512 and resize
    const ctx = await b.newContext({ viewport: { width: R, height: R } });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    await p.setContent(`<!doctype html><style>*{margin:0}html,body{background:transparent}svg{display:block;width:${R}px;height:${R}px}</style>${svg}`);
    await p.waitForTimeout(150);
    const data: string = await new Promise(async (res) => { cdp.on('Page.screencastFrame', async (f: any) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); res(f.data); }); await cdp.send('Page.startScreencast', { format: 'png', maxWidth: R, maxHeight: R }); });
    await ctx.close();
    const tmp = path.join(process.env.TMPDIR ?? '/tmp', 'kit-' + out);
    fs.writeFileSync(tmp, Buffer.from(data, 'base64'));
    execFileSync('magick', [tmp, '-filter', 'Lanczos', '-resize', `${px}x${px}`, '-strip', path.join(OUT, out)]);
  };
  for (const px of [16, 32]) await png(mark('night', 100, { detail: 'small' }), px, `favicon-${px}.png`);
  execFileSync('magick', [path.join(OUT, 'favicon-16.png'), path.join(OUT, 'favicon-32.png'), path.join(OUT, 'favicon.ico')]);
  for (const mode of ['day', 'night'] as Mode[]) for (const px of [180, 512]) await png(mark(mode, px, { tile: true, bleed: true }), px, `icon-${mode}-${px}.png`);
  await b.close();
} else console.log('(no $PROGRAM_BROWSER or NM: skipped PNGs)');

// the hero's still, as a file, for places that take an image (social cards, docs)
for (const mode of ['day', 'night'] as Mode[]) write(`hero-${mode}.svg`, hero(mode, { width: 1440, height: 560 }));
console.log('built', fs.readdirSync(OUT).length, 'assets for', JSON.stringify(NAME));
