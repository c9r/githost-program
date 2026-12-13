// Board helpers. Fonts come from npm (@fontsource) installed under $TMPDIR/tools;
// the generated HTML lives in $TMPDIR too, so no machine path is committed.
import path from 'node:path';

const NM = path.join(process.env.TMPDIR ?? '.', 'tools', 'node_modules');
const f = (pkg: string, file: string) => 'file://' + path.join(NM, pkg, 'files', file);

const FACES: [string, string, string, string][] = [
  // family, package, file, style
  ['Fraunces', '@fontsource-variable/fraunces', 'fraunces-latin-full-normal.woff2', 'normal'],
  ['Fraunces', '@fontsource-variable/fraunces', 'fraunces-latin-full-italic.woff2', 'italic'],
  ['Newsreader', '@fontsource-variable/newsreader', 'newsreader-latin-standard-normal.woff2', 'normal'],
  ['Newsreader', '@fontsource-variable/newsreader', 'newsreader-latin-standard-italic.woff2', 'italic'],
  ['Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2', 'normal'],
  ['Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'italic'],
  ['Instrument Sans', '@fontsource-variable/instrument-sans', 'instrument-sans-latin-standard-normal.woff2', 'normal'],
  ['Bricolage', '@fontsource-variable/bricolage-grotesque', 'bricolage-grotesque-latin-standard-normal.woff2', 'normal'],
  ['Gloock', '@fontsource/gloock', 'gloock-latin-400-normal.woff2', 'normal'],
  ['Geist', '@fontsource-variable/geist', 'geist-latin-wght-normal.woff2', 'normal'],
  ['Schibsted', '@fontsource-variable/schibsted-grotesk', 'schibsted-grotesk-latin-wght-normal.woff2', 'normal'],
  ['Hanken', '@fontsource-variable/hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2', 'normal'],
  ['Funnel', '@fontsource-variable/funnel-display', 'funnel-display-latin-wght-normal.woff2', 'normal'],
  ['Familjen', '@fontsource-variable/familjen-grotesk', 'familjen-grotesk-latin-wght-normal.woff2', 'normal'],
  ['Young Serif', '@fontsource/young-serif', 'young-serif-latin-400-normal.woff2', 'normal'],
  ['DM Serif', '@fontsource/dm-serif-display', 'dm-serif-display-latin-400-normal.woff2', 'normal'],
  ['DM Serif', '@fontsource/dm-serif-display', 'dm-serif-display-latin-400-italic.woff2', 'italic'],
  ['Inter Tight', '@fontsource-variable/inter-tight', 'inter-tight-latin-wght-normal.woff2', 'normal'],
];

export const fonts = FACES.map(([fam, pkg, file, style]) =>
  `@font-face{font-family:"${fam}";src:url("${f(pkg, file)}") format("woff2");font-style:${style};font-weight:100 900;font-display:block}`).join('\n');

export const page = (css: string, body: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}\n*{box-sizing:border-box;margin:0;padding:0}${css}</style></head><body>${body}</body></html>`;
