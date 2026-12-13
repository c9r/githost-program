// Working study for 03: the oo of "room" as stones that are letters first. Read at 14px or drop it.
import { drawWord } from './word.ts';
import { fontCSS, write } from './lib.ts';
const W = (o: Parameters<typeof drawWord>[1], fill: string) => { const w = drawWord('Longroom', o); return { svg: (h: number) => `<svg viewBox="-2 ${-w.cap - 4} ${w.w + 4} ${w.cap + 30}" height="${h}">${`<path d="${w.d}" fill="${fill}"/>`}${w.extra}</svg>` }; };
const sets = [
  ['Host Grotesk, as set', W({}, '#1d1a17')],
  ['stones: ink + clay', W({ oo: 'stones', ooCols: ['#1d1a17', '#c2492f'] }, '#1d1a17')],
  ['stones: ink + oak', W({ oo: 'stones', ooCols: ['#1d1a17', '#a8723a'] }, '#1d1a17')],
  ['stones: all ink', W({ oo: 'stones', ooCols: ['#1d1a17', '#1d1a17'] }, '#1d1a17')],
] as const;
const html = `<!doctype html><meta charset=utf-8><style>${fontCSS}body{font-family:'Red Hat Text';background:#f4f1ea;padding:30px}div{display:flex;gap:30px;align-items:center;margin:14px 0}b{width:200px;font-size:14px}</style>
${sets.map(([k, w]) => `<div><b>${k}</b>${w.svg(150)}${w.svg(28)}${w.svg(18)}${w.svg(14)}</div>`).join('')}
<div><b>14px in a header</b>${sets.map(([, w]) => w.svg(14)).join('<span style="width:40px"></span>')}</div>`;
console.log(write('study03.html', html));
