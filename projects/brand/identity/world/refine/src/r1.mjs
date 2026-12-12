import fs from 'node:fs';import {pix16,fav16,svg16} from './fav.mjs';
const head=fs.readFileSync(process.env.TMPDIR+'/w/b13.html','utf8').split('</style>')[0]+'</style>';
const cols=[['Pixel-drawn','A 1px gap snapped to the grid. Crisp at 1x on every tab color. <b>Chosen for 16px (.ico).</b>'],['Small drawing, 0.9px gap','The vector at 16px. The cap smears gray at 1x. Fine at 2x: <b>used for 32px and up.</b>'],['Gapless, two-tone','Cap and bowl touch. Cleaner than the gap at 1x, but the step goes soft. Not needed.'],['Gapless, one color','The notched silhouette brand-lead asked for. Small, it reads as a <b>duck</b>: the notch becomes a beak. Rejected.']];
let h=head+`<style>.cols{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;width:960px;margin:0 auto}.cols div{font-size:14px;color:#3B4270}.cols b{color:#141A36}</style>
<div class=bh><h1>Refine 1 · the mark at 16px</h1><p>Four 16px drawings in real Chrome tab strips, light and dark, captured at 1x and 2x and magnified so every pixel shows. Read across the columns.</p></div>
<div style="padding:0 56px"><img src="pix.png" style="width:960px;margin:0 auto;image-rendering:pixelated;display:block"></div>
<div class=cols style="margin-top:12px">${cols.map(([a,b])=>`<div><div style="font:620 18px Brico;color:#141A36">${a}</div>${b}</div>`).join('')}</div>
<div class=cap style="margin:28px 56px 8px">The chosen pair, in place at actual size: 1x (pixel-drawn), then 2x (small drawing)</div>
<div style="padding:0 56px"><img src="t_pix.png" style="width:1100px;display:block"><img src="t_gap2.png" style="width:1100px;display:block;margin-top:10px"></div>
<div style="padding:24px 56px 56px;display:flex;gap:24px;align-items:center"><div class=cap>16px pixel drawing, magnified</div>${svg16(pix16(),128)}${svg16(pix16(),16)}<div class=cap style="margin-left:40px">32px small drawing</div>${svg16(fav16('gap'),128)}${svg16(fav16('gap'),32)}</div>`;
fs.writeFileSync('r1.html',h);
fs.writeFileSync('favicon-16-pixel.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16">${pix16()}</svg>\n`);
fs.writeFileSync('favicon-32.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="32" height="32">${fav16('gap')}</svg>\n`);
