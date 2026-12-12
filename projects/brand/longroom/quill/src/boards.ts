// Boards for the cup, lr-quill. Writes HTML into $TMPDIR/quill (where the renders
// from cup.ts live) and shoots each with tools/shot.ts.
// usage: node boards.ts [name ...]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const T = path.join(process.env.TMPDIR!, 'quill');
const FONTS = path.join(process.env.TMPDIR!, 'tools', 'node_modules');
const SHOT = path.join(process.env.TMPDIR!, 'tools', 'shot-zoom.ts');

export const C = {
  paper: '#efeae1', paper2: '#e6e0d4', ink: '#141821', ink2: '#4a4f5a', well: '#1b2a4a', sun: '#ffe9bd', night: '#0e1526', night2: '#16203a', rule: '#d8d1c4',
};

const css = `
@font-face { font-family: Fraunces; src: url('file://${FONTS}/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2') format('woff2'); font-weight: 100 900; }
@font-face { font-family: Fraunces; font-style: italic; src: url('file://${FONTS}/@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2') format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'Inter Tight'; src: url('file://${FONTS}/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: ${C.paper}; color: ${C.ink}; font-family: 'Inter Tight', sans-serif; -webkit-font-smoothing: antialiased; font-feature-settings: 'ss01', 'cv11'; }
.disp { font-family: Fraunces, serif; font-variation-settings: 'opsz' 144, 'SOFT' 100, 'WONK' 0; font-weight: 300; letter-spacing: -0.02em; }
.word { font-family: Fraunces, serif; font-variation-settings: 'opsz' 72, 'SOFT' 100, 'WONK' 0; font-weight: 420; letter-spacing: -0.015em; }
.eyebrow { font-size: 12.5px; letter-spacing: 0.16em; text-transform: uppercase; color: ${C.ink2}; font-weight: 500; }
img.cup { display: block; }
`;

function page(body: string, extra = '') { return `<!doctype html><html><head><meta charset="utf-8"><style>${css}${extra}</style></head><body>${body}</body></html>`; }

const names = [
  ['fam2', 'atlas', '14 agents, 3 people'], ['fam4', 'tidewater', '6 agents, 1 person'], ['fam5', 'githost', '31 agents, 1 person'], ['fam7', 'quarry', '4 agents, 4 people'],
  ['fam9', 'meridian', '22 agents, 2 people'], ['fam12', 'small-hours', '2 agents, 1 person'], ['fam14', 'lantern', '9 agents, 5 people'], ['fam15', 'field-notes', '3 agents, 2 people'],
];

const boards: Record<string, { w: number; h: number; html: string }> = {
  // The front page, by day.
  'Q1-hero-day': { w: 1600, h: 1000, html: page(`
<div class="hero">
  <nav><span class="brand"><img class="cup" src="mark-day.png" width="34" height="34"><span class="word">Longroom</span></span>
    <span class="links"><a>Product</a><a>Guide</a><a>Changelog</a><a>Pricing</a></span><span class="right"><a>Sign in</a><a class="btn sm">Start a longroom</a></span></nav>
  <div class="copy">
    <p class="eyebrow">The source of truth for agent programs</p>
    <h1 class="disp">Every agent has a window. Longroom is the&nbsp;room.</h1>
    <p class="lede">Plans, decisions, notes and the scripts your agents write, kept in plain git and credited to whoever made each change, person or agent. One record the whole program can see, and the place its light comes together.</p>
    <p class="ctas"><a class="btn">Start a longroom</a><a class="btn ghost">Read the guide</a></p>
  </div>
  <figure><img class="cup" src="mark-day.png" width="700" height="700"><figcaption>Sunlight in a cup. Every ray takes its own path; the bright curve is only where they agree. Each longroom draws its own.</figcaption></figure>
</div>`, `
.hero { position: relative; width: 1600px; height: 1000px; overflow: hidden; }
nav { position: absolute; top: 34px; left: 72px; right: 72px; display: flex; align-items: center; gap: 48px; font-size: 15px; }
nav .brand { display: flex; align-items: center; gap: 10px; } nav .brand .word { font-size: 25px; }
nav .links { display: flex; gap: 30px; color: ${C.ink2}; } nav .right { margin-left: auto; display: flex; align-items: center; gap: 24px; }
.btn { display: inline-block; background: ${C.well}; color: #f7f2e8; padding: 15px 24px; border-radius: 999px; font-weight: 550; font-size: 16px; }
.btn.sm { padding: 10px 18px; font-size: 14.5px; } .btn.ghost { background: transparent; color: ${C.ink}; box-shadow: inset 0 0 0 1.5px ${C.ink}33; }
.copy { position: absolute; left: 112px; top: 250px; width: 700px; }
h1 { font-size: 84px; line-height: 0.98; margin: 22px 0 30px; }
.lede { font-size: 19.5px; line-height: 1.5; color: ${C.ink2}; width: 560px; }
.ctas { margin-top: 40px; display: flex; gap: 14px; }
figure { position: absolute; left: 820px; top: 140px; width: 700px; }
figcaption { margin: -48px 0 0 120px; width: 440px; font-size: 13.5px; line-height: 1.5; color: ${C.ink2}; }
`) },

  // The front page, by night.
  'Q2-hero-night': { w: 1600, h: 1000, html: page(`
<div class="hero">
  <nav><span class="brand"><img class="cup" src="mark-night.png" width="34" height="34"><span class="word">Longroom</span></span>
    <span class="links"><a>Product</a><a>Guide</a><a>Changelog</a><a>Pricing</a></span><span class="right"><a>Sign in</a><a class="btn sm">Start a longroom</a></span></nav>
  <img class="cup big" src="mark-night.png" width="1180" height="1180">
  <div class="copy">
    <p class="eyebrow">The source of truth for agent programs</p>
    <h1 class="disp">Every agent has a window. Longroom is the&nbsp;room.</h1>
    <p class="lede">Plans, decisions, notes and the scripts your agents write, in plain git, credited to whoever made each change, person or agent.</p>
    <p class="ctas"><a class="btn">Start a longroom</a><a class="btn ghost">Read the guide</a></p>
  </div>
</div>`, `
body { background: ${C.night}; color: #f3eee4; }
.hero { position: relative; width: 1600px; height: 1000px; overflow: hidden; }
nav { position: absolute; z-index: 2; top: 34px; left: 72px; right: 72px; display: flex; align-items: center; gap: 48px; font-size: 15px; }
nav .brand { display: flex; align-items: center; gap: 10px; } nav .brand .word { font-size: 25px; }
nav .links { display: flex; gap: 30px; color: #b9bccb; } nav .right { margin-left: auto; display: flex; align-items: center; gap: 24px; }
.btn { display: inline-block; background: ${C.sun}; color: ${C.night}; padding: 15px 24px; border-radius: 999px; font-weight: 600; font-size: 16px; }
.btn.sm { padding: 10px 18px; font-size: 14.5px; } .btn.ghost { background: transparent; color: #f3eee4; box-shadow: inset 0 0 0 1.5px #f3eee455; }
.eyebrow { color: #b9bccb; }
.big { position: absolute; left: 600px; top: -90px; }
.copy { position: absolute; z-index: 2; left: 112px; top: 300px; width: 640px; }
h1 { font-size: 80px; line-height: 0.98; margin: 22px 0 30px; }
.lede { font-size: 19.5px; line-height: 1.5; color: #c9cbd6; width: 520px; }
.ctas { margin-top: 40px; display: flex; gap: 14px; }
`) },

  // Mark, family, color and type.
  'Q0-identity': { w: 1600, h: 2140, html: page(`
<div class="sheet">
  <p class="eyebrow">Longroom · lr-quill · the cup</p>
  <h1 class="disp">The light in the cup</h1>
  <p class="intro">On a sunny morning, look into a cup of coffee. A bright curve lies across the dark, folded to a point: a caustic. Sunlight strikes the far wall and every ray reflects its own way. None of them is the curve. It's only where many of them cross at once, and it moves when the cup does. That's a program and its record: many agents and people, each with its own window and its own path, and one bright figure where their work agrees. Nobody owns the curve, and it couldn't exist without all of them.</p>

  <div class="pair">
    <div class="tile day"><img class="cup" src="mark-day.png" width="720" height="720"></div>
    <div class="tile night"><img class="cup" src="mark-night.png" width="720" height="720"></div>
  </div>
  <p class="note">The mark is not drawn. It's traced: 450,000 rays of sun into a deep ink well, reflected off a wall thrown slightly out of round. The figure is the light they leave, with two cusps where it folds.</p>

  <h2>Every longroom draws its own</h2>
  <p class="sub">A real cup is never quite round. Each longroom's cup leans differently, seeded from its name, so each one's light folds its own way: one cusp, two, a small swallowtail. Same sun, same physics, a different figure every time.</p>
  <div class="fam">${names.map(([f, n, m]) => `<div><img class="cup" src="${f}.png" width="168" height="168"><b>${n}</b><span>${m}</span></div>`).join('')}</div>

  <div class="cols">
    <div>
      <h2>Color</h2>
      <div class="sw">
        <div style="background:${C.paper};box-shadow:inset 0 0 0 1px ${C.rule}"><b>Paper</b><span>${C.paper}</span></div>
        <div style="background:${C.well};color:#f3eee4"><b>Well</b><span>${C.well}</span></div>
        <div style="background:${C.sun}"><b>Sun</b><span>${C.sun}</span></div>
        <div style="background:${C.ink};color:#f3eee4"><b>Ink</b><span>${C.ink}</span></div>
        <div style="background:${C.night};color:#f3eee4"><b>Night</b><span>${C.night}</span></div>
      </div>
      <p class="sub">Daylight first: warm paper and ink. The well's blue is the one color, used for actions. Sun is only ever light: in the mark, and on night pages.</p>
    </div>
    <div>
      <h2>Type</h2>
      <p class="word wm">Longroom</p>
      <p class="disp spec">Every agent has a window.</p>
      <p class="body">Fraunces, soft, at its largest optical size, for the wordmark and headlines: a serif with ink in it, set light and close. Inter Tight for everything you read and use. Both are open.</p>
    </div>
  </div>

  <h2>Small</h2>
  <div class="small">${[128, 64, 32, 20, 16].map((s) => `<img class="cup" src="mark-day.png" width="${s}" height="${s}">`).join('')}
  <span class="lock"><img class="cup" src="mark-day.png" width="40" height="40"><span class="word">Longroom</span></span>
  <span class="lock dark"><img class="cup" src="mark-night.png" width="40" height="40"><span class="word">Longroom</span></span></div>
  <p class="sub">Not yet drawn for small sizes. Below 32 the light needs a simplified figure: one curve and its cusp.</p>
</div>`, `
.sheet { padding: 80px 96px; }
h1 { font-size: 88px; margin: 14px 0 26px; }
.intro { font-size: 21px; line-height: 1.55; max-width: 1180px; color: ${C.ink}; }
.pair { display: flex; gap: 24px; margin-top: 56px; } .tile { width: 692px; height: 560px; border-radius: 10px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.tile.day { background: ${C.paper}; box-shadow: inset 0 0 0 1px ${C.rule}; } .tile.night { background: ${C.night}; }
.note { margin-top: 16px; font-size: 14px; color: ${C.ink2}; max-width: 900px; line-height: 1.5; }
h2 { font-family: 'Inter Tight'; font-size: 22px; font-weight: 600; margin: 64px 0 10px; letter-spacing: -0.01em; }
.sub { font-size: 16px; line-height: 1.55; color: ${C.ink2}; max-width: 900px; }
.fam { display: grid; grid-template-columns: repeat(8, 1fr); margin-top: 26px; }
.fam div { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 14px; } .fam b { font-weight: 600; margin-top: 4px; } .fam span { color: ${C.ink2}; font-size: 12.5px; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; }
.sw { display: flex; gap: 10px; margin: 18px 0 18px; } .sw div { width: 120px; height: 120px; border-radius: 8px; padding: 12px; display: flex; flex-direction: column; justify-content: flex-end; font-size: 13px; } .sw span { opacity: .75; }
.wm { font-size: 92px; margin-top: 8px; line-height: 1; } .spec { font-size: 44px; margin: 14px 0 16px; } .body { font-size: 16px; line-height: 1.55; color: ${C.ink2}; }
.small { display: flex; align-items: center; gap: 36px; margin: 22px 0 14px; }
.lock { display: flex; align-items: center; gap: 12px; padding: 18px 24px; border-radius: 10px; box-shadow: inset 0 0 0 1px ${C.rule}; } .lock .word { font-size: 30px; }
.lock.dark { background: ${C.night}; color: #f3eee4; box-shadow: none; }
`) },
};

const want = process.argv.slice(2);
for (const [name, b] of Object.entries(boards)) {
  if (want.length && !want.includes(name)) continue;
  const html = path.join(T, `${name}.html`);
  fs.writeFileSync(html, b.html);
  execFileSync('node', [SHOT, html, path.join(T, `${name}.png`), String(b.w), String(b.h), '2'], { stdio: 'inherit', cwd: path.dirname(SHOT) });
  console.log(name);
}
