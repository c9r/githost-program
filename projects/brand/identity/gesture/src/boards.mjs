import fs from 'node:fs';
import { P, M, appIcon, knownIcon, page, known } from './kit.mjs';
const B = {};
const sizes = (small, big) => [16, 24, 32, 48].map(s => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px">${M(s < 32 ? small : big, P.ink, s)}<span class=note style="font-size:12px">${s}</span></div>`).join('');
const rev = (small, big) => [16, 24, 32, 48].map(s => M(s < 32 ? small : big, P.paper, s)).join('');
function markBoard(n, title, lede, big, small, ends, guides, notes) {
  return page(title, `<div class=board><h1>${title}</h1><p class=lede>${lede}</p>
  <div style="display:grid;grid-template-columns:720px 1fr;gap:48px">
   <div style="background:${P.paper2};border-radius:10px;height:720px;display:grid;place-items:center;position:relative">
     <svg viewBox="0 0 100 100" width=600 height=600>${guides}<g fill="${P.ink}">${(await_mark(big))}</g></svg>
   </div>
   <div>
     <p class=cap>Small sizes: favicon cut below 32px</p>
     <div style="display:flex;gap:28px;align-items:end;background:${P.paper2};border-radius:10px;padding:26px 28px">${sizes(small, big)}</div>
     <div style="display:flex;gap:28px;align-items:center;background:${P.ink};border-radius:10px;padding:22px 28px;margin-top:10px">${rev(small, big)}</div>
     <p class=cap style="margin-top:30px">Variant: two ends, round and square</p>
     <div style="display:flex;gap:24px;align-items:center"><div style="background:${P.paper2};border-radius:10px;padding:18px">${M(ends, P.ink, 160)}</div><div style="background:${P.verm};border-radius:10px;padding:18px">${M(big, P.paper, 160)}</div></div>
     <div class=note style="margin-top:28px">${notes}</div>
   </div></div></div>`);
}
import { marks } from './final.mjs';
const await_mark = name => marks[name]({ id: 'big' + name });
const G = (s) => `<g fill="none" stroke="${P.verm}" stroke-width=".25" opacity=".9">${s}</g>`;
B['04-the-loop'] = markBoard(4, 'The loop', 'A line climbs in light, goes once around and comes out higher, gathering weight as it goes. One movement: the loop-the-loop of trying something, and coming out above where you went in.',
  'loop', 'loopSmall', 'loopEnds',
  G(`<g transform="translate(50 52) scale(.9) rotate(-12) translate(-50 -50)"><circle cx="48" cy="38" r="22" stroke-dasharray="1 1"/><line x1="0" y1="79" x2="100" y2="79"/><line x1="48" y1="8" x2="48" y2="96" stroke-dasharray=".6 .8"/><line x1="0" y1="38" x2="100" y2="38" stroke-dasharray=".6 .8"/><circle cx="48" cy="38" r=".8" fill="${P.verm}"/></g>`),
  `<p><b>What it is not.</b> Upright, a loop with a tail is a cursive e; we drew that and it was one (sheet 3). Set on a 12° climb, the whole mark runs uphill, and reads more as a path than a letter: in low, around once, out high. Not a ribbon: one end is a hairline, the other a full round terminal. Not a scribble: one true circle, one crossing, weight that only ever grows.</p>
   <p><b>Craft.</b> The stroke ramps from 3 to 12 units over its first quarter, with a light broad-nib stress at 35°, so verticals carry a little more weight than horizontals. The crossing is closed, so the silhouette is one solid shape at every size; an over/under break was drawn and dropped, because at the crossing it read as a crossbar. Below 32px the favicon cut starts the line at 8 instead of 3 and thickens the loop to 15.</p>`);
B['05-the-leap'] = markBoard(5, 'The leap', 'A line launches thin, gathers weight at the top of its arc and lands on something solid. Room to try, and a place to land: the stroke is the attempt, the dot is what stays.',
  'leap', 'leapSmall', 'leapEnds',
  G(`<line x1="0" y1="88.5" x2="100" y2="88.5"/><circle cx="78.5" cy="76" r="12.5" stroke-dasharray="1 1"/><line x1="73.5" y1="66.5" x2="62" y2="40" stroke-dasharray=".6 .8"/><line x1="0" y1="27.5" x2="100" y2="27.5" stroke-dasharray=".6 .8"/>`),
  `<p><b>Why it holds.</b> Two parts that any child could draw from memory, an arc and a dot, but set so they talk: the arc's tip points into the dot without touching it. At 16px it is still an arc and a dot.</p>
   <p><b>Craft.</b> The arc launches as a 2-unit hairline, swells to 13 just past the top, then eases to 6 as it comes down, so the weight is carried over and set down. Its tip is aimed at the dot's center (dotted line) and stops short of it by one stroke width. The dot sits on the arc's own baseline and is optically larger (r 12.5) than the stroke's widest point, so the eye ends there. The two-ends variant launches square and lands round: an agent sets off, the work lands with a person.</p>`);
B._=0;delete B._;
for (const [k, v] of Object.entries(B)) fs.writeFileSync(k + '.html', v);
