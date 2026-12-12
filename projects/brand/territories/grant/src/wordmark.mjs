// Builds the drawn "githost" wordmark from Red Hat Display outlines (SIL OFL), modified:
// tighter, hand-set spacing; the i's round tittle replaced by a square (the mark's corner);
// the t's slanted top cut flat. Run: node wordmark.mjs <fonts-dir-with-woff> <out-dir>
// Requires opentype.js (npm i opentype.js in $TMPDIR/tools; run with NODE_PATH there).
import opentype from 'opentype.js';
import fs from 'node:fs';
const [fontDir, outDir] = process.argv.slice(2);

function contours(path) {
  const out = []; let cur = [];
  for (const c of path.commands) { if (c.type === 'M' && cur.length) { out.push(cur); cur = []; } cur.push(c); }
  if (cur.length) out.push(cur);
  return out;
}
const bbox = (cs) => { let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for (const c of cs) for (const [x,y] of [[c.x,c.y],[c.x1,c.y1],[c.x2,c.y2]]) if (x!=null){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);} return {x0,y0,x1,y1}; };
const d = (cs) => cs.map(c => c.type==='Z'?'Z':c.type==='M'||c.type==='L'?`${c.type}${c.x.toFixed(2)} ${c.y.toFixed(2)}`:c.type==='Q'?`Q${c.x1.toFixed(2)} ${c.y1.toFixed(2)} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`:`C${c.x1.toFixed(2)} ${c.y1.toFixed(2)} ${c.x2.toFixed(2)} ${c.y2.toFixed(2)} ${c.x.toFixed(2)} ${c.y.toFixed(2)}`).join('');

function build(weight, track, name, word = 'githost') {
  const font = (()=>{const b=fs.readFileSync(`${fontDir}/red-hat-display-latin-${weight}-normal.woff`);return opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));})();
  const size = 100, base = 80; // x-height region roughly 0..80
  // hand-set advances (units of size 100): tracking plus per-pair corrections
  const pairs = { gi: -1.0, it: -1.6, th: 1.2, ho: 0, os: -0.3, st: -0.6, te: -0.8, et: -0.6 };
  let x = 0; const parts = []; let tittle = null;
  for (let k = 0; k < word.length; k++) {
    const ch = word[k], g = font.charToGlyph(ch);
    const p = g.getPath(x, base, size); let cs = contours(p);
    if (ch === 'i') { // replace the round dot (the topmost contour) with a square of the stem's width
      cs.sort((a, b) => bbox(a).y0 - bbox(b).y0);
      const dot = bbox(cs[0]), stem = bbox(cs[1]);
      const s = stem.x1 - stem.x0, cx = (stem.x0 + stem.x1) / 2, bottom = dot.y1;
      tittle = { x: cx - s / 2, y: bottom - s, s };
      cs = cs.slice(1);
    }
    if (ch === 't') { // the t keeps only its right arm: a stem with one branch, the tree's node
      const pts = cs.flat().filter(q => q.x != null);
      const b = bbox(cs.flat());
      const low = pts.filter(q => q.y > b.y0 + (b.y1 - b.y0) * 0.55);
      const stemX0 = Math.min(...low.map(q => q.x));
      cs = cs.map(c => c.map(q => { const r = { ...q };
        if (r.x != null && r.x < stemX0) r.x = stemX0;
        if (r.x1 != null && r.x1 < stemX0) r.x1 = stemX0;
        if (r.x2 != null && r.x2 < stemX0) r.x2 = stemX0; return r; }));
    }
    parts.push(d(cs.flat()));
    const next = word[k + 1];
    x += g.advanceWidth / font.unitsPerEm * size + track + (next ? (pairs[ch + next] ?? 0) : 0);
  }
  const all = parts.join('');
  const w = x - track;
  const sq = !tittle ? '' : `M${tittle.x.toFixed(2)} ${tittle.y.toFixed(2)}h${tittle.s.toFixed(2)}v${tittle.s.toFixed(2)}h-${tittle.s.toFixed(2)}Z`;
  const ty = tittle ? tittle.y : 11.5; const vb = `0 ${(ty-0.5).toFixed(1)} ${w.toFixed(1)} ${(base+23.5-ty).toFixed(1)}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><title>${word}</title><path fill="currentColor" d="${all}${sq}"/></svg>\n`;
  fs.writeFileSync(`${outDir}/${name}.svg`, svg);
  return { all, sq, vb, w };
}
const r = { m500: build(500, -2.2, 'wordmark-500'), m600: build(600, -2.4, 'wordmark-600'), stet: build(500, -2.2, 'alt-name-stet', 'stet') };
fs.writeFileSync(`${outDir}/../src/wordmark.js`, 'window.WM=' + JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { vb: v.vb, d: v.all + v.sq }]))) + ';\n');
console.log(JSON.stringify(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { vb: v.vb, w: v.w }]))));
