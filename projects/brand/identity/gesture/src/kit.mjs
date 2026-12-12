// Shared board kit: palette, fonts, marks, icon helpers.
import fs from 'node:fs';
import { marks } from './final.mjs';
export const known = JSON.parse(fs.readFileSync(new URL('./known.json', import.meta.url)));
export const P = { paper: '#f4efe5', paper2: '#fbf8f2', sand: '#e7dfd0', ink: '#1c1a17', ink2: '#5d564c', verm: '#e2532d', marigold: '#f1b434', night: '#16151a' };
const FS = process.env.TMPDIR + '/tools/node_modules/@fontsource';
const FV = process.env.TMPDIR + '/tools/node_modules/@fontsource-variable';
export const css = `
@font-face{font-family:RHT;src:url(${FS}/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
@font-face{font-family:RHT;font-weight:600;src:url(${FS}/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}
@font-face{font-family:Brico;font-weight:200 800;src:url(${FV}/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2)}
@font-face{font-family:BricoO;font-weight:200 800;src:url(${FV}/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2)}
*{box-sizing:border-box} body{margin:0;background:${P.paper};color:${P.ink};font-family:RHT;width:1600px}
.board{padding:64px 72px} h1{font-family:Brico;font-weight:640;font-size:44px;letter-spacing:-.02em;margin:0 0 8px}
.lede{font-size:19px;color:${P.ink2};max-width:980px;margin:0 0 36px;line-height:1.45}
.cap{font-size:12.5px;letter-spacing:.08em;text-transform:uppercase;color:#8d8578;font-weight:600;margin:0 0 12px}
.note{font-size:15px;line-height:1.5;color:${P.ink2}}
svg{overflow:visible}`;
export const M = (name, fill = P.ink, size = 100, style = '') => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="${fill}" style="${style}">${marks[name]({ id: name + Math.random().toString(36).slice(2, 7) })}</svg>`;
// mark inside a rounded-square app icon
export const appIcon = (name, bg, fg, size = 96, scale = .7) => `<div style="width:${size}px;height:${size}px;border-radius:${size * .225}px;background:${bg};display:grid;place-items:center;box-shadow:0 1px 2px rgba(0,0,0,.12),0 4px 14px rgba(0,0,0,.06)">${M(name, fg, size * scale)}</div>`;
export const knownIcon = (k, size = 96, opt = {}) => { const i = known[k]; const bg = opt.bg ?? '#' + i.hex; const fg = opt.fg ?? '#fff';
  return `<div style="width:${size}px;height:${size}px;border-radius:${size * .225}px;background:${bg};display:grid;place-items:center;box-shadow:0 1px 2px rgba(0,0,0,.12),0 4px 14px rgba(0,0,0,.06)"><svg viewBox="0 0 24 24" width="${size * .5}" height="${size * .5}" fill="${fg}"><path d="${i.path}"/></svg></div>`; };
export const page = (title, body, extra = '') => `<!doctype html><meta charset=utf-8><title>${title}</title><style>${css}${extra}</style>${body}`;
