// Wordmark studies beside the moth. node explore-type.ts <out.html>
import fs from 'node:fs';
import { moth } from './moth.ts';

const out = process.argv[2];
const M = (c: string, ring: string, id: string) => moth({ id, wing: c, body: c, ring });
const faces = [
  ['Bricolage Grotesque Variable', 600, '-0.03em', "font-variation-settings:'wdth' 90,'opsz' 96"],
  ['Bricolage Grotesque Variable', 400, '-0.02em', "font-variation-settings:'wdth' 75,'opsz' 96"],
  ['Instrument Serif', 400, '-0.01em', ''],
  ['Geist Variable', 500, '-0.045em', ''],
  ['Hanken Grotesk Variable', 500, '-0.03em', ''],
  ['Newsreader Variable', 400, '-0.02em', "font-variation-settings:'opsz' 72"],
  ['Inter Tight Variable', 500, '-0.04em', ''],
  ['Geist Variable', 300, '-0.03em', ''],
] as const;
const rows = faces.map(([fam, w, tr, fv], i) => `
<div class="row"><span class="mk">${M('#3B2BFF', '#CDF564', 'a' + i)}</span>
<span style="font-family:'${fam}';font-weight:${w};letter-spacing:${tr};${fv}">Longroom</span>
<span style="font-family:'${fam}';font-weight:${w};letter-spacing:${tr};${fv}">longroom</span>
<small>${fam} ${w}</small></div>`).join('');

fs.writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:'Bricolage Grotesque Variable';src:url(fonts/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2)}
@font-face{font-family:'Instrument Serif';src:url(fonts/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2)}
@font-face{font-family:'Geist Variable';src:url(fonts/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2)}
@font-face{font-family:'Hanken Grotesk Variable';src:url(fonts/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2)}
@font-face{font-family:'Newsreader Variable';src:url(fonts/@fontsource-variable/newsreader/files/newsreader-latin-standard-normal.woff2)}
@font-face{font-family:'Inter Tight Variable';src:url(fonts/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2)}
body{margin:0;padding:30px;background:#F5F4EF;color:#121426}
.row{display:flex;align-items:center;gap:36px;font-size:64px;padding:10px 0;border-bottom:1px solid #ddd}
.mk svg{width:62px;height:74px;display:block}small{font:12px system-ui;color:#888}
</style>${rows}`);
