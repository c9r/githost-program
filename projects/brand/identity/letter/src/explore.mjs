import fs from 'node:fs';
import { INK, SAND, CLAY, set, S, C, D, F, E, R, RF, arc, pt, g, svg } from './lib.mjs';

const M = []; // [group, label, svgInner, opts]
const add = (grp, label, inner, o = {}) => M.push({ grp, label, inner, ...o });

// ---------- g, single story ----------
set(9);
const bowl = C(44, 44, 18);
add('g · one story', 'geometric', bowl + S('M62 26 V68 A20 20 0 0 1 42 88 H32'));
add('g · one story', 'swing tail', bowl + S('M62 26 V64 C62 94 26 98 12 78'));
add('g · one story', 'flat foot', bowl + S('M62 26 V80 Q62 88 54 88 H22'));
add('g · one story', 'square tail', bowl + S('M62 26 V88 H26'));
add('g · one story', 'open bowl', S(arc(44, 44, 18, -20, 300)) + S('M62 26 V68 A20 20 0 0 1 42 88 H32'));
add('g · one story', 'ear dot', bowl + S('M62 36 V68 A20 20 0 0 1 42 88 H32') + D(62, 20, 6));
add('g · one story', 'heavy', C(44, 44, 15, 16) + S('M59 24 V68 A18 18 0 0 1 41 86 H30', 16));
add('g · one story', 'chunky soft', C(45, 42, 14, 20) + S('M59 22 V70 Q59 88 41 88 H30', 20, 'round'));
add('g · one story', 'italic', g(bowl + S('M62 26 V68 A20 20 0 0 1 42 88 H32'), 'transform="skewX(-12) translate(10 0)"'));
add('g · one story', 'swash underline', bowl + S('M62 26 V74 Q62 88 46 88 H6'));
add('g · one story', 'squircle bowl', R(26, 26, 36, 36, 14) + S('M62 26 V70 Q62 88 44 88 H30'));
add('g · one story', 'loop back', bowl + S('M62 26 V70 A16 16 0 1 1 34 60'));
add('g · one story', 'ink trap', bowl + S('M62 26 V68 A20 20 0 0 1 42 88 H32') + F('M66 30 L58 34 L58 26 Z', SAND) + F('M66 58 L58 54 L58 62Z', SAND));
add('g · one story', 'modular gaps', S(arc(44, 44, 18, 10, 350)) + S('M64 24 V62') + S('M64 72 A18 18 0 0 1 46 90 H34'));
add('g · one story', 'spiral', S('M62 44 A18 18 0 1 0 44 62 M62 26 V70 A20 20 0 0 1 42 90 H30'));

// ---------- g, two story ----------
const ear = S('M55 26 Q60 21 69 21');
add('g · two story', 'spectacle', C(44, 36, 13) + E(48, 75, 20, 12) + S('M37 47 C29 54 34 61 46 63') + ear);
add('g · two story', 'round over square', C(44, 36, 13) + R(28, 63, 40, 24, 4) + S('M37 47 C30 54 34 61 44 63') + ear);
add('g · two story', 'open lower', C(44, 36, 13) + S('M37 47 C29 54 34 62 50 63 C76 64 72 88 48 88 C34 88 26 82 26 76') + ear);
add('g · two story', 'flag ear', C(44, 36, 13) + E(48, 75, 20, 12) + S('M37 47 C29 54 34 61 46 63') + S('M52 24 H76'));
add('g · two story', 'heavy', C(44, 34, 12, 14) + E(48, 76, 20, 11, 14) + S('M36 45 C28 54 34 63 46 64', 14) + S('M54 24 Q60 18 70 18', 14));
add('g · two story', 'one stroke', S('M66 36 C62 20 28 20 28 40 C28 58 56 58 60 40 L60 66 C60 94 22 96 22 80 C22 68 44 64 74 62', 8, 'round'));
add('g · two story', 'stacked circles', C(44, 34, 13) + C(44, 72, 17) + S('M56 28 H70'));
add('g · two story', 'disk + ring', D(44, 36, 16) + E(48, 76, 20, 12) + S('M58 26 Q63 20 70 20'));

// ---------- G ----------
add('G', 'bar', S(arc(50, 50, 30, -40, 270 + 50 - 360 + 360 - 50 + 0 === 0 ? 0 : -360, true).replace(/.*/, '') + arc(50, 50, 30, 320, 0 + 360 - 360 + 0, true)));
M.pop();
add('G', 'bar', S(arc(50, 50, 30, -40, -360)) + S('M80 52 H54'));
add('G', 'spur', S(arc(50, 50, 30, -40, -345)) + S('M79 58 V84'));
add('G', 'square', S('M78 30 Q78 20 68 20 H32 Q22 20 22 30 V70 Q22 80 32 80 H68 Q78 80 78 70 V54 H54'));
add('G', 'heavy', S(arc(50, 50, 28, -40, -360), 16) + S('M78 52 H54', 16));
add('G', 'spiral', S(arc(50, 50, 30, -40, -360) + ' ' + arc(50, 50, 30, 0, 0, false).replace(/A.*/, '') + 'A15 15 0 0 1 50 65'));
add('G', 'centre dot', S(arc(50, 50, 30, -40, -330)) + D(50, 50, 9));

// ---------- h ----------
add('h', 'geometric', S('M32 14 V84') + S('M32 58 A18 18 0 0 1 68 58 V84'));
add('h', 'angled spur', S('M22 20 L34 14 V84') + S('M34 58 A17 17 0 0 1 68 58 V84'));
add('h', 'heavy', S('M30 14 V84', 16) + S('M30 58 A19 19 0 0 1 68 58 V84', 16));
add('h', 'flag', S('M32 84 V16 H50') + S('M32 58 A18 18 0 0 1 68 58 V84'));
add('h', 'square arch', S('M32 14 V84') + S('M32 44 H58 Q68 44 68 54 V84'));
add('h', 'stencil', S('M32 14 V84') + S(arc(54, 58, 14, 180 + 15, 360) + ' V84'));
add('h', 'stepped', S('M30 14 V84') + S('M30 44 H54 V64 H72 V84'));

// ---------- ligatures, monograms ----------
add('ligature', 'gh one stem', S('M36 50 m-16 0 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0', 8) + S('M52 10 V74 A16 16 0 0 1 36 90 H28', 8) + S('M52 48 A14 14 0 0 1 80 48 V66', 8));
add('ligature', 'gh heavy', C(34, 50, 13, 13) + S('M47 8 V74 A15 15 0 0 1 32 89 H24', 13) + S('M47 48 A14 14 0 0 1 75 48 V66', 13));
add('ligature', 'gh round + square', C(36, 50, 16, 8) + S('M52 10 V74 A16 16 0 0 1 36 90 H28', 8) + S('M52 34 H74 Q80 34 80 40 V66', 8));
add('ligature', 'ıt fused', S('M30 84 V42 H70') + S('M50 20 V74 Q50 84 60 84 H66'));
add('ligature', 'st arc', S('M42 46 C38 38 18 38 18 48 C18 60 42 56 42 70 C42 84 18 84 14 76', 7) + S('M42 46 V30 A10 10 0 0 1 62 30 V76 Q62 84 72 84', 7) + S('M54 46 H76', 7));
add('ligature', 'ho', S('M24 12 V84', 8) + C(54, 62, 20, 8) + S('M24 62 A15 15 0 0 1 36 48', 8));
add('ligature', 'gt', C(36, 44, 16, 8) + S('M52 16 V74 A16 16 0 0 1 36 90', 8) + S('M52 30 H78 M66 18 V76 Q66 84 76 84', 8));
add('ligature', 'GH caps', S(arc(42, 50, 28, -45, -360), 9) + S('M70 50 H54') + S('M70 18 V82 M70 50 H86'));

// ---------- shape, negative space ----------
const gk = (col) => C(44, 42, 15, 10, col) + S('M59 26 V66 A18 18 0 0 1 41 84 H32', 10, 'butt', col);
add('shape', 'tile knockout', RF(8, 8, 84, 84, 20) + g(gk(SAND), 'transform="translate(4 2)"'));
add('shape', 'disk knockout', D(50, 50, 42) + g(gk(SAND), 'transform="translate(4 2)"'));
add('shape', 'cropped tile', RF(10, 10, 80, 80, 18) + `<clipPath id="ct"><rect x="10" y="10" width="80" height="80" rx="18"/></clipPath>` + g(C(46, 46, 20, 14, SAND) + S('M66 22 V86 A26 26 0 0 1 40 112', 14, 'butt', SAND), 'clip-path="url(#ct)"'));
add('shape', 'quarter pieces', F('M26 44 A20 20 0 1 1 66 44 A20 20 0 1 1 26 44 Z M37 44 A9 9 0 1 0 55 44 A9 9 0 1 0 37 44Z', INK, 'evenodd') + RF(55, 24, 11, 46, 0) + F('M66 64 A26 26 0 0 1 40 90 V79 A15 15 0 0 0 55 64Z'));
add('shape', 'wonky counter', F('M24 44 A22 22 0 1 1 68 44 A22 22 0 1 1 24 44 Z M44 38 A8 8 0 1 0 60 38 A8 8 0 1 0 44 38Z', INK, 'evenodd') + F('M58 30 H68 V70 Q68 92 44 92 H34 V82 H44 Q58 82 58 70Z'));
add('shape', 'half disk g', F('M20 46 A26 26 0 0 1 72 46 Z') + F('M20 52 H72 V64 A26 26 0 0 1 46 90 H34 V78 H46 A14 14 0 0 0 60 64 V52Z'));
add('shape', 'two-tone (no)', C(44, 44, 18, 9, CLAY) + S('M62 26 V68 A20 20 0 0 1 42 88 H32'));
add('shape', 'bold soft', C(45, 43, 13, 22) + S('M58 22 V68 Q58 90 38 90', 22, 'round'));

// ---------- s for stead ----------
add('s (stead)', 'geometric s', S('M68 30 C60 18 30 18 30 34 C30 50 70 46 70 64 C70 82 36 84 28 70', 10));
add('s (stead)', 'heavy s', S('M66 32 C58 18 32 20 32 34 C32 50 68 46 68 64 C68 82 38 82 30 70', 18));
add('s (stead)', 'square s', S('M70 26 H38 Q30 26 30 34 V42 Q30 50 38 50 H62 Q70 50 70 58 V66 Q70 74 62 74 H28', 10));
add('s (stead)', 'st ligature', S('M52 40 C48 30 26 30 26 42 C26 54 52 50 52 64 C52 78 26 80 20 70', 9) + S('M52 40 V22 H74 M64 22 V70 Q64 80 76 80', 9));

// ---------- wordmarks ----------
function word(text, P) {
  const w = P.w, xh = 40, B = 80, T = B - xh, A = B - 60, Dd = B + 20;
  let x = 10, out = '';
  const ow = 40 * (P.wide || 1);
  const r2 = (ow - w) / 2;
  const L = {
    o: () => { out += P.sq ? R(x + w / 2, T + w / 2, ow - w, xh - w, P.sq, w) : E(x + ow / 2, B - xh / 2, ow / 2 - w / 2, xh / 2 - w / 2, w); return ow; },
    g: () => { L.o(); const sx = x + ow - w / 2; out += S(`M${sx} ${T} V${B + 2} ${P.gtail === 'flat' ? `V${Dd - w / 2 - 6} Q${sx} ${Dd - w / 2} ${sx - 8} ${Dd - w / 2} H${x + 4}` : `A${r2} ${r2 * 0.75} 0 0 1 ${sx - r2} ${Dd - w / 2} H${x + 6}`}`, w, P.cap); return ow; },
    i: () => { out += S(`M${x + w / 2} ${T} V${B}`, w, P.cap) + (P.sqdot ? RF(x, T - 10 - w, w, w, 0) : D(x + w / 2, T - 8 - w / 2, w * 0.62)); return w; },
    t: () => { const tw = ow * 0.62, sx = x + w / 2 + (P.t === 'right' ? 0 : tw * 0.28); out += S(`M${sx} ${A + 10} V${B - 12} Q${sx} ${B - w / 2} ${sx + 10} ${B - w / 2} H${sx + 14}`, w, P.cap) + S(P.t === 'right' ? `M${sx} ${T + w / 2} H${x + tw}` : `M${x} ${T + w / 2} H${x + tw}`, w, P.cap); return tw; },
    h: () => { const sx = x + w / 2; out += S(`M${sx} ${A} V${B}`, w, P.cap) + S(P.sqarch ? `M${sx} ${T + w / 2} H${sx + ow - w - 8} Q${sx + ow - w} ${T + w / 2} ${sx + ow - w} ${T + 8 + w / 2} V${B}` : `M${sx} ${T + w / 2 + r2} A${r2} ${r2} 0 0 1 ${sx + 2 * r2} ${T + w / 2 + r2} V${B}`, w, P.cap); return ow; },
    s: () => { const sw = ow * 0.78, t = T + w / 2, b = B - w / 2, h = b - t; out += S(`M${x + sw - 2} ${t + h * 0.2} C${x + sw * 0.8} ${t - h * 0.05} ${x + 2} ${t - h * 0.02} ${x + 2} ${t + h * 0.27} C${x + 2} ${t + h * 0.52} ${x + sw - 1} ${t + h * 0.45} ${x + sw - 1} ${t + h * 0.72} C${x + sw - 1} ${t + h * 1.05} ${x + 3} ${t + h * 1.04} ${x} ${t + h * 0.8}`, w * 0.94, P.cap); return sw; },
    e: () => { out += S(`M${x + w / 2} ${B - xh / 2} H${x + ow - w / 2} A${ow / 2 - w / 2} ${xh / 2 - w / 2} 0 1 0 ${x + ow - 6} ${B - 8}`, w, P.cap); return ow; },
    a: () => { L.o(); out += S(`M${x + ow - w / 2} ${T} V${B}`, w, P.cap); return ow; },
    d: () => { L.o(); out += S(`M${x + ow - w / 2} ${A} V${B}`, w, P.cap); return ow; },
  };
  for (const ch of text) { x += L[ch]() + (P.track ?? 6); }
  return { inner: out, vb: `0 0 ${x + 4} 110` };
}
const WM = [
  ['soft heavy', { w: 9, cap: 'round', track: 5 }],
  ['light, roomy', { w: 3.5, wide: 1.22, track: 9, cap: 'butt' }],
  ['squared', { w: 8, sq: 9, sqarch: 1, gtail: 'flat', sqdot: 1, track: 5 }],
  ['condensed', { w: 7, wide: 0.72, track: 5 }],
  ['heavy, tight', { w: 13, track: 2, cap: 'butt' }],
  ['t right arm', { w: 8, t: 'right', track: 5, cap: 'butt' }],
  ['flat tail, round dot', { w: 6, gtail: 'flat', track: 6 }],
  ['wide squared light', { w: 4, wide: 1.25, sq: 14, sqarch: 1, track: 8 }],
];
for (const [label, P] of WM) { const { inner, vb } = word('githost', P); add('wordmark', label, inner, { vb, wide: true }); }
for (const [label, P] of [WM[0], WM[2]]) { const { inner, vb } = word('stead', P); add('wordmark', label + ' · stead', inner, { vb, wide: true }); }

// ---------- sheet ----------
let n = 0;
const cells = M.map((m) => { n++; return `<figure class="${m.wide ? 'wide' : ''}"><div class="art">${svg(m.inner, m.vb)}</div><figcaption><b>${String(n).padStart(2, '0')}</b> ${m.grp} · ${m.label}</figcaption></figure>`; }).join('\n');
const html = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:RHT;src:url(${process.env.TMPDIR}/tools/node_modules/@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
body{margin:0;background:${SAND};font-family:RHT,sans-serif;color:${INK};padding:48px 56px;width:1488px}
h1{font-weight:400;font-size:30px;margin:0 0 6px} p{margin:0 0 28px;color:#6b655c;font-size:15px}
.grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:14px}
figure{margin:0;background:#fbf9f4;border-radius:6px;padding:10px 10px 6px}
figure.wide{grid-column:span 5} .art{height:110px;display:flex;align-items:center;justify-content:center}
.art svg{height:100%;max-width:100%} figcaption{font-size:11px;color:#6b655c;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} b{color:${INK};font-weight:400}
</style><h1>Letter · exploration sheet 1</h1><p>${M.length} quick marks, drawn from strokes, generated by form: the g, the G, the h, ligatures, negative space, and whole wordmarks. Nothing typed.</p><div class=grid>${cells}</div>`;
fs.writeFileSync(process.argv[2] || 'explore.html', html);
console.log(M.length, 'marks');
