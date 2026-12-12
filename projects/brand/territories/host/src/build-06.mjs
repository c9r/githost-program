// Board 06: revisions after brand-lead's notes (headstone at 16-32 px; Georgian bars). node src/build-06.mjs
import fs from 'node:fs';
import path from 'node:path';
import { markFanlight, wordmark, INK, CLAY, INK_D, CLAY_D } from './draw.mjs';
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');

// Three ways out of the headstone, same door, same 32 grid, edges on even units.
export const ways = {
  'Before · slab': markFanlight,
  '1 · Threshold line': (i, c) => `<path d="M10 28V12a6 6 0 0 1 12 0v16" fill="none" stroke="${i}" stroke-width="4"/><path d="M12 12a4 4 0 0 1 8 0z" fill="${c}"/><rect x="6" y="28" width="20" height="2" fill="${i}"/>`,
  '2 · Open base': (i, c) => `<path d="M10 30V12a6 6 0 0 1 12 0v18" fill="none" stroke="${i}" stroke-width="4"/><path d="M12 12a4 4 0 0 1 8 0z" fill="${c}"/>`,
  '3 · Lintel': (i, c) => `<path d="M10 30V14M22 30V14M10 12a6 6 0 0 1 12 0" fill="none" stroke="${i}" stroke-width="4"/><path d="M12 12a4 4 0 0 1 8 0z" fill="${c}"/><rect x="6" y="12" width="20" height="2" fill="${i}"/>`,
};
// The drawing, barless: the same door as the mark, as a line, the fanlight solid.
const drawing = (i, c, w = 0.55) => `<path d="M10 28.5V12a6 6 0 0 1 12 0v16.5M8.2 28.5V12a7.8 7.8 0 0 1 15.6 0v16.5" fill="none" stroke="${i}" stroke-width="${w}"/><path d="M10.45 12a5.55 5.55 0 0 1 11.1 0z" fill="${c}"/><path d="M6.5 28.75h19" stroke="${i}" stroke-width="${w}"/>`;
const georgian = (i, c, w = 0.55) => `<path d="M10 26.5V12a6 6 0 0 1 12 0v14.5M8.2 26.5V12a7.8 7.8 0 0 1 15.6 0v14.5" fill="none" stroke="${i}" stroke-width="${w}"/><path d="M10.45 12a5.55 5.55 0 0 1 11.1 0z" fill="${c}"/><path d="M10.45 12h11.1M16 6.45V12M12.1 8.1L16 12l3.9-3.9" fill="none" stroke="${i}" stroke-width="${w * 0.6}"/><path d="M4.5 26.95h23M3.5 29.3h25" fill="none" stroke="${i}" stroke-width="${w}"/>`;

const M = (fn, px, i = 'currentColor', c = 'var(--clay)') => `<svg viewBox="0 0 32 32" width="${px}" height="${px}" aria-hidden="true">${fn(i, c)}</svg>`;
const lock = (fn, h, text) => { const m = wordmark({ text, kern: { '*': -0.012, 'st': -0.018, 'te': -0.01, 'et': -0.012 }, ink: 'currentColor', clay: 'var(--clay)' });
  const asc = 76, s = asc / 26, mw = 20 * s, g = 26, [x, y, w, hh] = m.vb, vb = [x - mw - g, Math.min(y, -asc), w + mw + g, Math.max(hh, asc + y + hh)];
  return `<svg viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" height="${h}" width="${(h * vb[2] / vb[3]).toFixed(1)}" role="img" aria-label="${text}"><g transform="translate(${(x - mw - g).toFixed(2)} ${-asc}) scale(${s.toFixed(4)}) translate(-6 -4)">${fn('currentColor', 'var(--clay)')}</g>${m.inner}</svg>`; };

const col = ([name, fn]) => `<div class="w"><div class="n">${name}</div>
  <div class="lt">${M(fn, 96)}<span>${M(fn, 32)}${M(fn, 16)}</span></div>
  <div class="dk">${M(fn, 96)}<span>${M(fn, 32)}${M(fn, 16)}</span></div>
  <div class="tab">${M(fn, 16)}<span>githost</span></div></div>`;
const pick = '1 · Threshold line';
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>06 Revisions</title><link rel="stylesheet" href="src/fonts.css"><style>
:root{--ink:${INK};--clay:${CLAY};--muted:#6b645c;--line:#e6e1da}*{box-sizing:border-box;margin:0}
body{background:#fbfaf7;color:var(--ink);font:15px/1.5 RHT;width:1600px;padding:56px 72px 64px}
.kicker{font:500 12px RHT;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}.kicker b{color:var(--clay);font-weight:500}
h1{font:600 30px/1.15 RHD;letter-spacing:-.012em}.lede{color:var(--muted);font-size:16px;max-width:980px;margin:10px 0 28px}
.ways{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--line)}
.w{border-right:1px solid var(--line);padding:16px}.w:last-child{border-right:0}.n{font-weight:500;margin-bottom:10px}
.w.pick{outline:2px solid var(--clay);outline-offset:-2px}
.lt,.dk{display:flex;align-items:center;gap:22px;padding:14px 18px;margin-bottom:8px}.lt span,.dk span{display:flex;gap:14px;align-items:center}
.lt{background:#f2efea}.dk{background:#171513;color:${INK_D};--clay:${CLAY_D}}
.tab{display:flex;gap:7px;align-items:center;background:#fff;border:1px solid var(--line);padding:6px 10px;font:12px system-ui;width:170px}
.cap{font-size:13px;color:var(--muted);margin-top:8px}.cap b{color:var(--ink);font-weight:500}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:28px}
.box{border:1px solid var(--line);padding:22px 26px}.box h2{font:600 18px RHD;margin-bottom:12px}
.pair{display:flex;gap:36px;align-items:flex-end}.pair>div{text-align:center}
.stet{display:grid;grid-template-columns:1fr 1fr}.stet>div{padding:28px 24px;display:flex;flex-direction:column;gap:18px;justify-content:center}
.sd{background:#171513;color:${INK_D};--clay:${CLAY_D}}
</style></head><body>
<div class="kicker"><b>The host</b> · board 06 · revisions</div>
<h1>Out of the headstone, and out of the period.</h1>
<p class="lede">brand-lead's notes: at 16–32 px the arch on a slab can read as a headstone, and the barred fanlight reads as a Georgian front door. The cause of the first is the slab: full width, solid, as heavy as the jambs. Three ways out, each at 96, 32 and 16 px and in a tab. Outlined: the one I'd carry.</p>
<div class="ways">${Object.entries(ways).map(e => col(e).replace('<div class="w">', e[0] === pick ? '<div class="w pick">' : '<div class="w">')).join('')}</div>
<p class="cap"><b>1 · Threshold line</b> keeps the door standing on something (so it never reads as an n) but drops the slab to a 2-unit sill no wider than the opening plus jambs: at 16 px a single pixel row, which reads as a floor, not a plinth. <b>2 · Open base</b> is the most elegant large and the most letter-like small: beside a word it is an n again. <b>3 · Lintel</b> is unmistakably built, but the bar across the springing turns the door into a π, or a shrine gate: built, but someone else's building.</p>
<div class="row2">
  <div class="box"><h2>The drawing, barless</h2><div class="pair">
    <div>${M(georgian, 230, INK, CLAY)}<div class="cap">Before: glazing bars, double step. A period front door.</div></div>
    <div>${M(drawing, 230, INK, CLAY)}<div class="cap">After: the same door as the mark, drawn as a line; the light solid; one sill.</div></div></div></div>
  <div class="box" style="padding:0"><div class="stet">
    <div><div class="cap" style="margin:0"><b>Beside "stet"</b>, the naming round's first choice</div><div style="color:var(--ink)">${lock(ways[pick], 60, 'stet')}</div></div>
    <div class="sd">${lock(ways[pick], 60, 'stet')}</div></div>
    <p class="cap" style="padding:0 24px 20px">Red Hat Display 600, display spacing, all ink: stet has no i, so the light lives in the mark alone, as the README planned. It holds, but the pairing is borrowed: stet is the editor's mark, and its own symbol is the proofreader's row of dots, not a door. If stet is chosen, the record territory owns the meaning, and the host's best gifts to it are the role palette and the rule that the accent is only ever the light. stead, the second choice, is a house: there the door is native.</p></div>
</div>
</body></html>`;
fs.writeFileSync(path.join(root, '06-revisions.html'), html);
for (const [k, fn] of Object.entries(ways)) if (k !== 'Before · slab') fs.writeFileSync(path.join(root, 'svg', `mark-rev-${k.split(' · ')[1].toLowerCase().replace(/ /g, '-')}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><title>mark</title>${fn(INK, CLAY)}</svg>\n`);
fs.writeFileSync(path.join(root, 'svg', 'mark-drawing-barless.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><title>mark</title>${drawing(INK, CLAY)}</svg>\n`);
console.log('06 built');
