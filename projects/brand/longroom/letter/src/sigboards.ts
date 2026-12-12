// Boards for the signature. usage: node src/sigboards.ts [id|day|night|all]
import { dataPng, fontCSS, rasterize, render } from './board.ts';
import { g, L } from './letters.ts';
import { C, markSvg, NIB, NIB_SMALL, tileSvg, word, wordSvg } from './sig.ts';

type Th = 'day' | 'night';
const COPY = {
  eyebrow: 'The source of truth for agent programs',
  h1: 'Every agent has a window. Longroom is the room.',
  sub: 'The status, plans and decision logs you keep so agents don’t lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what’s reported.',
};

function hero(t: Th) {
  const p = C[t];
  // the tail runs to the page's right edge: the word is drawn 0.86 px per unit across a 1248px column
  const unit = 0.86, reachTo = 1248 / unit - 30;
  return `<div class="hero" style="background:${p.ground};color:${p.ink}">
  <nav class="hnav">${wordSvg(p.ink, 40)}<span style="flex:1"></span><a>Product</a><a>Docs</a><a>Pricing</a><a>Sign in</a></nav>
  <div class="htext">
    <div class="eyebrow" style="color:${p.blue}">${COPY.eyebrow}</div>
    <h1>${COPY.h1}</h1>
    <p style="color:${p.muted}">${COPY.sub}</p>
    <div class="cta"><span class="btn" style="background:${p.ink};color:${p.ground}">Create a longroom</span><span class="lnk" style="border-color:${p.ink}">Read the docs</span></div>
  </div>
  <div class="hsig">${wordSvg(p.blue, 262 * unit, { reachTo })}</div>
</div>`;
}
const ICON = (d: string, c: string) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
function appHeader(t: Th) {
  const chrome = t === 'day' ? '#e7e3dc' : '#0b0a09', canvas = t === 'day' ? '#fefdfb' : '#201d1a', border = t === 'day' ? '#dfd9d0' : '#3b342e';
  const fg = t === 'day' ? '#1d1a17' : '#ece8e1', muted = t === 'day' ? '#4a443d' : '#c9c2b8';
  return `<div class="app" style="background:${canvas};color:${fg};border-color:${border}">
  <div class="ahdr" style="background:${chrome};border-color:${border}">
    <span class="abrand">${wordSvg(fg, 34)}</span>
    <span class="asec cur" style="border-color:${fg}">Overview</span><span class="asec">Repositories</span><span class="asec">Agents</span><span class="asec">Activity</span>
    <span style="flex:1"></span>
    <span class="asearch" style="border-color:${border};background:${canvas};color:${muted}">${ICON('<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>', muted)} Search or jump to…<kbd style="border-color:${border}">/</kbd></span>
    <span class="aicon" style="border-color:${border}">${ICON('<path d="M8 3v10M3 8h10"/>', fg)}</span>
    <span class="aicon" style="border-color:${border}">${ICON('<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3z"/><path d="M6.5 14h3"/>', fg)}</span>
    <span class="aav" style="background:${t === 'day' ? '#4a5180' : '#aeb3dc'};color:${t === 'day' ? '#f6f3ec' : '#1d1a17'}">I</span>
  </div>
  <div class="abody"><div class="acrumb" style="color:${muted}">ines / <b style="color:${fg}">field-study</b></div>
    <div class="arow" style="border-color:${border}"><b>STATUS.md</b><span style="color:${muted}">Updated by builder-7 for ines · 12 minutes ago</span></div>
    <div class="arow" style="border-color:${border}"><b>projects/survey/</b><span style="color:${muted}">plan, notebooks, decisions · 3 agents working</span></div></div>
</div>`;
}
function readme(t: Th) {
  const bg = t === 'day' ? '#ffffff' : '#0d1117', fg = t === 'day' ? '#1f2328' : '#e6edf3', mut = t === 'day' ? '#59636e' : '#9198a1', bd = t === 'day' ? '#d1d9e0' : '#3d444d', code = t === 'day' ? '#f6f8fa' : '#151b23';
  const p = C[t];
  return `<div class="rm" style="background:${bg};color:${fg};border-color:${bd}"><div class="rmbar" style="border-color:${bd};color:${mut}">README.md</div>
  <div class="rmbody"><div class="banner" style="background:${p.ground}">${wordSvg(p.blue, 120, { reachTo: 1000 })}<div class="bsub" style="color:${p.muted}">${COPY.eyebrow}</div></div>
  <p>Longroom keeps the record of a program’s work: its plans, status, decisions and briefs, and the scripts agents write along the way, with a branch per project. Every change is credited to the credential that made it.</p>
  <pre style="background:${code}">git clone https://&lt;host&gt;/ines/field-study</pre></div></div>`;
}
function tabs(t: Th) {
  const bar = t === 'day' ? '#dedad3' : '#1c1b1d', tab = t === 'day' ? '#ffffff' : '#2e2c30', fg = t === 'day' ? '#2a2622' : '#e8e3dc';
  const fav = `<img src="${dataPng(rasterize(`sig-fav16-${t}`, tileSvg(16, C.day.blue, '#f7f5f0'), 16, tab))}" width="16" height="16">`;
  const one = (s: string, act: boolean) => `<span class="tab" style="background:${act ? tab : 'transparent'};color:${fg}">${fav}<span>${s}</span></span>`;
  return `<div class="tabs" style="background:${bar}">${one('Overview · Longroom', true)}${one('field-study · Longroom', false)}${one('Agents · Longroom', false)}</div>`;
}

function construction() {
  const w = word();
  // skeletons, unswept, over the drawn word; nib ellipses at a few points
  const chars = [...'longroom'];
  const GAPS = [26, 26, 26, 22, 33, 20, 26];
  let x = 0; const xs: number[] = [];
  chars.forEach((ch, i) => { xs.push(x); x += (ch === 'g' ? 74 : L[ch].adv) + GAPS[i]; });
  const sk = chars.map((ch, i) => `<path d="${(ch === 'g' ? g(w.reachTo - xs[3], { kind: 'loop', lift: 12 }).d : L[ch].d)}" transform="translate(${xs[i]})" fill="none" stroke="${C.day.blue}" stroke-width="1.2"/>`).join('');
  const nibs = [[xs[0], -140], [xs[1] + 2, -50], [xs[1] + 48, -101], [xs[3] + 200, 40]].map(([nx, ny]) => `<ellipse cx="${nx}" cy="${ny}" rx="${NIB.w / 2}" ry="${NIB.h / 2}" transform="rotate(${NIB.angle} ${nx} ${ny})" fill="none" stroke="${C.day.ink}" stroke-width="1.2"/>`).join('');
  return `<svg viewBox="-20 -195 ${w.width + 40} 280" style="width:100%;height:auto;display:block"><path d="${w.d}" fill="${C.day.ink}" opacity=".12"/>${sk}${nibs}</svg>`;
}

const CSS = `
*{margin:0;box-sizing:border-box}body{font-family:'Red Hat Text';color:#2a2622}
.b{width:1680px;padding:72px 80px 80px;display:flex;flex-direction:column;gap:48px}
.kick{font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:#8a8279;margin-bottom:12px}
h1.t{font-family:'Instrument Sans';font-weight:600;font-size:56px;letter-spacing:-.02em;line-height:1.05}
h2{font-family:'Instrument Sans';font-weight:600;font-size:32px;letter-spacing:-.015em;margin-bottom:12px}
h3{font-family:'Instrument Sans';font-weight:600;font-size:16px;color:#8a8279;letter-spacing:.02em;margin:4px 0 14px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:56px}.txt p{font-size:19px;line-height:1.6;margin-bottom:14px}
.big{border-radius:8px;display:grid;place-items:center;padding:90px 0 70px}
.cap{font-size:15.5px;line-height:1.5;color:#6a6860;margin-top:12px}
.marks{display:flex;gap:16px}.mk{flex:1;height:300px;border-radius:8px;display:grid;place-items:center}
.sizes{display:flex;gap:28px;align-items:flex-end}.sizes span{font-size:13px;color:#8a8279;display:block;text-align:center;margin-top:8px}
.z{image-rendering:pixelated;width:128px;height:128px;display:block}
.pal{display:flex;gap:14px}.sw{flex:1}.sw i{display:block;height:110px;border-radius:8px}.sw b{display:block;margin-top:10px;font-size:15px}.sw code{font-family:'JetBrains Mono';font-size:13px;color:#6a6860}
.hero{width:1440px;padding:0 96px 0;font-family:'Red Hat Text';overflow:hidden}
.hnav{display:flex;align-items:center;gap:44px;height:104px;font-size:17px}
.htext{padding:40px 0 30px;max-width:900px}
.eyebrow{font-family:'Instrument Sans';font-weight:600;font-size:18px;margin-bottom:22px}
.hero h1{font-family:'Instrument Sans';font-weight:600;font-size:76px;line-height:1.02;letter-spacing:-.03em}
.hero p{font-size:19px;line-height:1.55;max-width:700px;margin-top:28px}
.cta{display:flex;gap:28px;align-items:center;margin-top:36px;font-weight:600;font-size:17px}.btn{padding:15px 26px;border-radius:3px}.lnk{border-bottom:2px solid;padding-bottom:3px}
.hsig{padding:10px 0 36px;margin-left:-14px}
.app{width:1440px;border:1px solid;font-family:'Red Hat Text';font-size:14px}
.ahdr{height:56px;display:flex;align-items:center;gap:8px;padding:0 24px;border-bottom:1px solid}.abrand{margin-right:20px;display:flex;align-items:center;margin-top:8px}
.asec{height:56px;display:flex;align-items:center;padding:0 12px;font-weight:500}.asec.cur{border-bottom:2px solid;font-weight:600;padding-top:2px}
.asearch{display:flex;align-items:center;gap:8px;width:300px;height:32px;border:1px solid;border-radius:6px;padding:0 10px}.asearch kbd{margin-left:auto;border:1px solid;border-radius:3px;font-size:11px;padding:0 5px;font-family:'Red Hat Text'}
.aicon{width:32px;height:32px;display:grid;place-items:center;border:1px solid;border-radius:6px}.aav{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-weight:600;font-size:12px;margin-left:6px}
.abody{padding:20px 24px 22px}.acrumb{font-size:18px;margin-bottom:14px}.arow{display:flex;gap:20px;padding:10px 0;border-top:1px solid}
.tabs{display:flex;gap:2px;padding:8px 8px 0;width:640px;font-size:12.5px}.tab{display:flex;align-items:center;gap:8px;width:210px;height:34px;padding:0 12px;border-radius:8px 8px 0 0}
.rm{width:100%;border:1px solid;border-radius:6px;font-family:-apple-system,'Red Hat Text',sans-serif;font-size:16px;overflow:hidden}.rmbar{border-bottom:1px solid;padding:12px 16px;font-size:14px;font-weight:600}
.rmbody{padding:32px}.banner{border-radius:6px;padding:46px 0 34px;display:flex;flex-direction:column;align-items:center;gap:8px}.bsub{font-family:'Instrument Sans';font-size:19px;font-weight:600}
.rmbody p{line-height:1.6;margin:22px 0 16px}.rmbody pre{font-family:'JetBrains Mono';font-size:13.5px;padding:16px;border-radius:6px}
`;

function idBoard() {
  const d = C.day, n = C.night;
  const fav = (px: number, bg: string) => `<img class="z" src="${dataPng(rasterize(`sig-fav${px}-z`, tileSvg(px, d.blue, '#f7f5f0'), px, bg))}">`;
  return `<!doctype html><meta charset="utf-8"><style>${fontCSS()}${CSS}body{background:#ebe8e1}</style><div class="b">
  <div><div class="kick">Longroom · the letter route · round 3</div><h1 class="t">The signature</h1></div>
  <div class="big" style="background:${d.ground}">${wordSvg(d.ink, 330)}</div>
  <div class="g2"><div class="txt"><h2>Longroom, signed</h2>
    <p>The name is lettered, not set: drawn with a pen, so the strokes swell and thin the way a hand’s do, and the g’s tail runs long under the rest of the word. Everything else in this field is set by machines. This one is written.</p>
    <p>That’s the idea, and the story for the brand book. In a longroom every change is signed by whoever made it, person or agent, and the record is made of signatures. So the name is one, flourish and all. The tail is the long line of the record, carried under everything after it. On the front page it runs to the edge of the page.</p>
    <p>The mark is the g alone: a letter with a gesture, a loop and a flick. It is also the g in git, the plain git underneath.</p></div>
    <div><h3>How it’s drawn</h3>${construction()}<p class="cap">Each letter is a skeleton (blue) traced by an elliptical nib held at −24° (black outlines). Contrast and terminals come from the pen, not from a font. The tail tapers as the pen lifts. Source: <code>src/pen.ts</code>, <code>src/letters.ts</code>.</p></div></div>
  <div class="g2" style="grid-template-columns:1fr 1fr">
    <div class="big" style="background:${n.ground};padding:70px 0 50px">${wordSvg(n.ink, 200)}</div>
    <div class="big" style="background:${d.blue};padding:70px 0 50px">${wordSvg('#f7f5f0', 200)}</div></div>
  <div><h3>The mark</h3><div class="marks">
    <div class="mk" style="background:${d.ground}">${markSvg(d.ink, 250)}</div>
    <div class="mk" style="background:${n.ground}">${markSvg(n.blue, 250)}</div>
    <div class="mk" style="background:${d.blue}">${markSvg('#f7f5f0', 250)}</div></div></div>
  <div class="g2"><div><h3>App icon and favicon · drawn heavier below 48px</h3><div class="sizes">
    ${[128, 64, 32, 16].map((px) => `<div>${tileSvg(px, d.blue, '#f7f5f0', px < 48 ? NIB_SMALL : NIB)}<span>${px}</span></div>`).join('')}
    <div>${fav(16, '#ffffff')}<span>16 at 8×</span></div></div></div>
    <div><h3>Color · paper, ink and a signing blue</h3><div class="pal">
      <div class="sw"><i style="background:${d.ground};box-shadow:inset 0 0 0 1px #0001"></i><b>Paper</b><code>${d.ground}</code></div>
      <div class="sw"><i style="background:${d.ink}"></i><b>Ink</b><code>${d.ink}</code></div>
      <div class="sw"><i style="background:${d.blue}"></i><b>Signing blue</b><code>${d.blue} · night ${n.blue}</code></div>
      <div class="sw"><i style="background:${n.ground}"></i><b>Night</b><code>${n.ground}</code></div></div>
      <p class="cap">One color besides paper and ink: the blue of a pen’s ink, pushed electric. It’s used where the name is signed (the hero, the README banner, the icon), and for links. Headlines are Instrument Sans 600, the UI stays Red Hat Text, and the only drawn thing is the name.</p></div></div>
</div>`;
}
function useBoard(t: Th) {
  const bg = t === 'day' ? '#ebe8e1' : '#1a1a1f', fg = t === 'day' ? '#2a2622' : '#e8e3dc';
  return `<!doctype html><meta charset="utf-8"><style>${fontCSS()}${CSS}body{background:${bg};color:${fg}}h3{color:${t === 'day' ? '#8a8279' : '#9a98a0'}}</style><div class="b" style="width:1600px">
  <div><div class="kick">Longroom · the signature · ${t}</div><h1 class="t">In use</h1></div>
  <div><h3>Front page · 1440 wide</h3>${hero(t)}</div>
  <div><h3>App header · 1:1 in the product’s chrome</h3>${appHeader(t)}</div>
  <div class="g2" style="grid-template-columns:640px 1fr;gap:40px"><div><h3>Browser tabs · 16px favicon, 1:1</h3>${tabs(t)}</div><div><h3>README header</h3>${readme(t)}</div></div>
</div>`;
}
const which = process.argv[2] ?? 'all';
if (which === 'all' || which === 'id') render('W1-signature', idBoard(), 1680, 3600, 1);
if (which === 'all' || which === 'day') render('W2-signature-day', useBoard('day'), 1600, 2600, 1, true, '#ebe8e1');
if (which === 'all' || which === 'night') render('W3-signature-night', useBoard('night'), 1600, 2600, 1, true, '#1a1a1f');
void word;
