// Builds the board HTML (01, 03, 04, 05) from the drawn sources. node src/build-boards.mjs
import fs from 'node:fs';
import path from 'node:path';
import { markFanlight, markFanlightLarge, markFanlightLine, markPorch, markOpenDoor, MARK_BOX, wordmark, KERN, INK, CLAY, INK_D, CLAY_D } from './draw.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.join(here, '..');
const SHOTS = path.resolve(root, '../../../../../githost/docs/screenshots');

const M = (fn, px, ink = 'currentColor', clay = 'var(--clay)', cls = '') =>
  `<svg class="${cls}" viewBox="0 0 32 32" width="${px}" height="${px}" aria-hidden="true">${fn(ink, clay)}</svg>`;
// Mark cropped to the door (no side air), for lockups and the large drawing.
const D = (fn, h, ink = 'currentColor', clay = 'var(--clay)') =>
  `<svg viewBox="${MARK_BOX.join(' ')}" height="${h}" width="${(h * MARK_BOX[2] / MARK_BOX[3]).toFixed(1)}" aria-hidden="true">${fn(ink, clay)}</svg>`;
const W = (h, opts = {}) => { const m = wordmark({ kern: KERN, ink: 'currentColor', clay: 'var(--clay)', ...opts });
  return `<svg viewBox="${m.vb.join(' ')}" height="${h}" width="${(h * m.vb[2] / m.vb[3]).toFixed(1)}" role="img" aria-label="githost">${m.inner}</svg>`; };
// Lockup: door base on the baseline, door top a hair above the ascender (round tops read small).
function lockup(h, { weight = 600, lamp = true, gap = 0.26 } = {}) {
  const m = wordmark({ weight, kern: KERN, ink: 'currentColor', clay: lamp ? 'var(--clay)' : 'currentColor' });
  const asc = 76, s = asc / MARK_BOX[3], mw = MARK_BOX[2] * s, g = gap * 100;
  const [x, y, w, hh] = m.vb, vb = [x - mw - g, Math.min(y, -asc), w + mw + g, Math.max(hh, asc + (y + hh))];
  const vbH = vb[3];
  return `<svg viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" height="${h}" width="${(h * vb[2] / vbH).toFixed(1)}" role="img" aria-label="githost">
<g transform="translate(${(x - mw - g).toFixed(2)} ${(-asc).toFixed(2)}) scale(${s.toFixed(4)}) translate(${-MARK_BOX[0]} ${-MARK_BOX[1]})">${markFanlight('currentColor', 'var(--clay)')}</g>${m.inner}</svg>`;
}

const head = (title, extra = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<link rel="stylesheet" href="src/fonts.css"><style>
:root{--ink:${INK};--clay:${CLAY};--paper:#fbfaf7;--muted:#6b645c;--line:#e6e1da;--sunk:#f2efea}
*{box-sizing:border-box;margin:0}
body{background:var(--paper);color:var(--ink);font:15px/1.5 RHT;width:1600px;padding:64px 72px 72px}
.kicker{font:500 12px RHT;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:14px}
.kicker b{color:var(--clay);font-weight:500}
h1{font:600 34px/1.15 RHD;letter-spacing:-.012em;max-width:1100px}
.lede{color:var(--muted);font-size:17px;max-width:880px;margin:12px 0 40px}
.cap{font-size:13px;color:var(--muted);line-height:1.4}.cap b{color:var(--ink);font-weight:500}
.dark{background:#171513;color:${INK_D};--clay:${CLAY_D};--muted:#a89d90;--line:#332d28}
${extra}</style></head><body>`;
const write = (name, html) => fs.writeFileSync(path.join(root, name), html + '</body></html>');

// ================= 01 The idea
write('01-idea.html', head('01 The idea', `
.grid{display:grid;grid-template-columns:600px 1fr;gap:72px;align-items:start;margin-top:8px}
.hero{background:#171513;color:${INK_D};--clay:${CLAY_D};height:720px;display:flex;align-items:center;justify-content:center;position:relative}
.hero .glow{position:absolute;width:420px;height:420px;border-radius:50%;background:radial-gradient(closest-side,rgba(232,135,92,.16),transparent);top:110px}
.big{font:600 64px/1.04 RHD;letter-spacing:-.02em;margin:6px 0 26px}
.copy p{font-size:18px;line-height:1.55;margin-bottom:16px;max-width:640px}
.map{margin-top:30px;border-top:1px solid var(--line)}
.map div{display:grid;grid-template-columns:150px 1fr;padding:12px 0;border-bottom:1px solid var(--line);font-size:16px}
.map dt{font-weight:500}.map span:first-child{color:var(--muted)}
`) + `
<div class="kicker"><b>The host</b> · board 01 · the idea</div>
<div class="grid">
  <div class="hero"><div class="glow"></div>${D(markFanlightLarge, 330, INK_D, CLAY_D)}</div>
  <div class="copy">
    <div class="big">The light is on.<br>Someone is home.</div>
    <p>A host keeps a house. They open the door, say who may go where, and answer for what happens under their roof. That is the job githost gives a person: you invite agents in, your grants are the house rules, and every change, whoever made it, ends at someone with a name. It is the strategy's one idea, <i>every change ends at a person</i>, drawn as a place.</p>
    <p>So the identity is a doorway with the light kept on over it. The arch is the house and its rules, drawn with the exactness of architecture. The fanlight is the one warm thing: the sign that someone is in and answering. Ink holds the structure; clay is only ever that light.</p>
    <p>In a field of factories, fleets and mission control, where the person is an operator at a console, githost is the only one that looks like a place a person keeps. Warm, and not cozy: a well-run house is a serious thing.</p>
    <div class="map">
      <div><span>The house</span><span>your projects and repositories</span></div>
      <div><span>The guests</span><span>agents, invited in by name, each on someone's behalf</span></div>
      <div><span>The house rules</span><span>grants: who may go where, narrowing as they're passed on</span></div>
      <div><span>The guestbook</span><span>git: every step signed, attributed and undoable</span></div>
      <div><span>The light on</span><span>a person is home, and answers for it</span></div>
    </div>
  </div>
</div>`);

// ================= 03 Mark and wordmark
const sizes = [16, 20, 24, 32, 48, 64];
const row = (fn, label, note, big = fn) => `<div class="mrow">
  <div class="mbig">${D(big, 150)}</div>
  <div><div class="cap"><b>${label}</b><br>${note}</div>
  <div class="strip lt">${sizes.map(s => M(fn, s)).join('')}</div>
  <div class="strip dk">${sizes.map(s => M(fn, s)).join('')}</div>
  <div class="strip lt mono">${sizes.slice(0, 4).map(s => M(fn, s, 'currentColor', 'currentColor')).join('')}<span class="cap">one color</span></div></div></div>`;
write('03-mark-wordmark.html', head('03 Mark and wordmark', `
.two{display:grid;grid-template-columns:560px 1fr;gap:56px}
.constr{background:#fff;border:1px solid var(--line);height:560px;position:relative;display:flex;align-items:center;justify-content:center}
.constr svg.g{position:absolute;inset:0}
.mrow{display:grid;grid-template-columns:150px 1fr;gap:28px;align-items:center;padding:20px 0;border-bottom:1px solid var(--line)}
.mbig{display:flex;justify-content:center}
.strip{display:flex;gap:18px;align-items:center;padding:10px 14px;margin-top:8px;width:max-content}
.lt{background:var(--sunk)}.dk{background:#171513;color:${INK_D};--clay:${CLAY_D}}
.mono{color:var(--ink)}
h2{font:600 20px RHD;margin:52px 0 6px}
.wm{display:grid;grid-template-columns:1fr 1fr;gap:0;border:1px solid var(--line);margin-top:16px}
.wm>div{padding:40px 36px;border-right:1px solid var(--line)}
.wm>div:last-child{border-right:0}
.typed{font:600 76px RHD;letter-spacing:0;line-height:1}
.notes{columns:2;column-gap:48px;margin-top:18px;font-size:14px;color:var(--muted)}
.notes p{margin-bottom:8px;break-inside:avoid}.notes b{color:var(--ink);font-weight:500}
.locks{display:grid;grid-template-columns:1.3fr 1fr;margin-top:16px}
.locks>div{padding:44px 40px;display:flex;flex-direction:column;gap:26px;justify-content:center}
`) + `
<div class="kicker"><b>The host</b> · board 03 · mark and wordmark</div>
<h1>The fanlight: a doorway, and the light kept on over it.</h1>
<p class="lede">Drawn on a 32-unit grid with a 4-unit stroke, so at 16 px every edge lands on a whole pixel. A tall doorway (the opening is 2¼ times as high as it is wide), a true semicircle springing from straight jambs, and a step: a letter never has a threshold, so beside the word it can't be read as an n. The fanlight fills the arch exactly to the springing line.</p>
<div class="two">
  <div class="constr">
    <svg class="g" viewBox="0 0 32 32" width="558" height="558" aria-hidden="true">
      <g stroke="#e9e3db" stroke-width=".06">${Array.from({ length: 33 }, (_, i) => `<path d="M${i} 0V32M0 ${i}H32"/>`).join('')}</g>
      <g stroke="#c9b9a8" stroke-width=".08" fill="none" stroke-dasharray=".4 .3"><circle cx="16" cy="12" r="8"/><circle cx="16" cy="12" r="4"/><path d="M0 12H32M0 26H32M0 30H32M16 0V32M8 0V32M24 0V32"/></g>
      ${markFanlight(INK, CLAY)}
      <g font-family="RHT" font-size=".7" fill="#8a7f73"><text x="28.4" y="11.6">springing</text><text x="28.4" y="25.6">threshold</text><text x="28.4" y="29.6">step</text><text x="16.4" y="3.4">r 8 · r 4</text><text x="0.4" y="1.4">32 grid · stroke 4</text></g>
    </svg>
  </div>
  <div>
    ${row(markFanlight, 'A · Fanlight (recommended)', 'The clearest statement of the idea, and the calmest shape. Two cuts: the large one (left) with lighter jambs and step; the small one (strips) fitted to the pixel grid. At 16 px it is still a door on a step, with four pixels of light.', markFanlightLarge)}
    ${row(markOpenDoor, 'B · Open door', 'The boldest silhouette: a door standing ajar, light in the gap. Stronger in a crowd of tabs; says "come in" more than "someone answers".')}
    ${row(markPorch, 'C · Porch light', 'Sketch 04 kept literal, the lamp moved beside the door so it stops reading as a head. Charming, but the lamp floats free of the building, and at 16 px it is two stray pixels.')}
  </div>
</div>
<h2>The wordmark, drawn</h2>
<p class="cap" style="font-size:14px">Red Hat Display Semibold, the display cut of the product's own family, redrawn as one outline. Typed above, drawn below.</p>
<div class="wm">
  <div><div class="cap" style="margin-bottom:22px">Typed: Red Hat Display 600, default spacing</div><div class="typed">githost</div></div>
  <div><div class="cap" style="margin-bottom:22px">Drawn: display spacing, the lamp for a tittle</div>${W(84)}</div>
</div>
<div class="notes">
  <p><b>Same family as the product.</b> The UI reads in Red Hat Text; the brand speaks in its display cut. One voice at two sizes, not two voices.</p>
  <p><b>Spacing for display.</b> The text spacing is loose at 80 px: t–h and s–t closed, the rounds left their air, so the word sits as one shape.</p>
  <p><b>The lamp.</b> The tittle becomes a clay disc a little larger and higher than the one it replaces: the fanlight's light, carried into the word. A bonus, not the idea: the mark is complete without it, and a name without an i keeps the lamp in the mark alone.</p>
  <p><b>Lowercase, always.</b> githost is written as one lowercase word, like the command it sounds like. Never GitHost (an older, unrelated company).</p>
</div>
<div class="locks" style="border:1px solid var(--line);margin-top:28px">
  <div>${lockup(64)}<div class="cap">Primary lockup. The step sits on the baseline; the crown rises a hair over the ascender, because round tops read small.</div></div>
  <div class="dark">${lockup(64)}<div class="cap">On ink. Clay lifts to #e8875c so the light stays the brightest warm thing.</div></div>
</div>`);

// ================= 04 Type and color
const roles = [
  ['ground', '#fbfaf7', '#171513', 'Page. Warm white, not sand: a lit room, not a beach.'],
  ['raised', '#ffffff', '#201d1a', 'What you read: sheets, cards, the diff.'],
  ['sunk', '#f2efea', '#110f0d', 'Wells, code, the header band.'],
  ['line', '#e6e1da', '#332d28', 'Hairlines. Square corners.'],
  ['ink', '#26221e', '#efe8de', 'Text and structure. The house.'],
  ['muted', '#6b645c', '#a89d90', 'Meta, captions. ≥ 4.5:1 on all grounds.'],
  ['accent · the lamp', '#b4481f', '#e8875c', 'Rare: the mark, focus, the current place, one primary action on a marketing page.'],
  ['link', '#2c5378', '#9fc2e3', 'A painted-door blue, so clay stays rare.'],
];
const states = [['open / success', '#1f6b3a', '#6dd08a'], ['attention', '#8a5200', '#e8b05a'], ['danger', '#a8302a', '#ff8a7e'], ['done (merged)', '#6f3a6b', '#d9a3d3']];
const swatch = ([n, l, d, note]) => `<div class="role"><div class="chip" style="background:${l}"></div><div class="chip" style="background:${d}"></div><div><b>${n}</b><br><span>${l} · ${d}</span><br>${note}</div></div>`;
const page = (dark) => `<div class="mini ${dark ? 'dark' : ''}" style="--g:${dark ? '#171513' : '#fbfaf7'};--r:${dark ? '#201d1a' : '#fff'};--s:${dark ? '#110f0d' : '#f2efea'};--i:${dark ? '#efe8de' : '#26221e'};--m:${dark ? '#a89d90' : '#6b645c'};--l:${dark ? '#332d28' : '#e6e1da'};--a:${dark ? '#e8875c' : '#b4481f'};--k:${dark ? '#9fc2e3' : '#2c5378'};--ok:${dark ? '#6dd08a' : '#1f6b3a'};--at:${dark ? '#e8b05a' : '#8a5200'}">
  <div class="mh">${lockup(18)}<span class="cur">Overview</span><span>Repositories</span><span>Agents</span></div>
  <div class="mb"><div class="mt">Say in the API doc that lookups ignore diacritics</div>
  <div class="mm"><span class="sq"></span><b>docs-writer</b> for ines · into <code>main</code> in <a>atlas</a></div>
  <div class="card"><div class="ch"><span class="dot" style="background:var(--at)"></span>Waiting on your view</div><p>Checks githost ran on this head passed. 3 files, <span style="color:var(--ok)">+12</span>. Your review counts.</p><div class="btns"><span class="p">Approve</span><span class="s">Send feedback</span></div></div></div></div>`;
write('04-type-color.html', head('04 Type and color', `
.cols{display:grid;grid-template-columns:1fr 1fr;gap:64px}
h2{font:600 20px RHD;margin:0 0 16px}
.spec{border-top:1px solid var(--line)}
.spec>div{display:grid;grid-template-columns:200px 1fr;padding:18px 0;border-bottom:1px solid var(--line);align-items:baseline}
.role{display:grid;grid-template-columns:44px 44px 1fr;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:13px;color:var(--muted)}
.role b{color:var(--ink);font-weight:500;font-size:14px}.role span{font-family:RHM;font-size:12px}
.chip{width:44px;height:44px;border:1px solid rgba(0,0,0,.08)}
.states{display:flex;gap:10px;margin-top:14px}.states div{flex:1;font-size:12px;color:var(--muted)}
.states i{display:flex;height:26px}.states i em{flex:1}
.minis{display:grid;grid-template-columns:1fr 1fr;gap:0;margin-top:36px;border:1px solid var(--line)}
.mini{background:var(--g);color:var(--i);font:14px/1.45 RHT}
.mh{background:var(--s);display:flex;gap:18px;align-items:center;padding:12px 18px;font-size:13px;border-bottom:1px solid var(--l);color:var(--i)}
.mini{--clay:var(--a)} .mh .cur{box-shadow:inset 0 -2px 0 var(--a);padding-bottom:3px;font-weight:500}
.mb{padding:22px 18px}.mt{font:600 19px RHD;margin-bottom:6px}.mm{font-size:13px;color:var(--m)}.mm b{color:var(--i);font-weight:500}
.mm a{color:var(--k);text-decoration:underline;text-underline-offset:2px}.mm code{font:12px RHM;background:var(--s);padding:1px 4px;color:var(--i)}
.sq{display:inline-block;width:12px;height:12px;background:var(--m);vertical-align:-1px;margin-right:5px}
.card{background:var(--r);border:1px solid var(--l);margin-top:16px;padding:14px 16px}.ch{font-weight:600;display:flex;gap:8px;align-items:center}
.dot{width:8px;height:8px;border-radius:50%}.card p{font-size:13px;color:var(--m);margin:6px 0 12px}
.btns{display:flex;gap:8px}.btns span{font-size:13px;font-weight:500;padding:6px 12px}.p{background:var(--i);color:var(--g)}.s{border:1px solid var(--l)}
`) + `
<div class="kicker"><b>The host</b> · board 04 · type and color</div>
<h1>One family, one lamp.</h1>
<p class="lede">Hospitality in type comes from room to breathe, sentence case and plain words, not a costume face. The Red Hat family already does the product's reading; the brand takes its display cut and nothing else. Color is a lit house at evening: ink structure, warm white rooms, and clay only where the light is.</p>
<div class="cols">
  <div>
    <h2>Type</h2>
    <div class="spec">
      <div><span class="cap"><b>Display</b><br>Red Hat Display 600<br>headlines, the wordmark</span><span style="font:600 44px/1.05 RHD;letter-spacing:-.018em">Work you hand off<br>is still yours.</span></div>
      <div><span class="cap"><b>Reading</b><br>Red Hat Text 400 / 500<br>the product, docs, prose</span><span style="font:400 17px/1.55 RHT">Every push, review and merge records who did it and who they did it for. In git, every step can be undone, so you can give agents far more room.</span></div>
      <div><span class="cap"><b>Code</b><br>Red Hat Mono 400<br>(JetBrains Mono in the UI today; either holds)</span><span style="font:400 14px/1.6 RHM">git push githost agents/builder-7/tiles<br>remote: builder-7 for ines · 3 commits</span></div>
      <div><span class="cap"><b>Small caps of the brand</b><br>RHT 500, +0.12em</span><span style="font:500 12px RHT;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">Projects · Grants · Runs · Conversations · The record</span></div>
    </div>
    <p class="cap" style="margin-top:16px">Why not a warm serif? Every serif tried (board 02) was either someone else's 2023 or a costume. The warmth here is carried by the mark, the color and the words, so the type can stay exact.</p>
    <div class="minis">${page(false)}${page(true)}</div>
    <p class="cap" style="margin-top:10px">The roles on a product surface, light and dark: clay only on the mark and the current tab; the primary action is ink; links are door blue.</p>
  </div>
  <div>
    <h2>Color as roles · light · dark</h2>
    ${roles.map(swatch).join('')}
    <div class="states">${states.map(([n, l, d]) => `<div><i><em style="background:${l}"></em><em style="background:${d}"></em></i>${n}</div>`).join('')}</div>
    <p class="cap" style="margin-top:18px"><b>Against the product today.</b> Ground moves from sand #f5f3ef to a warm white, and clay leaves links (the owner asked for less of both). Ink, the dark theme, the state hues and square corners stay. Each fg role holds ≥ 4.5:1 on ground, raised and sunk in its scheme; clay #b4481f is 5.2:1 on ground and 4.7:1 on sunk; link 7.7:1; muted 5.6:1.</p>
  </div>
</div>`);

// ================= 05 In use
const tab = (dark) => `<div class="chrome ${dark ? 'cdark' : ''}"><div class="tabs">
  <div class="tab on">${M(markFanlight, 16, dark ? INK_D : INK, dark ? CLAY_D : CLAY)}<span>Overview · githost</span><i>×</i></div>
  <div class="tab"><svg width="16" height="16"><circle cx="8" cy="8" r="7" fill="#888"/></svg><span>Pull requests · GitHub</span></div>
  <div class="tab"><svg width="16" height="16"><rect width="16" height="16" rx="3" fill="#5e6ad2"/></svg><span>Inbox · Linear</span></div></div>
  <div class="url">githost.ai/ines</div></div>`;
write('05-in-use.html', head('05 In use', `
.row{display:grid;gap:28px;margin-bottom:28px}
.hero2{background:#171513;color:#efe8de;padding:56px 48px;display:grid;grid-template-columns:1fr 220px;align-items:center;border:1px solid #2b2621}
.hero2 .h1{max-width:none}.hero2 .sub{color:#b9aea1}
.lab{font-size:12px;color:var(--muted);margin:8px 0 0}
/* app header composited over the real screenshot */
.app{position:relative;height:430px;overflow:hidden;border:1px solid var(--line)}
.app img{width:1456px;display:block}
.hdr{position:absolute;top:0;left:0;right:0;height:59px;background:#f2efea;border-bottom:1px solid #e6e1da;display:flex;align-items:center;padding:0 104px;gap:28px;font:14px RHT;color:var(--ink)}
.hdr nav{display:flex;gap:22px;margin-left:12px}.hdr nav span{height:59px;display:flex;align-items:center}.hdr nav .on{box-shadow:inset 0 -2px 0 var(--clay);font-weight:500}
/* browser */
.chrome{background:#e9e5df;padding:8px 10px 0;font:12px system-ui, sans-serif;color:#333}
.cdark{background:#202020;color:#ddd}
.tabs{display:flex;gap:2px}.tab{display:flex;gap:8px;align-items:center;padding:8px 12px;width:220px;border-radius:8px 8px 0 0}.tab i{margin-left:auto;font-style:normal;opacity:.6}
.tab.on{background:#fff}.cdark .tab.on{background:#353535}
.url{background:#fff;margin:0 -10px;padding:8px 16px;border-bottom:1px solid #ddd;color:#555}.cdark .url{background:#353535;color:#bbb;border-color:#222}
/* hero */
.hero{background:#fbfaf7;border:1px solid var(--line);padding:30px 48px 56px;position:relative;overflow:hidden}
.nav{display:flex;align-items:center;gap:26px;font-size:14px;margin-bottom:84px}.nav .sp{margin-left:auto}
.btn{padding:9px 16px;font-weight:500;font-size:15px}.bp{background:var(--clay);color:#fff}.bs{border:1px solid #cfc8bf}
.h1{font:600 60px/1.03 RHD;letter-spacing:-.022em;max-width:780px}
.sub{font-size:19px;line-height:1.5;color:#4f4943;max-width:560px;margin:22px 0 30px}
.door{position:absolute;right:90px;top:96px}
/* readme */
.gh{background:#fff;border:1px solid #d1d9e0;border-radius:6px;font:14px/1.5 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;color:#1f2328}
.ghh{padding:8px 16px;border-bottom:1px solid #d1d9e0;font-weight:600;font-size:14px;background:#f6f8fa;border-radius:6px 6px 0 0}
.ghb{padding:28px 32px}.ghb p{margin:16px 0}.ghb code{background:#eff1f3;padding:2px 5px;border-radius:4px;font-size:85%}
/* docs */
.docs{border:1px solid var(--line);background:#fff}
.dh{display:flex;align-items:center;gap:18px;padding:14px 24px;border-bottom:1px solid var(--line);font-size:14px}
.dh .sep{width:1px;height:20px;background:var(--line)}.dh .s{margin-left:auto;border:1px solid var(--line);padding:5px 10px;color:var(--muted);width:220px}
.db{display:grid;grid-template-columns:200px 1fr;padding:26px 24px;gap:28px;font-size:14px}.db .side div{padding:4px 0;color:var(--muted)}.db .side .on{color:var(--ink);font-weight:500;box-shadow:inset 2px 0 0 var(--clay);padding-left:10px}
/* terminal */
.term{background:#14120f;color:#e6dfd4;font:12.5px/1.6 RHM;padding:18px 20px;border:1px solid #2b2621;height:100%}
.term .c{color:#e8875c}.term .m{color:#8f857a}
/* stickers */
.stk{background:#e4ddd3;display:flex;gap:44px;align-items:center;justify-content:center;padding:36px;height:100%}
`) + `
<div class="kicker"><b>The host</b> · board 05 · the identity in use</div>
<div class="row" style="grid-template-columns:1fr">
  <div><div class="app"><img src="file://${SHOTS}/overview.light.1440.webp"><div class="hdr">${lockup(26)}<nav><span class="on">Overview</span><span>Repositories</span><span>Agents</span><span>Activity</span></nav></div></div>
  <p class="lab">The app header, composited over the real Overview (githost main). The lockup at 26 px replaces the branch glyph; the current tab's rule is the only other clay on the screen.</p></div>
</div>
<div class="row" style="grid-template-columns:1fr 1fr">
  <div>${tab(false)}<p class="lab">Favicon at 16 px among neighbors, light.</p></div>
  <div>${tab(true)}<p class="lab">And dark. The favicon SVG follows the scheme.</p></div>
</div>
<div class="row" style="grid-template-columns:1fr">
  <div class="hero">
    <div class="nav">${lockup(24)}<span class="sp">Docs</span><span>Pricing</span><span>Source</span><span class="btn bs">Sign in</span></div>
    <div class="h1">Work you hand off<br>is still yours.</div>
    <p class="sub">githost is a git host for people who delegate to agents. Every push, review and merge records who did it and who they did it for, so every change ends at a person, and you can hand off far more.</p>
    <div style="display:flex;gap:12px"><span class="btn bp">Get started</span><span class="btn bs">Read the docs</span></div>
    <div class="door">${D((i, c) => markFanlightLine(i, c, 0.55), 400, '#26221e', CLAY)}</div>
  </div>
  <div class="hero2"><div><div class="h1" style="font-size:52px">Every change ends at a person.</div><p class="sub" style="margin-bottom:0">Agents clone, push and review on githost, each as itself, with access you gave it and can take back. Git keeps every step, with their name on it, and yours.</p></div>${D((i, c) => markFanlightLine(i, c, 0.6), 240, '#efe8de', CLAY_D)}</div>
  <p class="lab" style="margin-top:-20px">githost.ai, the front page, with the strategy's recommended line. The one place clay is a button: the primary action on a page whose job is to invite. Below: the alternative line, on ink, where the door is lit. At hero size the mark becomes the drawing: the door as an architect's line, the fanlight still solid.</p>
</div>
<div class="row" style="grid-template-columns:1fr 1fr">
  <div><div class="gh"><div class="ghh">README.md</div><div class="ghb">
    <div style="color:var(--ink)">${lockup(44)}</div>
    <p>githost is a git host for people who hand off work to agents. Agents clone, push, open pull requests and review, each as itself, with access a person granted and can take back. Every change records who made it and who it was made for, so whatever an agent does ends at a person who can stand behind it.</p>
    <p>It speaks Git and GitHub's API, so <code>git</code>, <code>gh</code> and Octokit work unchanged. It's MIT-licensed and runs entirely on your own Cloudflare account.</p></div></div>
    <p class="lab">The README's top as GitHub renders it: the lockup as an SVG image (a &lt;picture&gt; with the dark variant), then one plain sentence agents can quote.</p></div>
  <div><div class="docs"><div class="dh">${lockup(20)}<span class="sep"></span><b style="font-weight:500">Docs</b><span class="s">Search docs  /</span></div>
    <div class="db"><div class="side"><div>Overview</div><div class="on">Getting started</div><div>Grants</div><div>Runs</div><div>Conversations</div><div>The record</div></div>
    <div><div style="font:600 30px/1.1 RHD;letter-spacing:-.012em">Getting started</div><p style="margin:12px 0;font-size:16px;color:#4f4943">In about ten minutes, you'll go from nothing to an agent's first change in your repository, with its name and yours on it.</p><p style="color:var(--muted)">You'll create a repository, create an agent and give it write access to one branch, then watch its push arrive in the history, attributed: <code style="font:13px RHM">builder-7 for ines</code>.</p></div></div></div>
    <p class="lab">A docs page header: the lockup, a hairline, the section in plain words.</p></div>
</div>
<div class="row" style="grid-template-columns:1.25fr 1fr;height:330px">
  <div><div class="term"><span class="m">~/atlas</span> <span class="c">$</span> git push githost agents/builder-7/tiles<br>Enumerating objects: 9, done.<br>Writing objects: 100% (5/5), 1.42 KiB, done.<br>remote: <span class="c">githost</span>  builder-7 for ines · 3 commits to agents/builder-7/tiles<br>remote: also changing src/tiles/: planner (for ines), pull request #14<br>remote: open a pull request: githost.ai/ines/atlas/compare/agents/builder-7/tiles<br>To githost.ai/ines/atlas.git<br>   9f3c2e1..a71d04b  agents/builder-7/tiles -> agents/builder-7/tiles<br><br><span class="m">~/notes</span> <span class="c">$</span> git push<br>remote: builder-7 can read ines/notes but can't push to it.<br>remote: Write access comes from a grant. ines can give one on the repository's Access page.<br> ! [remote rejected] main -> main (no write access)</div>
  <p class="lab">In a terminal the identity is the name and the voice: who, for whom, what else is in motion. Clay marks the host speaking.</p></div>
  <div><div class="stk">
    <svg width="150" height="190" viewBox="-3 -3 38 46"><path d="M-1 45V15a17 17 0 0 1 34 0v30z" fill="#fff"/><path d="M2 42V15a14 14 0 0 1 28 0v27z" fill="#26221e"/><path d="M10 15a6 6 0 0 1 12 0z" fill="${CLAY_D}"/><path d="M7 15h18" stroke="#26221e" stroke-width=".01"/><text x="16" y="35" text-anchor="middle" font-family="RHD" font-weight="600" font-size="5.6" fill="#efe8de">githost</text></svg>
    <svg width="130" height="130" viewBox="0 0 32 32"><rect width="32" height="32" fill="#fbfaf7"/>${markFanlight(INK, CLAY)}</svg>
    <div style="background:#26221e;color:#efe8de;--clay:${CLAY_D};padding:16px 20px;border:4px solid #fff">${lockup(30)}</div>
  </div><p class="lab">Stickers: a die-cut door (the one people will want), a square, a lockup strip.</p></div>
</div>`);
console.log('boards built');
