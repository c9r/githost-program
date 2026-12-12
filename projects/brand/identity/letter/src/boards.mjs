import { AS, DIR, art, icon, markIn, page, write } from './kit.mjs';

const LEDE = {
  A: `<b>One stroke holds both halves.</b> The g of <i>git</i> and the h of <i>host</i> share a single stem, which rises as the h's ascender and falls as the g's descender: a bowl hangs on one side, an arch springs from the other, and the tail turns back under the bowl. It's one glyph, not two letters welded together. The wordmark is light and tall, with long extenders and the stem's slanted cut on every ascender, so there's plenty of air above and below the line.`,
  B: `<b>Every counter floats up and to the right.</b> In a heavy, round letter, the holes sit high and lean forward, so each bowl seems to look up. The g, the o, the a and the e all do it. The weight makes it confident and the lift makes it glad: room, said in a letter's shape. The monogram is the g alone, and because the idea lives in the counter rather than in the letter, any bowl carries it. In "longroom", the two o's look up together.`,
  C: `<b>Letters that hold on to each other.</b> The wordmark is heavy and soft-square, and wherever a crossbar or terminal meets a neighbor on the x-height, the two join: i to t, t to h, s to t. One line runs through the word and holds it together, as the record holds people and agents together. The icon carries the joining line in from the tile's edge to the g. In "longroom", the r reaches over to its o.`,
};

function construction(k) {
  const D = DIR[k], g = '#b9b0a4';
  if (k === 'A') {
    const a = AS.A.mark, [x, y, w, h] = a.vb;
    const lines = [[0, 'ascender'], [67, 'x-height'], [153, 'baseline'], [213, 'descender']].map(([yy, t]) => `<line x1="${x - 40}" x2="${x + w + 40}" y1="${yy}" y2="${yy}" stroke="${g}" stroke-width="0.8"/><text x="${x + w + 44}" y="${yy + 3}" font-size="8" fill="#8a837b">${t}</text>`).join('');
    return `<svg viewBox="${x - 50} ${y - 20} ${w + 150} ${h + 40}" style="height:420px">${lines}<rect x="100" y="-10" width="28" height="240" fill="${D.accent}" opacity=".12"/><path fill="${D.ink}" fill-rule="evenodd" d="${a.d}"/><line x1="114" x2="114" y1="-14" y2="226" stroke="${D.accent}" stroke-width="1" stroke-dasharray="3 3"/><text x="${x - 46}" y="226" font-size="8" fill="#8a837b">one stem, ascender to descender</text></svg>`;
  }
  if (k === 'B') {
    const a = AS.B.mark, [x, y, w, h] = a.vb;
    return `<svg viewBox="${x - 30} ${y - 20} ${w + 160} ${h + 40}" style="height:420px"><line x1="${x - 30}" x2="${x + w + 20}" y1="0" y2="0" stroke="${g}" stroke-width=".6"/><line x1="${x - 30}" x2="${x + w + 20}" y1="-100" y2="-100" stroke="${g}" stroke-width=".6"/><path fill="${D.ink}" fill-rule="evenodd" d="${a.d}"/><ellipse cx="49" cy="-50" rx="21" ry="27" fill="none" stroke="${D.accent}" stroke-width="1" stroke-dasharray="3 2"/><circle cx="49" cy="-50" r="1.6" fill="${D.accent}"/><circle cx="54.4" cy="-60" r="1.6" fill="#fff"/><line x1="49" y1="-50" x2="54.4" y2="-60" stroke="${D.accent}" stroke-width="1"/><text x="${x + w + 12}" y="-56" font-size="7" fill="#8a837b">centred counter (dashed)</text><text x="${x + w + 12}" y="-46" font-size="7" fill="#8a837b">drawn counter: up 10, right 5</text><text x="${x + w + 12}" y="-2" font-size="7" fill="#8a837b">baseline</text><text x="${x + w + 12}" y="-98" font-size="7" fill="#8a837b">x-height</text></svg>`;
  }
  const a = AS.C.word, [x, y, w, h] = a.vb;
  return `<svg viewBox="${x - 30} ${y - 30} ${w + 60} ${h + 60}" style="width:100%"><rect x="${x - 30}" y="-100" width="${w + 60}" height="26" fill="${D.accent}" opacity=".55"/><path fill="${D.ink}" fill-rule="evenodd" d="${a.d}"/><text x="${x - 26}" y="${y + h + 22}" font-size="11" fill="#8a837b">the joining line runs on the x-height, at the crossbar's weight: i–t, t–h, s–t</text></svg>`;
}

for (const [k, num] of [['A', '02'], ['B', '03'], ['C', '04']]) {
  const D = DIR[k], A = AS[k];
  const sizes = [128, 64, 40, 32, 24, 16].map((s) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px">${icon(k, s)}<span style="font-size:11px;color:#8a837b">${s}</span></div>`).join('');
  const bareSizes = [64, 32, 24, 16].map((s) => art(A.mark, D.ink, s)).join('');
  const body = `<p class=lede>${LEDE[k]}</p>
  <div class=row style="grid-template-columns:520px 1fr">
    <div class="panel c" style="background:${D.soft};height:520px">${icon(k, 400, { shadow: true })}</div>
    <div style="display:grid;gap:20px;grid-template-rows:1fr 1fr">
      <div class="panel c" style="background:${D.ground}">${art(A.word, D.ink, k === 'A' ? 150 : 130)}</div>
      <div class="panel c" style="background:${k === 'C' ? D.ink : D.accent};gap:28px">${k === 'B' ? '' : icon(k, 96, { shadow: false })}${art(A.word, k === 'C' ? D.ground : D.onAccent, k === 'A' ? 84 : 76)}</div>
    </div>
  </div>
  <div class=row style="grid-template-columns:1fr 1fr">
    <div class="panel c" style="background:#fff;height:470px;padding:20px">${construction(k)}</div>
    <div style="display:grid;gap:20px;grid-template-rows:auto auto 1fr">
      <div class="panel" style="background:#fff;padding:28px 28px 20px"><div style="display:flex;align-items:flex-end;justify-content:space-between">${sizes}</div><div class=cap>App icon, 128 down to 16 px</div></div>
      <div class="panel" style="background:#fff;padding:24px 28px 18px"><div style="display:flex;align-items:center;gap:30px">${bareSizes}<span style="flex:1"></span>${art(A.word, D.ink, 22)}${art(A.word, D.ink, 14)}</div><div class=cap>Bare mark at 64 / 32 / 24 / 16 · wordmark at 22 and 14 px tall</div></div>
      <div class="panel c" style="background:${D.ground};flex-direction:column;gap:18px;padding:24px">${A.altMark ? `<div style="display:flex;gap:28px;align-items:center">${art(A.altMark, D.ink, 70)}${art(A.alt, D.ink, 70)}</div>` : art(A.alt, D.ink, 70)}<div class=cap style="margin:0">Carried to another name: longroom${k === 'A' ? ' (the wordmark carries; the gh monogram does not)' : k === 'B' ? ' (the floating o is the symbol)' : ' (r joins o)'}</div></div>
    </div>
  </div>`;
  write(`b${num}.html`, page(`${num} · ${k} · ${D.name}`, body));
}
console.log('ok');
