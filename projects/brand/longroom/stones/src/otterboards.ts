// The otter boards. node src/otterboards.ts [O1|O2] → $TMPDIR/build/O*.html
import { otter } from './otter.ts';
import * as R from './raft.ts';
import { fontCSS, write } from './lib.ts';

const CSS = `${fontCSS}
*{box-sizing:border-box;margin:0}
body{background:#ebe9e4;font-family:'Red Hat Text';color:#17130f;padding:72px 80px 80px;width:3200px}
h1{font:600 60px 'Host Grotesk';letter-spacing:-.025em}
.lede{font-size:24px;line-height:1.5;max-width:2000px;margin:18px 0 40px;color:#3d3832}.lede b{color:#17130f}
.row{display:flex;gap:28px;margin-bottom:28px;align-items:stretch}
.p{background:#fbfaf7;border-radius:6px;padding:28px 30px;display:flex;flex-direction:column;gap:16px}
.k{font:600 15px 'Red Hat Text';letter-spacing:.14em;text-transform:uppercase;color:#6e675e}
.c{font-size:18px;line-height:1.5;color:#3d3832;max-width:900px}.c b{color:#17130f}
code{font:14px ui-monospace,Menlo,monospace}`;
const page = (t: string, lede: string, body: string) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><h1>${t}</h1><p class="lede">${lede}</p>${body}</body></html>`;
const panel = (k: string, inner: string, style = '', cap = '') => `<section class="p" style="${style}"><div class="k">${k}</div>${inner}${cap ? `<p class="c">${cap}</p>` : ''}</section>`;
const box = (bg: string, inner: string, h = 0, extra = '') => `<div style="background:${bg};border-radius:4px;display:flex;align-items:center;justify-content:center;${h ? `height:${h}px;` : ''}${extra}">${inner}</div>`;
const scaled = (html: string, w: number, h: number, z: number) => `<div style="width:${w * z}px;height:${h * z}px;overflow:hidden;border-radius:4px"><div style="transform:scale(${z});transform-origin:0 0;width:${w}px">${html}</div></div>`;
const D = R.G.day, N = R.G.night;

// the otter drawn as its parts: every part is a stone, as in the stones identity
function exploded() {
  const solid = otter({ body: '#e9e3da', face: '#f4efe7', eye: '#d6cdc1', stone: '#f6d3c4' });
  const outl = otter({ body: 'none', face: 'none', eye: 'none', stone: 'none' }).replace(/fill="none"/g, 'fill="none" stroke="#2a7fff" stroke-width=".3"');
  return `<svg viewBox="6 18 96 70" width="640">${solid}${outl}</svg>`;
}

function O1() {
  const big = (bg: string, c = R.OT) => box(bg, R.otterSvg(330, c), 460);
  const wall = (bg: string, fg: string, label: string) => `<div style="flex:1;background:${bg};border-radius:6px;padding:28px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;gap:20px;align-items:center">${R.otterTile(128, N.page, 28)}${R.otterTile(64, N.page, 28)}${R.otterTile(32, N.page, 28)}${R.otterTile(16, N.page, 28)}</div><span style="font:500 14px 'Red Hat Text';color:${fg}">${label}</span></div>`;
  return page('The otter',
    `<b>A sea otter keeps a favorite stone for life.</b> It carries it in a fold of skin under its arm, and brings it out to work. When sea otters sleep, they float on their backs and hold paws, a raft of them, so that none of them drifts away. That is what a longroom is for: the people and agents on a program float together, each with their own stone, and nobody drifts. The stones from the old identity carry through as the thing the otter holds. The mark isn’t a diagram of a record or a room. It is a character with a reason to exist, and you’d want it on your laptop.`,
    `<div class="row">
      ${panel('Day', big(D.page), 'flex:1.1')}
      ${panel('Night', big(N.page), 'flex:1.1')}
      ${panel('One color · ink, and bone on night', `<div style="display:flex;flex-direction:column;gap:14px">${box(D.page, R.otterSvg(140, R.OT_MONO(D.ink, D.page)), 222)}${box(N.page, R.otterSvg(140, R.OT_MONO(N.ink, N.page)), 222)}</div>`, 'flex:.8')}
    </div>
    <div class="row">
      ${panel('Drawn from stones', box('#fff', exploded(), 470), 'flex:1', 'Every part of the otter is a stone, drawn with the stones identity’s own construction: four nodes and one curve per quadrant. That covers the head, muzzle, ear, eye, nose, hands, hind feet and the stone. The body is a single crescent. So the character belongs to the same family of curves as the stones the owner chose.')}
      ${panel('Lockup', `${box(D.page, R.lockup(120, false), 220)}${box(N.page, R.lockup(120, true), 220)}<div style="display:flex;gap:14px">${box(D.header, R.lockup(34, false), 70, 'flex:1')}${box(N.header, R.lockup(34, true), 70, 'flex:1')}</div>`, 'flex:1.2', 'The otter floats beside the word, with its back at the baseline and its head at the cap height. The word is Host Grotesk 600, drawn with the stones’ softened terminals. The stone in its hands is the brand’s one bright color, <code>#ef6a3c</code>.')}
    </div>
    <div class="row">
      ${panel('App icon · the otter on the night sea', `<div style="display:flex;gap:16px">${wall('#e4e1db', '#6b655d', 'Light wallpaper')}${wall('#2b2d33', '#a39d95', 'Dark')}${wall('#050505', '#8a847b', 'Near-black')}</div>`, 'flex:1.5', 'At 16px the drawing still needs its own small version: head, stone and feet, placed by hand. That is a craft step for the end, not a reason to simplify the character now.')}
      ${panel('Colors', `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${[['coat', R.OT.body, '#fff'], ['face', R.OT.face, '#17130f'], ['stone', R.OT.stone, '#fff'], ['eye', R.OT.eye, '#fff'], ['paper', D.page, '#17130f'], ['sea', D.sea, '#17130f'], ['night', N.page, '#eee'], ['night sea', N.sea, '#eee']].map(([n, c, f]) => `<div style="background:${c};color:${f};height:96px;border-radius:4px;padding:10px;display:flex;flex-direction:column;justify-content:flex-end;font:500 14px 'Red Hat Text';box-shadow:inset 0 0 0 1px #0001"><b>${n}</b>${c}</div>`).join('')}</div>`, 'flex:1', 'The otter keeps one coat everywhere, as a character does. Around it are paper and night, and the sea in sea-glass by day and deep teal by night. The stone’s orange is the only loud color. It marks the unread dot and the eyebrow rule in the product.')}
    </div>`);
}

// ── O2: the world ──
function hero(night: boolean, w = 1440, h = 860) {
  const T = night ? N : D;
  const waterY = 610;
  const sc = R.scene(w, h, waterY, [
    { x: 1130, y: waterY, s: 5.2 },
    { x: 760, y: waterY, s: 1.25, flip: true, stone: '#8d9aa6' },
    { x: 880, y: waterY, s: 1.1, stone: '#b9a28e' },
    { x: 610, y: waterY, s: 0.95, stone: '#a7b9a0' },
  ], night);
  return `<div style="width:${w}px;height:${h}px;background:${T.page};color:${T.ink};position:relative;overflow:hidden;font-family:'Red Hat Text'">
    <div style="position:absolute;inset:0">${sc}</div>
    <div style="position:relative;display:flex;align-items:center;padding:28px 72px">${R.lockup(38, night)}<span style="flex:1"></span><span style="display:flex;gap:30px;font:500 15px 'Red Hat Text';color:${T.muted}"><span>Product</span><span>Docs</span><span>Pricing</span><span style="color:${T.ink}">Sign in</span></span></div>
    <div style="position:absolute;left:72px;top:170px;width:640px">
      <p style="font:600 15px 'Red Hat Text';letter-spacing:.08em;text-transform:uppercase;color:${T.muted};display:flex;align-items:center;gap:12px"><i style="width:22px;height:2px;background:${R.OT.stone};display:inline-block"></i>The source of truth for agent programs</p>
      <h1 style="font:600 92px 'Host Grotesk';line-height:1;letter-spacing:-.04em;margin-top:24px">Nobody drifts.</h1>
      <p style="font-size:19px;line-height:1.55;color:${T.muted};margin-top:28px">The status, plans and decision logs you keep so agents don’t lose the thread, in one repository. Longroom credits every change to whoever made it, by the credential they used, tells agents when the guidance changes or someone else is changing the same notes, and shows which checks it ran itself, apart from what’s reported.</p>
      <div style="display:flex;gap:14px;margin-top:34px;align-items:center"><span style="background:${T.ink};color:${T.page};font:600 15px 'Red Hat Text';padding:13px 20px;border-radius:3px">Create a longroom</span><span style="font:600 15px 'Red Hat Text';padding:13px 6px;border-bottom:1.5px solid ${T.ink}">Read the docs</span></div>
    </div></div>`;
}
function appHeader(night: boolean, w = 1440) {
  const T = night ? N : D;
  return `<div style="width:${w}px;height:56px;background:${T.header};border-bottom:1px solid ${T.border};display:flex;align-items:center;gap:22px;padding:0 20px;font:500 14px 'Red Hat Text';color:${T.ink}">${R.lockup(34, night)}
    <span style="display:flex;gap:4px">${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="padding:6px 10px;${i === 0 ? `font-weight:600;box-shadow:inset 0 -2px 0 ${T.ink}` : `color:${T.muted}`}">${s}</span>`).join('')}</span><span style="flex:1"></span>
    <span style="width:280px;height:32px;border:1px solid ${T.border};border-radius:6px;background:${T.canvas};color:${T.muted};font-size:13px;display:flex;align-items:center;padding:0 12px">Search or jump to…</span>
    <span style="position:relative;width:18px;height:18px;border:1.6px solid ${T.ink};border-radius:6px 6px 3px 3px"><i style="position:absolute;right:-4px;top:-4px;width:7px;height:7px;border-radius:50%;background:${R.OT.stone}"></i></span>
    <span style="width:26px;height:26px;border-radius:50%;background:${night ? '#aab6c1' : '#4d5a66'}"></span></div>`;
}
function readme(night: boolean, w = 980) {
  const T = night ? { bg: '#0f1214', fg: '#e6e8e6', mu: '#9aa3a2', bd: '#26302f', code: '#182022' } : { bg: '#ffffff', fg: '#1f1d1a', mu: '#615b53', bd: '#e2ded7', code: '#f4f2ee' };
  const P = night ? N : D;
  return `<div style="width:${w}px;background:${T.bg};border:1px solid ${T.bd};border-radius:6px;color:${T.fg}">
    <div style="padding:12px 20px;border-bottom:1px solid ${T.bd};font:600 13px 'Red Hat Text';color:${T.mu}">README.md</div>
    <div style="padding:32px 50px 36px"><div style="border-radius:6px;overflow:hidden;background:${P.page};position:relative;height:230px">
      <div style="position:absolute;left:44px;top:40px">${R.lockup(58, night)}<p style="margin-top:14px;font:500 17px 'Red Hat Text';color:${P.muted}">The source of truth for agent programs.</p></div>
      <div style="position:absolute;left:0;bottom:0">${R.raft(w - 100, 110, 9, night, 11)}</div></div>
      <p style="font-size:16px;line-height:1.6;margin-top:26px">Longroom is where a program of agents keeps its record: plans, status, decisions and notes, in plain git. Every change is credited to whoever made it, by the credential they used.</p>
      <pre style="margin-top:18px;background:${T.code};border-radius:6px;padding:14px 16px;font:14px ui-monospace,Menlo,monospace">git clone https://&lt;host&gt;/atlas/program</pre></div></div>`;
}
function O2() {
  return page('The raft: Longroom in use',
    `<b>The world is calm water.</b> The front page is a sea at rest, with one otter close and holding its stone, and others further off, each with its own. Together they make a raft. The headline says the thing readers told us they fear, in two words: <b>Nobody drifts.</b> The product stays paper and ink. The otter is in the header, and the stone’s orange marks the one thing that needs you.`,
    `<div class="row">${panel('Front page, day (1440, scaled)', scaled(hero(false), 1440, 860, 1.0))}${panel('Front page, night', scaled(hero(true), 1440, 860, 1.0))}</div>
     <div class="row">${panel('The product header, 1× · day and night', `${appHeader(false)}${appHeader(true)}`, 'flex:1', 'The layout doesn’t change. The otter takes the brand’s place, 34px high, and the unread dot is the stone’s orange.')}
       ${panel('The raft, as a band', `<div style="border-radius:4px;overflow:hidden">${R.raft(1000, 150, 8, true, 5)}</div><div style="border-radius:4px;overflow:hidden">${R.raft(1000, 150, 8, false, 9)}</div>`, 'flex:.75', 'For footers, empty states and the loading screen, where the otters bob gently, out of step. Each one is someone on the program, and each holds a stone of its own.')}</div>
     <div class="row">${panel('README header, day', scaled(readme(false), 980, 560, 0.95))}${panel('README header, night', scaled(readme(true), 980, 560, 0.95))}
       ${panel('Why an otter', `<p class="c" style="font-size:19px"><b>Character, with a reason.</b> GitHub’s octocat says nothing about git, and people love it anyway. The otter has the warmth of a character and a true story behind it: the stone it keeps for life, and the raft that keeps everyone from drifting. Drift is the readers’ own word.</p><p class="c" style="font-size:19px"><b>Not a bank.</b> No bank has an otter. It feels alive and current without leaning on any AI cliché.</p><p class="c" style="font-size:19px"><b>Never servitude.</b> The otters are peers, each with their own stone, floating together. Nobody is anyone’s tool.</p><p class="c" style="font-size:19px"><b>Continuity.</b> The owner’s stones survive as the thing that matters most to the otter.</p>`, 'flex:.85')}</div>`);
}

const only = process.argv[2];
for (const [k, f] of Object.entries({ O1, O2 })) if (!only || only === k) console.log(write(`${k}.html`, f()));
