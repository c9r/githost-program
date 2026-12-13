// Round 3 study: wordmarks beside the creature.
import path from 'node:path';
import { page, render, NM } from './lib.ts';
const out = process.argv[2];
const ff = (n: string, p: string, file: string, style = 'normal', w = '400') => `@font-face{font-family:'${n}';src:url('file://${path.join(NM, p, 'files', file)}');font-style:${style};font-weight:${w}}`;
const css = [ff('ISerif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2'), ff('ISerif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'italic'),
  ff('FrauncesV', '@fontsource-variable/fraunces', 'fraunces-latin-full-normal.woff2', 'normal', '100 900'), ff('FrauncesV', '@fontsource-variable/fraunces', 'fraunces-latin-full-italic.woff2', 'italic', '100 900')].join('\n');
const C = '#e8f4ff';
const opts: [string, string][] = [
  ['Instrument Serif', `font-family:ISerif;font-size:104px;letter-spacing:-0.01em`],
  ['Instrument Serif italic', `font-family:ISerif;font-style:italic;font-size:104px;letter-spacing:-0.005em`],
  ['Fraunces 300, soft, wonky', `font-family:FrauncesV;font-weight:300;font-size:92px;font-variation-settings:'SOFT' 100,'WONK' 1,'opsz' 144;letter-spacing:-0.02em`],
  ['Fraunces 300 italic, soft', `font-family:FrauncesV;font-style:italic;font-weight:300;font-size:92px;font-variation-settings:'SOFT' 100,'WONK' 1,'opsz' 144`],
  ['Instrument Sans 300, open', `font-family:'Instrument Sans';font-weight:400;font-size:80px;letter-spacing:.08em`],
];
const cell = ([n, st]: [string, string]) => `<div class="c"><span style="${st};color:${C};text-shadow:0 0 18px rgba(140,210,255,.35)">Longroom</span><small>${n}</small></div>`;
await render(page(opts.map(cell).join(''), css + `body{background:#03050a;padding:20px;display:grid;grid-template-columns:1fr 1fr;gap:16px}.c{height:200px;display:flex;flex-direction:column;justify-content:center;padding-left:30px;border:1px solid #111a24}small{color:#6b7a8a;font-size:12px;margin-top:6px}`), out, 1300, 700, 1);
