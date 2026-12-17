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
import { hero, type Mode } from './colony.ts';
import { wordmark } from './wordmark.ts';
// githost's mark is drawn in the mark project (lr-room); the kit builds its files from there.
import { set, vb, mirror as gMark } from '../../../mark/lr-room/src/trim.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, 'assets');
const NAME = process.argv[2] ?? 'Name';
const NM = process.env.NM ?? '';
fs.mkdirSync(OUT, { recursive: true });
const write = (f: string, s: string) => { fs.writeFileSync(path.join(OUT, f), s); return f; };
const strip = (svg: string) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const WORD = { day: '#1d1a17', night: '#ebe8e3' }; // the name is plain ink, githost's header ink (design-director's call), so the kit's lockup is the shipped one

// ——— the mark: the curl-G, curl H3 (lr-room/curl/) mirrored and trimmed to its ink, otherwise unchanged ———
// The colony's mark() stays a generator in colony.ts, but it's no longer githost's mark and leaves the lockups.
const G = set('mirror');
for (const mode of ['day', 'night'] as Mode[]) {
  write(`mark-${mode}.svg`, G.files[`mark-${mode}.svg`]); // one drawing at every size: H3 mirrored, trimmed to its ink
  write(`app-icon-${mode}.svg`, G.files[`app-icon-${mode}.svg`]);
}
write('mark-mono.svg', G.files['mark-mono.svg']);
write('favicon.svg', G.files['favicon-16.svg'].replace('width="16" height="16"', 'width="32" height="32"'));

// ——— lockups and wordmarks: the mark at the word's ascender height, set optically on its baseline ———
// The curl-G is round at the bottom (its bowl) and at the top (its float), so it overshoots both lines as round
// letters do: its bowl dips below the baseline and its float rises past the ascender, by exactly the font's own
// overshoot, the o's (1.2 at size 100). Tangent, it looks as if it floats; any more, it dips (the owner's call: the font's own overshoot).
async function lockup(mode: Mode, size = 100) {
  const w = await wordmark(NAME, size, WORD[mode]);
  const o = w.over;
  // The trimmed box carries 0.6 units of padding round the ink (trim.ts), so size and place the ink itself.
  const b = G.big, PAD = 0.6, ink = w.ink + 2 * o, h = ink * b.h / (b.h - 2 * PAD), pad = PAD * h / b.h, mw = h * b.w / b.h;
  // 14 units of air from the mark's ink to the g's at a 72.7 ascender, as githost's header sets it.
  const gap = w.ink * 14 / 72.7 - (mw - ink * b.w / b.h) / 2;
  const W = Math.ceil(mw + gap + w.width), H = Math.ceil(w.height);
  return { W, H, inner: `<svg x="0" y="${(w.baseline + o - ink - pad).toFixed(2)}" width="${mw.toFixed(2)}" height="${h.toFixed(2)}" viewBox="${vb(b)}">${gMark(mode)}</svg><path transform="translate(${(mw + gap).toFixed(2)},0)" d="${w.d}" fill="${WORD[mode]}"/>` };
}
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
for (const mode of ['day', 'night'] as Mode[]) {
  const l = await lockup(mode);
  write(`lockup-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l.W} ${l.H}" width="${l.W}" height="${l.H}" role="img" aria-label="${esc(NAME)}">${l.inner}</svg>`);
  write(`wordmark-${mode}.svg`, (await wordmark(NAME, 100, WORD[mode])).svg);
}

// ——— README headers: the mark and the name alone, centered with generous space, on the README's own ground
// (transparent, so it sits on GitHub's light or dark page). No colony: the owner decided the colony as hero and
// chrome didn't fit the tool. Use with <picture> and prefers-color-scheme. ———
for (const mode of ['day', 'night'] as Mode[]) {
  const W = 1280, H = 320, l = await lockup(mode, 84);
  write(`readme-header-${mode}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(NAME)}"><g transform="translate(${((W - l.W) / 2).toFixed(1)},${((H - l.H) / 2).toFixed(1)})">${l.inner}</g></svg>`);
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
  // the .ico fallback: the same drawing on the night ground, which reads on any tab
  const sq = (() => { const b = G.big, e = Math.max(b.w, b.h) * 1.08; return { x: b.x + b.w / 2 - e / 2, y: b.y + b.h / 2 - e / 2, w: e, h: e }; })();
  const tabIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(sq)}"><rect x="${sq.x}" y="${sq.y}" width="${sq.w}" height="${sq.h}" rx="${sq.w * 0.2}" fill="#1a1e24"/>${gMark('night')}</svg>`;
  for (const px of [16, 32]) await png(tabIcon, px, `favicon-${px}.png`);
  execFileSync('magick', [path.join(OUT, 'favicon-16.png'), path.join(OUT, 'favicon-32.png'), path.join(OUT, 'favicon.ico')]);
  for (const mode of ['day', 'night'] as Mode[]) for (const px of [180, 192, 512]) await png(G.files[`app-icon-${mode}.svg`], px, `icon-${mode}-${px}.png`);
  // Maskable (a web app manifest's "purpose": "maskable"): the launcher may crop to any shape inside the
  // inner 80% circle, so the mark's whole ink, float included, sits inside that circle, on the app icon's ground.
  const ground = (G.files['app-icon-day.svg'].match(/<rect[^>]*fill="([^"]+)"/) ?? [])[1] ?? '#fbfaf7';
  const mk = (() => { const b = G.big, e = Math.hypot(b.w, b.h) / 0.8 * 1.04; return { x: b.x + b.w / 2 - e / 2, y: b.y + b.h / 2 - e / 2, w: e, h: e }; })();
  const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(mk)}"><rect x="${mk.x}" y="${mk.y}" width="${mk.w}" height="${mk.h}" fill="${ground}"/>${gMark('day')}</svg>`;
  write('icon-maskable.svg', maskable);
  await png(maskable, 512, 'icon-maskable-512.png');
  // The notification badge (Android's status bar): the mark's silhouette in white on transparent, filling the square.
  // Android reads only its alpha, so a single color is all it can show.
  const bd = (() => { const b = G.big, e = Math.max(b.w, b.h) * 1.04; return { x: b.x + b.w / 2 - e / 2, y: b.y + b.h / 2 - e / 2, w: e, h: e }; })();
  const badge = strip(G.files['mark-mono.svg']).replaceAll('currentColor', '#ffffff');
  await png(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(bd)}">${badge}</svg>`, 96, 'badge-96.png');
  await b.close();
} else console.log('(no $PROGRAM_BROWSER or NM: skipped PNGs)');

// the hero's still, as a file, for places that take an image (social cards, docs)
for (const mode of ['day', 'night'] as Mode[]) write(`hero-${mode}.svg`, hero(mode, { width: 1440, height: 560 }));
console.log('built', fs.readdirSync(OUT).length, 'assets for', JSON.stringify(NAME));
