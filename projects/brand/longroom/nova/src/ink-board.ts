// Floating ink: the identity board.
// usage: node ink-board.ts <out-dir>
import { C } from './field.ts';
import { tile } from './study12.ts';
import { liveCanvas } from './ink-hero.ts';
import { page } from './lib.ts';
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? '.';

// The mark: one hand, lit, in the shape its neighbours pressed into it.
const T = tile('t4', 9);
const T8 = tile('t4', 6);
const tileSvg = (bg: string, lit: string, other: string, rounds = 9, cls = '') => {
  const t = tile('t4', rounds, lit, other, bg);
  return `<svg class="${cls}" viewBox="45 45 210 210"><rect width="300" height="300" fill="${bg}"/>${t.svg()}</svg>`;
};
const handSvg = (bg: string, lit: string, rounds = 9, cls = '') => {
  const t = tile('t4', rounds, lit, C.bone, bg);
  const own = t.inks.filter(i => i.id === 'h0');
  const xs = own.flatMap(i => i.pts.map(p => p[0])), ys = own.flatMap(i => i.pts.map(p => p[1]));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = Math.max(x1 - x0, y1 - y0) * 1.08, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `<svg class="${cls}" viewBox="${cx - s / 2} ${cy - s / 2} ${s} ${s}">${t.svg({ only: 'h0' })}</svg>`;
};
void T; void T8;

// A few longrooms, each with its own surface: the same rules, its own roster.
function roster(seed: number, n: number) {
  let h = seed; const r = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
  const hands = Array.from({ length: n }, (_, i) => ({
    x: 60 + r() * 680, y: 40 + r() * 420, R: 90 + r() * 90, ink: i === 0 ? 1 : 2, start: Math.floor(r() * 10),
    drift: [(r() - .5) * 4, (r() - .5) * 4],
  }));
  return { hands, palette: [C.night, C.vermilion, C.bone], seed, rounds: 26, flow: { wave: [r() * 3, 18, 900, r() * 6] }, view: [0, 0, 800, 500], ss: 2 };
}

const css = `
body{width:1600px;background:#e9e5dc;color:${C.ink};font-family:Familjen;padding:72px 80px 90px}
.kick{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#7b776f;font-weight:500}
h1{font-size:76px;font-weight:540;letter-spacing:-.035em;margin:14px 0 22px}
h1 em{font-family:Newsreader;font-style:italic;font-weight:380;font-variation-settings:"opsz" 72}
.lede{font-size:21px;line-height:1.55;max-width:1080px;color:#2c2b2a}
.lede+.lede{margin-top:14px}
.big{position:relative;margin-top:48px;height:620px;border-radius:14px;overflow:hidden;background:${C.night}}
.big canvas{position:absolute;inset:0;width:100%;height:100%}
.cap{position:absolute;left:20px;bottom:18px;font-size:14px;color:#cfc9bd;background:${C.night};padding:6px 10px;border-radius:6px}
.row{display:grid;gap:28px;margin-top:28px}
.r3{grid-template-columns:1.25fr 1fr 1fr}
.panel{border-radius:14px;padding:34px;position:relative;min-height:380px}
.n{background:${C.night};color:${C.bone}}.p{background:${C.paper};color:${C.ink}}
.lbl{font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.6;font-weight:500}
.mkbig{width:300px;height:300px;display:block;margin:26px auto 0;border-radius:66px}
.hand{width:270px;height:270px;display:block;margin:36px auto 0}
.sizes{display:flex;gap:22px;align-items:end;margin-top:20px}
.sizes svg{display:block}
.lock{display:flex;align-items:center;gap:22px;margin-top:40px}
.lock .wm{font-size:88px;font-weight:560;letter-spacing:-.03em;line-height:1}
.lock svg{width:96px;height:96px;border-radius:22px}
.sw{display:grid;grid-template-columns:repeat(5,1fr);gap:0;border-radius:14px;overflow:hidden;margin-top:28px}
.sw div{height:170px;padding:20px;font-size:14px;display:flex;flex-direction:column;justify-content:flex-end;gap:3px}
.sw b{font-weight:560;font-size:17px}
.type{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:28px}
.type .panel{min-height:0}
.spec{font-size:84px;letter-spacing:-.035em;font-weight:540;line-height:1;margin:18px 0 14px}
.spec.i{font-family:Newsreader;font-style:italic;font-weight:380;letter-spacing:-.02em;font-variation-settings:"opsz" 72}
.small{font-size:15px;line-height:1.5;opacity:.72;max-width:560px}
h2{font-size:30px;font-weight:540;letter-spacing:-.02em;margin:64px 0 6px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:22px}
.lr{position:relative;height:300px;border-radius:12px;overflow:hidden;background:${C.night}}
.lr canvas{position:absolute;inset:0;width:100%;height:100%}
.lr span{position:absolute;left:16px;bottom:12px;color:#cfc9bd;font-size:13px}
.lr span b{color:#fff;font-weight:560}
`;

const body = `
<div class="kick">Longroom · lr-nova · direction 1</div>
<h1>Floating ink</h1>
<p class="lede">Marbling is the oldest way of making a pattern that keeps its whole history. Each drop of ink lands on water and pushes every earlier drop outward, and none of it is ever painted over. Suminagashi, the Japanese form, is all rings: a drop of ink, then a drop of clear water, again and again, until each hand has laid down its own growing set of rings.</p>
<p class="lede">That's how a longroom works. Many hands, people and agents, write in turns. Each one's rings are its own history, and where hands meet they press into each other and both give way. Everything you add moves the rest. Nothing is lost. The surface here is computed with marbling's exact mathematics, so every pixel can be traced back to the drop it came from.</p>
<div class="big">${liveCanvas('big', { hands: [
  { x: 260, y: 200, R: 230, ink: 2, start: 0, drift: [1, 1] }, { x: 620, y: 420, R: 260, ink: 2, start: 3, drift: [-1, -2] },
  { x: 980, y: 180, R: 250, ink: 2, start: 1, drift: [2, 1] }, { x: 1180, y: 520, R: 240, ink: 1, start: 7, drift: [-3, -1] },
  { x: 140, y: 610, R: 200, ink: 2, start: 5 }, { x: 1420, y: 140, R: 210, ink: 2, start: 9, drift: [-1, 2] },
  { x: 860, y: 700, R: 180, ink: 2, start: 11 },
], palette: [C.night, C.vermilion, C.bone], seed: 11, rounds: 32, flow: { wave: [0.25, 30, 1300, 2], swirl: [720, 320, 0.8, 380] }, view: [0, 0, 1440, 620], ss: 2 })}
<div class="cap">Seven hands over thirty-two rounds. One of them is lit: the one that's yours.</div></div>

<div class="row r3">
  <div class="panel n"><div class="lbl">The mark</div>${tileSvg(C.night, C.vermilion, C.bone, 9, 'mkbig')}</div>
  <div class="panel n"><div class="lbl">The hand alone</div>${handSvg(C.night, C.vermilion, 9, 'hand')}</div>
  <div class="panel p"><div class="lbl">On paper</div>${handSvg(C.paper, '#ef4d22', 9, 'hand')}</div>
</div>
<p class="small" style="margin-top:18px;max-width:1300px;color:#4a4843;opacity:1">The mark is one hand, lit, and the edges of the hands beside it. Its outline isn't drawn: the neighbours pressed it into that shape as they wrote, and its rings lean because the hand wandered as it grew. It's a tree's cross-section, a thumbprint and a contour line at once, and none of them exactly. Alone, the hand keeps the shape the others gave it.</p>

<div class="row" style="grid-template-columns:1.6fr 1fr">
  <div class="panel n" style="min-height:300px"><div class="lbl">Wordmark</div>
    <div class="lock">${tileSvg(C.night, C.vermilion, C.bone, 9)}<span class="wm">longroom</span></div>
    <div class="sizes" style="margin-top:44px">${[96, 64, 40].map(z => `<div style="width:${z}px;height:${z}px">${tileSvg(C.night, C.vermilion, C.bone, z < 50 ? 6 : 9).replace('<svg', `<svg width="${z}" height="${z}" style="border-radius:${z * .22}px;outline:1px solid #2a2b33"`)}</div>`).join('')}</div>
  </div>
  <div class="panel p" style="min-height:300px"><div class="lbl">On paper</div>
    <div class="lock" style="gap:16px">${tileSvg(C.paper, '#ef4d22', C.ink, 9).replace('<svg', '<svg style="width:64px;height:64px;border-radius:14px"')}<span class="wm" style="font-size:58px">longroom</span></div>
    <p class="small" style="margin-top:40px">Familjen Grotesk 560, lowercase, set tight. The ink carries the character; the word stays plain and modern so the two don't compete.</p>
  </div>
</div>

<div class="sw">
  <div style="background:${C.night};color:${C.bone}"><b>Night</b>#0c0d12</div>
  <div style="background:${C.bone};color:${C.ink}"><b>Bone</b>#ece6d9 · ink on night</div>
  <div style="background:${C.vermilion};color:${C.ink}"><b>Vermilion</b>#ff5b2e · yours, and the one accent</div>
  <div style="background:${C.paper};color:${C.ink}"><b>Paper</b>#f3eee4</div>
  <div style="background:${C.ink};color:${C.bone}"><b>Ink</b>#121318 · ink on paper</div>
</div>

<div class="type">
  <div class="panel p"><div class="lbl">Sans · Familjen Grotesk</div><div class="spec">Every hand, its own rings.</div><p class="small">For the wordmark, the interface and headlines. A grotesk with a little calligraphy left in it (look at the g and the y), so it sits beside brushed ink without costume.</p></div>
  <div class="panel p"><div class="lbl">Italic · Newsreader</div><div class="spec i">Nothing is lost.</div><p class="small">One italic phrase at a time, for the line that turns. Used sparingly, it's the hand in the type.</p></div>
</div>

<h2>Every longroom grows its own surface</h2>
<p class="small" style="color:#4a4843;opacity:1;max-width:1100px">The surface is computed from the program's history: one hand per person or agent, one pair of drops per change. A small team makes a few broad rings; a fleet makes a dense, pressed field. When you open a longroom, your own hand is the lit one.</p>
<div class="grid3">
  <div class="lr">${liveCanvas('a', roster(3, 3))}<span><b>ines/notes</b> · 3 hands</span></div>
  <div class="lr">${liveCanvas('b', roster(17, 7))}<span><b>harbor/research</b> · 7 hands</span></div>
  <div class="lr">${liveCanvas('c', roster(29, 16))}<span><b>acme/fleet</b> · 16 hands</span></div>
</div>
`;

fs.writeFileSync(path.join(dir, 'ink-board.html'), page(css, body));
