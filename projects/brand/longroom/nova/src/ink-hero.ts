// Floating ink: the front page, night and day.
// usage: node ink-hero.ts <out-dir>
import { field, C, type Hand } from './field.ts';
import { tile } from './study12.ts';
import { page } from './lib.ts';
import fs from 'node:fs';
import path from 'node:path';
import { stripTypeScriptTypes } from 'node:module';

// The live surface, as browser JS: ink-live.ts with its types stripped.
export const LIVE = stripTypeScriptTypes(fs.readFileSync(new URL('./ink-live.ts', import.meta.url), 'utf8')).replace(/^export /gm, '');

export const HERO_HANDS = (lit: number, other: number) => [
  { x: 760, y: 120, R: 210, ink: other, start: 0, drift: [-1.5, 1] },
  { x: 1010, y: 300, R: 250, ink: other, start: 2, drift: [2, -1] },
  { x: 1330, y: 130, R: 230, ink: other, start: 5, drift: [1, 2] },
  { x: 1560, y: 420, R: 250, ink: other, start: 1, drift: [-2, 0] },
  { x: 1170, y: 610, R: 240, ink: lit, start: 8, drift: [-3, -2] },
  { x: 860, y: 820, R: 220, ink: other, start: 3, drift: [1, -1.5] },
  { x: 1450, y: 860, R: 230, ink: other, start: 6, drift: [-1, -1] },
  { x: 1760, y: 760, R: 200, ink: other, start: 4 },
  { x: 640, y: 520, R: 140, ink: other, start: 12, drift: [2, 0] },
];
export const HERO_FLOW = { wave: [0.2, 24, 1500, 1.1], tine: [0, 470, Math.PI, 120, 360], swirl: [1120, 450, 0.45, 420] };

export function liveCanvas(id: string, o: object, dpr = 2) {
  return `<canvas id="${id}"></canvas><script>(()=>{${LIVE}
  window.inkMount = mount;})();
  (()=>{const cv=document.getElementById(${JSON.stringify(id)});const r=cv.getBoundingClientRect();
  cv.width=Math.round(r.width*${dpr});cv.height=Math.round(r.height*${dpr});
  const o=${JSON.stringify(o)};window.inkMount(cv,o);})();</script>`;
}

const dir = process.argv[2] ?? '.';
const W = 1600, H = 900;

// The surface: nine hands, written over thirty rounds, wandering a little.
export function heroField(bg: string, lit: string, other: string) {
  const hands: Hand[] = [
    { x: 760, y: 120, R: 210, ink: other, start: 0, drift: [-1.5, 1] },
    { x: 1010, y: 300, R: 250, ink: other, start: 2, drift: [2, -1] },
    { x: 1330, y: 130, R: 230, ink: other, start: 5, drift: [1, 2] },
    { x: 1560, y: 420, R: 250, ink: other, start: 1, drift: [-2, 0] },
    { x: 1170, y: 610, R: 240, ink: lit, start: 8, drift: [-3, -2] },
    { x: 860, y: 820, R: 220, ink: other, start: 3, drift: [1, -1.5] },
    { x: 1450, y: 860, R: 230, ink: other, start: 6, drift: [-1, -1] },
    { x: 1760, y: 760, R: 200, ink: other, start: 4 },
    { x: 640, y: 520, R: 140, ink: other, start: 12, drift: [2, 0] },
  ];
  return field('longroom/hero', hands, 30, bg, (s) => {
    s.wave(0.2, 24, 1500, 1.1);
    s.tine(0, 470, Math.PI, 120, 360);
    s.swirl(1120, 450, 0.45, 420);
  });
}

const markTile = (bg: string, lit: string, other: string) => tile('t4', 9, lit, other, bg);

function hero(mode: 'night' | 'day') {
  const night = mode === 'night';
  const bg = night ? C.night : C.paper, fg = night ? C.bone : C.ink;
  const other = night ? C.bone : C.ink;
  const live = process.env.LIVE === '1';
  const fieldHtml = liveCanvas('field', { hands: HERO_HANDS(1, 2), palette: [bg, C.vermilion, other], seed: 7, rounds: 30, flow: HERO_FLOW, view: [0, 0, W, H], ss: live ? 2 : 3, live, speed: +(process.env.SPEED ?? 0.15), max: 760 }, live ? 1 : 2);
  const mt = markTile(bg, C.vermilion, other);
  const mark = `<svg class="mk" viewBox="45 45 210 210"><rect x="0" y="0" width="300" height="300" fill="${bg}"/>${mt.svg()}</svg>`;
  const css = `
  body{width:${W}px;height:${H}px;background:${bg};color:${fg};font-family:Familjen;overflow:hidden;position:relative}
  #field{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
  .veil{position:absolute;inset:0;background:linear-gradient(90deg,${bg} 0%,${bg} 34%,${bg}00 58%)}
  .bar{position:absolute;left:0;right:0;top:0;height:106px;background:${bg}}
  header{position:absolute;top:36px;left:72px;right:72px;display:flex;align-items:center;gap:14px}
  .mk{width:34px;height:34px;border-radius:9px}
  .wm{font-weight:560;font-size:25px;letter-spacing:-.02em}
  nav{margin-left:auto;display:flex;gap:34px;font-size:16px;font-weight:450;opacity:.78}
  main{position:absolute;left:72px;top:214px;width:640px}
  .eb{font-size:15px;font-weight:500;letter-spacing:.01em;color:${night ? C.vermilion : '#d9431c'};margin-bottom:28px}
  h1{font-weight:520;font-size:72px;line-height:1.0;letter-spacing:-.035em}
  h1 em{font-family:Newsreader;font-style:italic;font-weight:380;letter-spacing:-.02em;font-variation-settings:"opsz" 72}
  p{margin-top:30px;font-size:20px;line-height:1.5;opacity:.74;width:540px;font-weight:420}
  .cta{margin-top:40px;display:flex;gap:26px;align-items:center}
  .b{background:${fg};color:${bg};padding:15px 24px;border-radius:999px;font-size:17px;font-weight:540}
  .l{font-size:17px;font-weight:500;border-bottom:1px solid currentColor;padding-bottom:3px}
  `;
  const body = `${fieldHtml}<div class="veil"></div><div class="bar"></div>
  <header>${mark}<span class="wm">longroom</span><nav><span>Docs</span><span>Programs</span><span>Pricing</span><span>Sign in</span></nav></header>
  <main><div class="eb">The source of truth for agent programs</div>
  <h1>Everything you add moves the rest. <em>Nothing is lost.</em></h1>
  <p>Longroom keeps a program's plans, status and decisions in plain git, where people and agents write side by side, and every change carries the name of whoever made it.</p>
  <div class="cta"><span class="b">Create a longroom</span><span class="l">Read the docs</span></div></main>`;
  return page(css, body);
}

if (import.meta.main) for (const m of ['night', 'day'] as const) fs.writeFileSync(path.join(dir, `ink-hero-${m}.html`), hero(m));
