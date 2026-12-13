// Shared board kit: palettes, inline SVG helpers, icons, page shell.
import fs from 'node:fs';
export const AS = JSON.parse(fs.readFileSync(new URL('./assets.json', import.meta.url)));
const FONT = `${process.env.TMPDIR}/tools/node_modules/@fontsource/red-hat-text/files/red-hat-text-latin-`;
export const DIR = {
  A: { key: 'A', name: 'Through-line', ground: '#f4f1e8', ink: '#15181a', accent: '#2f6b4f', soft: '#dde7da', onAccent: '#f4f1e8', markH: 0.74 },
  B: { key: 'B', name: 'Buoyant', ground: '#fbf3e8', ink: '#1f1a16', accent: '#dd582d', soft: '#f6dcc6', onAccent: '#fff6ea', markH: 0.62 },
  C: { key: 'C', name: 'Joined', ground: '#f4f2ed', ink: '#121212', accent: '#ffc62e', soft: '#ece6d6', onAccent: '#121212', markH: 0.56 },
};
// inline svg of an asset at a given css height
export const art = (a, color, h, extra = '') => { const v = a.vb; return `<svg viewBox="${v.join(' ')}" style="height:${h}px;width:${(h * v[2] / v[3]).toFixed(1)}px;display:block;${extra}"><path fill="${color}" fill-rule="evenodd" d="${a.d}"/></svg>`; };
// the mark placed into a 100×100 box, centred, with height frac
export const markIn = (k, color, frac, barColor) => {
  const a = AS[k].mark, [x, y, w, h] = a.vb, s = (100 * frac) / h; const tx = 50 - (x + w / 2) * s, ty = 50 - (y + h / 2) * s;
  let bar = '';
  if (k === 'C' && barColor) { const b = AS.C.bar; bar = `<rect x="-1" y="${ty + b.y * s}" width="${tx + 2 * s + 1}" height="${b.h * s}" fill="${barColor}"/>`; }
  return `${bar}<path transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})" fill="${color}" fill-rule="evenodd" d="${a.d}"/>`;
};
export const icon = (k, size, { radius = 22.5, shadow = false } = {}) => {
  const D = DIR[k], bg = k === 'C' ? D.ink : D.accent, fg = k === 'C' ? D.ground : D.onAccent;
  return `<svg viewBox="0 0 100 100" style="width:${size}px;height:${size}px;display:block;${shadow ? 'filter:drop-shadow(0 6px 14px rgba(0,0,0,.18))' : ''}"><defs><clipPath id="c${k}${size}"><rect width="100" height="100" rx="${radius}"/></clipPath></defs><g clip-path="url(#c${k}${size})"><rect width="100" height="100" fill="${bg}"/>${markIn(k, fg, D.markH, k === 'C' ? D.accent : null)}</g></svg>`;
};
// favicon: square-ish, tuned for 16px (no rounded tile on C/A? keep tile — tabs are busy)
export const favicon = (k, size = 16) => icon(k, size, { radius: 18 });
export const page = (title, body, { bg = '#f3efe6', width = 1600 } = {}) => `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:RHT;font-weight:400;src:url(${FONT}400-normal.woff2)}@font-face{font-family:RHT;font-weight:500;src:url(${FONT}500-normal.woff2)}@font-face{font-family:RHT;font-weight:700;src:url(${FONT}700-normal.woff2)}
*{box-sizing:border-box}body{margin:0;background:${bg};font-family:RHT,system-ui,sans-serif;color:#1c1a17;width:${width}px;padding:56px 64px 64px}
.hd{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:28px}.hd h1{font-weight:500;font-size:30px;margin:0;letter-spacing:-.01em}.hd span{font-size:14px;color:#77706a}
.lede{font-size:18px;line-height:1.5;color:#3d3833;max-width:880px;margin:-12px 0 32px}
.panel{border-radius:10px;position:relative;overflow:hidden}.cap{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#8a837b;margin:10px 2px 0}
.row{display:grid;gap:20px;margin-bottom:20px}.c{display:flex;align-items:center;justify-content:center}
</style><div class=hd><h1>${title}</h1><span>githost identity · letter · round 2</span></div>${body}`;
export const write = (f, html) => fs.writeFileSync(f, html);
