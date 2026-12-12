// 05 · recognition: each mark among stand-ins for well-known icons, in a home screen, a tab strip, and blurred.
import { DIR, icon, favicon, page, write } from './kit.mjs';
const sf = `font-family:Helvetica,Arial,sans-serif;font-weight:700`;
const tile = (size, bg, inner, r = 22.5) => `<svg viewBox="0 0 100 100" style="width:${size}px;height:${size}px;display:block"><rect width="100" height="100" rx="${r}" fill="${bg}"/>${inner}</svg>`;
const L = (t, col, fs = 64, y = 72, x = 50, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" fill="${col}" style="${sf}" ${extra}>${t}</text>`;
const STAND = [
  ['N-red', (s) => tile(s, '#141414', L('N', '#e50914', 72, 76))],
  ['f-blue', (s) => tile(s, '#1877f2', L('f', '#fff', 82, 92, 56))],
  ['P-circle', (s) => tile(s, '#fff', `<circle cx="50" cy="50" r="38" fill="#e60023"/>${L('P', '#fff', 52, 69)}`)],
  ['S-violet', (s) => tile(s, '#635bff', L('S', '#fff', 66, 74))],
  ['N-mono', (s) => tile(s, '#fff', `<rect x="22" y="20" width="56" height="60" rx="6" fill="none" stroke="#111" stroke-width="6"/>${L('N', '#111', 42, 66)}`)],
  ['arcs', (s) => tile(s, '#111', `<circle cx="50" cy="50" r="34" fill="#1ed760"/><path d="M30 42 Q52 34 72 46 M33 53 Q51 47 67 56 M36 63 Q50 59 63 66" stroke="#111" stroke-width="5.5" fill="none" stroke-linecap="round"/>`)],
  ['envelope', (s) => tile(s, '#fff', `<path d="M20 30 H80 V72 H20Z" fill="#ea4335"/><path d="M20 30 L50 54 L80 30" stroke="#fff" stroke-width="7" fill="none"/>`)],
];
const LABELS = ['Stream', 'Social', 'Pins', 'Pay', 'Notes', 'Music', 'Mail'];
const homeRow = (k, size, blur = 0) => {
  const items = STAND.map(([, f], i) => [f(size), LABELS[i]]);
  items.splice(3, 0, [icon(k, size), 'githost']);
  return `<div style="display:flex;gap:${size * 0.42}px;${blur ? `filter:blur(${blur}px)` : ''}">${items.map(([s, l]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px">${s}${blur ? '' : `<span style="font-size:11px;color:#fff;opacity:.9">${l}</span>`}</div>`).join('')}</div>`;
};
const tabs = (k) => {
  const T = [[STAND[4][1](16), 'Meeting notes'], [STAND[6][1](16), 'Inbox (3)'], [favicon(k, 16), 'Overview · githost'], [STAND[3][1](16), 'Payments'], [STAND[0][1](16), 'Home'], [STAND[1][1](16), 'Feed']];
  return `<div style="display:flex;background:#dedad3;padding:6px 6px 0;border-radius:8px 8px 0 0;gap:2px">${T.map(([f, t], i) => `<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;width:180px;border-radius:7px 7px 0 0;background:${i === 2 ? '#fff' : 'transparent'};font-size:12.5px;color:#333">${f}<span style="white-space:nowrap;overflow:hidden">${t}</span></div>`).join('')}</div><div style="height:8px;background:#fff"></div>`;
};
let body = `<p class=lede>Each mark is set among stand-ins for well-known app icons (drawn here as simple letter and shape tiles, not their artwork), at home-screen size, in a row of browser tabs at 16 px, and blurred, the way you see an icon out of the corner of your eye. A mark that disappears in these rows isn't done.</p>`;
for (const k of ['A', 'B', 'C']) {
  const D = DIR[k];
  body += `<div class=row style="grid-template-columns:auto 1fr;align-items:stretch">
  <div class="panel" style="background:#2b2f36;padding:26px 30px 18px"><div style="color:#fff;font-size:13px;margin-bottom:16px;opacity:.75">${k} · ${D.name} · home screen, 60 px</div>${homeRow(k, 60)}</div>
  <div class="panel" style="background:#3b4048;padding:26px 30px 18px"><div style="color:#fff;font-size:13px;margin-bottom:16px;opacity:.75">blurred (squint test)</div><div style="padding-top:4px">${homeRow(k, 40, 2.2)}</div></div>
  </div>
  <div class="panel" style="background:#fff;padding:18px 24px 18px;margin:-6px 0 34px"><div style="font-size:13px;color:#8a837b;margin-bottom:10px">tab strip, 16 px favicons</div>${tabs(k)}</div>`;
}
write('b05.html', page('05 · Recognition and memory tests', body));
