// Builds 02-exploration.html from marks.mjs. node src/build-sheet.mjs
import fs from 'node:fs';
import { marks } from './marks.mjs';
const S = (inner, px) => `<svg viewBox="0 0 64 64" width="${px}" height="${px}" aria-hidden="true">${inner}</svg>`;
const cells = marks.map((m, i) => `
<div class="cell${[0, 3].includes(i) ? ' pick' : ''}">
  <div class="big">${S(m.svg, 76)}</div>
  <div class="sizes"><span class="lt">${S(m.svg, 32)}${S(m.svg, 16)}</span><span class="dk">${S(m.svg, 32)}${S(m.svg, 16)}</span></div>
  <div class="cap"><b>${String(i + 1).padStart(2, '0')} ${m.n}</b><br>${m.note}</div>
</div>`).join('');

const words = [
  ['RHD', 600, 'Red Hat Display 600', 'The UI\'s family. Coherent, a little plain.'],
  ['Fraunces', 560, 'Fraunces, soft', 'Warm, round, hospitable. Seen everywhere since 2022.', `font-variation-settings:"SOFT" 100,"WONK" 0,"opsz" 72`],
  ['Young', 400, 'Young Serif', 'An inn sign. Charming; too much costume.'],
  ['Gloock', 400, 'Gloock', 'High contrast, editorial. Cold at 20px.'],
  ['Newsreader', 560, 'Newsreader 560', 'Bookish, composed. Belongs to The record.'],
  ['Instrument', 400, 'Instrument Serif', 'The 2024 startup serif. Generic by now.'],
  ['Bricolage', 600, 'Bricolage Grotesque', 'Lively; slips toward weird.'],
  ['Figtree', 600, 'Figtree 600', 'Friendly, geometric. Default-looking.'],
  ['Literata', 600, 'Literata 600', 'Sturdy reading serif. Worth keeping for prose.'],
  ['RHD', 500, 'Red Hat Display 500, lamp on the i', 'The idea inside the word: the tittle is the light left on.', '', true],
];
const wcells = words.map(([f, w, name, note, extra = '', lamp]) => `
<div class="wcell"><div class="wm" style="font-family:${f};font-weight:${w};${extra}">${lamp ? 'g<span class="ilamp">ı</span>thost' : 'githost'}</div>
<div class="cap"><b>${name}</b><br>${note}</div></div>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="src/fonts.css"><style>
:root{--ink:#2a2622;--clay:#b4481f;--paper:#fbfaf7;--muted:#6e675f}
*{box-sizing:border-box;margin:0}
body{background:var(--paper);color:var(--ink);font:14px/1.4 RHT;padding:56px 64px;width:1600px}
h1{font:600 30px RHD;letter-spacing:-.01em} .kicker{font:500 12px RHT;letter-spacing:.12em;text-transform:uppercase;color:var(--clay);margin-bottom:10px}
.lede{color:var(--muted);font-size:16px;max-width:900px;margin:10px 0 36px}
.grid{display:grid;grid-template-columns:repeat(8,1fr);gap:0;border-top:1px solid #e4dfd8;border-left:1px solid #e4dfd8}
.cell{border-right:1px solid #e4dfd8;border-bottom:1px solid #e4dfd8;padding:16px 14px 14px;display:flex;flex-direction:column;gap:10px}
.big{height:84px;display:flex;align-items:center;justify-content:center;color:var(--ink)}
.sizes{display:flex;gap:8px}.sizes span{display:flex;gap:8px;align-items:center;padding:6px 8px;flex:1;justify-content:center}
.lt{background:#f1eee9;color:var(--ink)} .dk{background:#1b1815;color:#efe8de;--clay:#e0835a}
.cap{font-size:12px;color:var(--muted);line-height:1.35}.cap b{color:var(--ink);font-weight:500}
h2{font:600 20px RHD;margin:48px 0 6px} .sub{color:var(--muted);margin-bottom:18px}
.wgrid{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid #e4dfd8;border-left:1px solid #e4dfd8}
.wcell{border-right:1px solid #e4dfd8;border-bottom:1px solid #e4dfd8;padding:22px 18px 16px}
.wm{font-size:46px;letter-spacing:-.015em;line-height:1.1;margin-bottom:12px;color:var(--ink)}
.ilamp{position:relative}.ilamp::after{content:"";position:absolute;left:50%;top:.08em;width:.15em;height:.15em;margin-left:-.075em;border-radius:50%;background:var(--clay)}
.pick{outline:2px solid var(--clay);outline-offset:-2px}
</style></head><body>
<div class="kicker">The host · board 02</div>
<h1>Exploration: thirty-seven ways in</h1>
<p class="lede">Quick sketches, breadth before care. Each at drawing size, then 32 and 16 px on light and dark. Ink is the house; clay is only ever the light inside it. Outlined: carried forward. 04 became the fanlight (board 03) once the lamp had to stop reading as a head; 01 is the alternate. 03 was dropped: mush at 16 px.</p>
<div class="grid">${cells}</div>
<h2>Wordmark treatments</h2><p class="sub">The word set in ten faces before any drawing, to find the voice. Typed, not drawn: these are for choosing a direction.</p>
<div class="wgrid">${wcells}</div>
</body></html>`;
fs.writeFileSync(new URL('../02-exploration.html', import.meta.url), html);
