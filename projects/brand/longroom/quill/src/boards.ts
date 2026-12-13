// Boards for the cup, lr-quill. Writes HTML into $TMPDIR/quill (where the renders
// from cup.ts live; see README for the commands) and shoots each with tools/shot-zoom.ts at 2x.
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
  ['ffc2', 'atlas', '14 agents, 3 people'], ['ffc4', 'tidewater', '6 agents, 1 person'], ['ffc5', 'githost', '31 agents, 1 person'], ['ffc7', 'quarry', '4 agents, 4 people'],
  ['ffc9', 'meridian', '22 agents, 2 people'], ['ffc12', 'small-hours', '2 agents, 1 person'], ['ffc14', 'lantern', '9 agents, 5 people'], ['ffc15', 'field-notes', '3 agents, 2 people'],
];

const nav = (mode: 'day' | 'night') => `<nav><span class="brand"><img class="cup" src="nav-${mode}${mode === 'night' ? '-b' : ''}.png" width="36" height="36"><span class="word">Longroom</span></span>
  <span class="links"><a>Product</a><a>Guide</a><a>Changelog</a><a>Pricing</a></span><span class="right"><a>Sign in</a><a class="btn sm">Start a longroom</a></span></nav>`;

const heroCss = (mode: 'day' | 'night') => {
  const night = mode === 'night';
  const fg = night ? '#f3eee4' : C.ink, mute = night ? '#b9bccb' : C.ink2;
  return `
body { background: ${night ? C.night : C.paper}; color: ${fg}; }
.hero { position: relative; width: 1600px; height: 1000px; overflow: hidden; background: url(hero-${mode}${night ? '-b' : ''}.png) center / 1600px 1000px no-repeat; }
nav { position: absolute; z-index: 2; top: 34px; left: 72px; right: 72px; display: flex; align-items: center; gap: 48px; font-size: 15px; }
nav .brand { display: flex; align-items: center; gap: 10px; } nav .brand .word { font-size: 25px; }
nav .links { display: flex; gap: 30px; color: ${mute}; } nav .right { margin-left: auto; display: flex; align-items: center; gap: 24px; }
.btn { display: inline-block; background: ${night ? C.sun : C.well}; color: ${night ? C.night : '#f7f2e8'}; padding: 15px 24px; border-radius: 999px; font-weight: 600; font-size: 16px; }
.btn.sm { padding: 10px 18px; font-size: 14.5px; } .btn.ghost { background: transparent; color: ${fg}; box-shadow: inset 0 0 0 1.5px ${fg}44; }
.eyebrow { color: ${mute}; }
.copy { position: absolute; z-index: 2; left: 112px; top: 292px; width: 660px; }
h1 { font-size: 82px; line-height: 0.98; margin: 22px 0 30px; }
.lede { font-size: 19.5px; line-height: 1.5; color: ${night ? '#c9cbd6' : C.ink2}; width: 540px; }
.ctas { margin-top: 40px; display: flex; gap: 14px; }
.cap { position: absolute; right: 72px; bottom: 40px; width: 360px; font-size: 13px; line-height: 1.5; color: ${mute}; text-align: right; }
`;
};

const heroBody = (mode: 'day' | 'night') => `
<div class="hero">
  ${nav(mode)}
  <div class="copy">
    <p class="eyebrow">The source of truth for agent programs</p>
    <h1 class="disp">Every agent has a window. Longroom is the&nbsp;room.</h1>
    <p class="lede">Plans, decisions, notes and the scripts your agents write, in plain git, credited to whoever made each change, person or agent. One record, where the whole program's work comes together.</p>
    <p class="ctas"><a class="btn">Start a longroom</a><a class="btn ghost">Read the guide</a></p>
  </div>
  <p class="cap">Sunlight in a cup, traced ray by ray. No ray is the bright curve; it's only where they cross.</p>
</div>`;

const boards: Record<string, { w: number; h: number; html: string }> = {
  'Q1-hero-day': { w: 1600, h: 1000, html: page(heroBody('day'), heroCss('day')) },
  'Q2-hero-night': { w: 1600, h: 1000, html: page(heroBody('night'), heroCss('night')) },

  // Mark, family, color and type.
  'Q0-identity': { w: 1600, h: 2260, html: page(`
<div class="sheet">
  <p class="eyebrow">Longroom · lr-quill · the cup</p>
  <h1 class="disp">The light in the cup</h1>
  <p class="intro">On a sunny morning, look into a cup of coffee. A bright curve lies across the dark, folded to a point: a caustic. Sunlight strikes the far wall and every ray reflects its own way. None of them is the curve. It's only where many of them cross at once, and it moves when the cup does. That's a program and its record: many agents and people, each with its own window and its own path, and one bright figure where their work agrees. Nobody owns the curve, and it couldn't exist without all of them.</p>

  <div class="pair">
    <div class="tile day"><img class="cup" src="pair-day.png" width="720" height="720"></div>
    <div class="tile night"><img class="cup" src="pair-night-b.png" width="720" height="720"></div>
  </div>
  <p class="note">Not drawn: traced. Sunlight enters from the left, strikes a cup's wall (which you never see), and folds into the figure. A few hundred single rays are drawn whole, so the individuals show beside what they make. By night it's light; by day the same light is drawn in ink.</p>

  <div class="famband">
    <h2>Every longroom draws its own</h2>
    <p class="sub">A real cup is never quite round. Each longroom's wall leans its own way, seeded from its name, so its light folds its own way: one cusp, two, a small swallowtail. Same sun, same physics, a different figure every time.</p>
    <div class="fam">${names.map(([f, n, m]) => `<div><img class="cup" src="${f}-b.png" width="168" height="168"><b>${n}</b><span>${m}</span></div>`).join('')}</div>
  </div>

  <div class="cols">
    <div>
      <h2>Color</h2>
      <div class="sw">
        <div style="background:${C.paper};box-shadow:inset 0 0 0 1px ${C.rule}"><b>Paper</b><span>${C.paper}</span></div>
        <div style="background:${C.well};color:#f3eee4"><b>Ink blue</b><span>${C.well}</span></div>
        <div style="background:${C.sun}"><b>Sun</b><span>${C.sun}</span></div>
        <div style="background:${C.night};color:#f3eee4"><b>Night</b><span>${C.night}</span></div>
        <div style="background:${C.ink};color:#f3eee4"><b>Ink</b><span>${C.ink}</span></div>
      </div>
      <p class="sub">Two states of one light. By day, warm paper, with the figure and every action in ink blue. By night, the figure is sun on deep blue, and actions take the sun.</p>
    </div>
    <div>
      <h2>Type</h2>
      <p class="word wm">Longroom</p>
      <p class="disp spec">Every agent has a window.</p>
      <p class="body">Fraunces, soft, at its largest optical size, for the wordmark and headlines: a serif with ink in it, set light and close. Inter Tight for everything you read and use. Both are open.</p>
    </div>
  </div>

  <h2>Small, first look</h2>
  <div class="small">
    <span class="lock"><img class="cup" src="nav-day.png" width="44" height="44"><span class="word">Longroom</span></span>
    <span class="lock dark"><img class="cup" src="nav-night-b.png" width="44" height="44"><span class="word">Longroom</span></span>
    <span class="ladder dark">${[64, 32, 24].map((s) => `<img class="cup" src="nav-night-b.png" width="${s}" height="${s}">`).join('')}</span>
    <span class="ladder">${[64, 32, 24].map((s) => `<img class="cup" src="nav-day.png" width="${s}" height="${s}">`).join('')}</span>
  </div>
  <p class="sub">The figure alone, without rays, holds as a shape down to about 32: you still see the fold. Below that it needs drawing, and the light should stay a line with a point, never a crescent. That's the next piece of work.</p>
</div>`, `
.sheet { padding: 80px 96px; }
h1 { font-size: 88px; margin: 14px 0 26px; }
.intro { font-size: 21px; line-height: 1.55; max-width: 1180px; color: ${C.ink}; }
.pair { display: flex; gap: 24px; margin-top: 56px; } .tile { width: 692px; height: 600px; border-radius: 10px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.tile.day { background: ${C.paper}; box-shadow: inset 0 0 0 1px ${C.rule}; } .tile.night { background: ${C.night}; }
.note { margin-top: 16px; font-size: 14px; color: ${C.ink2}; max-width: 1000px; line-height: 1.5; }
h2 { font-family: 'Inter Tight'; font-size: 22px; font-weight: 600; margin: 64px 0 10px; letter-spacing: -0.01em; }
.sub { font-size: 16px; line-height: 1.55; color: ${C.ink2}; max-width: 900px; }
.famband { background: ${C.night}; color: #f3eee4; border-radius: 10px; padding: 8px 40px 40px; margin-top: 56px; }
.famband h2 { margin-top: 36px; } .famband .sub { color: #b9bccb; }
.fam { display: grid; grid-template-columns: repeat(8, 1fr); margin-top: 22px; }
.fam div { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 14px; } .fam b { font-weight: 600; margin-top: 4px; } .fam span { color: #9fa3b5; font-size: 12.5px; }
.cols { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; }
.sw { display: flex; gap: 10px; margin: 18px 0 18px; } .sw div { width: 120px; height: 120px; border-radius: 8px; padding: 12px; display: flex; flex-direction: column; justify-content: flex-end; font-size: 13px; } .sw span { opacity: .75; }
.wm { font-size: 92px; margin-top: 8px; line-height: 1; } .spec { font-size: 44px; margin: 14px 0 16px; } .body { font-size: 16px; line-height: 1.55; color: ${C.ink2}; }
.small { display: flex; align-items: center; gap: 20px; margin: 22px 0 14px; }
.lock, .ladder { display: flex; align-items: center; gap: 12px; padding: 16px 22px; border-radius: 10px; box-shadow: inset 0 0 0 1px ${C.rule}; height: 96px; } .lock .word { font-size: 30px; }
.ladder { gap: 22px; } .dark { background: ${C.night}; color: #f3eee4; box-shadow: none; }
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
