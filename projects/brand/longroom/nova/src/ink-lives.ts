// Floating ink: how it lives. Ring-prints (each identity's own hand), a log,
// and the app header.
// usage: node ink-lives.ts <out-dir>
import { field, C, type Hand } from './field.ts';
import { rng } from './marble.ts';
import { tile } from './study12.ts';
import { page } from './lib.ts';
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? '.';

// A ring-print: one hand, shaped by a few neighbours, all seeded by the name.
export function print(name: string, ink: string, bg: string, rounds = 7) {
  const r = rng('print/' + name);
  const da = r() * 6.28, drift = 3 + r() * 5;
  const hands: Hand[] = [{ x: 150 - Math.cos(da) * drift * rounds / 2, y: 150 - Math.sin(da) * drift * rounds / 2, R: 90, ink, drift: [Math.cos(da) * drift, Math.sin(da) * drift] }];
  const n = 2 + Math.floor(r() * 3), a0 = r() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = a0 + i * 6.28 / n + (r() - .5) * .9, d = 140 + r() * 30;
    hands.push({ x: 150 + Math.cos(a) * d, y: 150 + Math.sin(a) * d, R: 70 + r() * 35, ink: '#000', start: Math.floor(r() * 3) });
  }
  const s = field('print/' + name, hands, rounds, bg, (s, rr) => s.wave(rr() * 3, 5, 260, rr() * 6), { seg: .8, thin: [.6, 1.15] });
  const own = s.inks.filter(i => i.id === 'h0');
  const xs = own.flatMap(i => i.pts.map(p => p[0])), ys = own.flatMap(i => i.pts.map(p => p[1]));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sz = Math.max(x1 - x0, y1 - y0) * 1.06, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return `<svg viewBox="${(cx - sz / 2).toFixed(1)} ${(cy - sz / 2).toFixed(1)} ${sz.toFixed(1)} ${sz.toFixed(1)}">${s.svg({ only: 'h0' })}</svg>`;
}

const roster: [string, string, boolean][] = [
  ['ines', 'person', true], ['lr-scribe', 'agent', false], ['ari', 'person', false], ['triage-2', 'agent', false],
  ['mo', 'person', false], ['lr-review', 'agent', false], ['build-west', 'agent', false], ['juno', 'person', false],
  ['docs-bot', 'agent', false], ['sam', 'person', false], ['lr-plan', 'agent', false], ['research-4', 'agent', false],
];

const log: [string, string, string, string][] = [
  ['lr-scribe', 'status: round 3 closed; two decisions recorded', 'main', '2 min'],
  ['ines', 'plan: move the release to Thursday, and why', 'project/launch', '9 min'],
  ['triage-2', 'notes: 14 issues read, 3 need a person', 'project/support', '21 min'],
  ['ari', 'decisions: keep the old API until June', 'main', '1 h'],
  ['lr-review', 'review: the migration script, two questions', 'project/data', '2 h'],
];

const ink = (name: string, me = 'ines', bg = C.paper) => print(name, name === me ? '#ef4d22' : C.ink, bg);

const css = `
body{width:1600px;background:#e9e5dc;color:${C.ink};font-family:Familjen;padding:72px 80px 90px}
.kick{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#7b776f;font-weight:500}
h1{font-size:64px;font-weight:540;letter-spacing:-.035em;margin:14px 0 18px}
.lede{font-size:20px;line-height:1.55;max-width:1080px;color:#2c2b2a}
.prints{display:grid;grid-template-columns:repeat(6,1fr);gap:22px;margin-top:40px;background:${C.paper};border-radius:14px;padding:40px 40px 30px}
.pr{display:flex;flex-direction:column;align-items:center;gap:12px;font-size:15px}
.pr svg{width:120px;height:120px}
.pr div{text-align:center;line-height:1.3}.pr small{display:block;color:#8a857c;font-size:13px}
.two{display:grid;grid-template-columns:1.35fr 1fr;gap:28px;margin-top:28px}
.panel{border-radius:14px;padding:30px 34px;background:${C.paper}}
.lbl{font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.6;font-weight:500;margin-bottom:18px}
.row{display:grid;grid-template-columns:34px 1fr auto;gap:16px;align-items:center;padding:13px 0;border-top:1px solid #e2dccf;font-size:16px}
.row:first-of-type{border-top:0}
.row svg{width:34px;height:34px}
.row b{font-weight:600}.row .br{font-size:13px;color:#8a857c;margin-left:8px;font-family:ui-monospace,monospace}
.row .t{font-size:14px;color:#8a857c}
.room{display:flex;align-items:center;gap:-6px;margin-top:6px}
.room svg{width:46px;height:46px;margin-right:-8px;background:${C.paper};border-radius:50%;padding:2px}
.app{margin-top:28px;border-radius:14px;overflow:hidden;background:${C.night};color:${C.bone}}
.bar{display:flex;align-items:center;gap:12px;padding:18px 26px;border-bottom:1px solid #22232b}
.bar svg.t{width:30px;height:30px;border-radius:7px}
.bar .wm{font-size:21px;font-weight:560;letter-spacing:-.02em}
.bar .crumb{color:#8b8a93;font-size:16px}.bar .crumb b{color:${C.bone};font-weight:520}
.bar .me{margin-left:auto;display:flex;gap:10px;align-items:center;font-size:15px;color:#b7b2a8}
.bar .me svg{width:28px;height:28px}
.app .body{display:grid;grid-template-columns:1fr 420px;min-height:300px}
.app .body .l{padding:30px 34px}
.app .body .r{position:relative;border-left:1px solid #22232b}
.app h3{font-size:30px;font-weight:540;letter-spacing:-.02em}
.app p{color:#a7a29a;margin-top:10px;font-size:16px;line-height:1.5;max-width:560px}
.chip{display:inline-flex;gap:8px;align-items:center;margin-top:20px;background:#17181f;border-radius:999px;padding:6px 14px 6px 6px;font-size:14px;color:#cfc9bd}
.chip svg{width:24px;height:24px}
.note{font-size:15px;line-height:1.5;color:#4a4843;max-width:1200px;margin-top:18px}
`;

const tileSvg = (bg: string, lit: string, other: string, rounds = 7, cls = '') => {
  const t = tile('t4', rounds, lit, other, bg);
  return `<svg class="${cls}" viewBox="45 45 210 210"><rect width="300" height="300" fill="${bg}"/>${t.svg()}</svg>`;
};

const body = `
<div class="kick">Longroom · lr-nova · floating ink · how it lives</div>
<h1>Every hand leaves its own print</h1>
<p class="lede">Each person and each agent writes as one hand, and their rings make a print no one else has: the same rules, seeded by their name, pressed into shape by the hands they work beside. The print is their avatar everywhere. People and agents get the same kind of print, because they're peers here. When you're signed in, your own print is the lit one.</p>
<div class="prints">${roster.map(([n, k]) => `<div class="pr">${ink(n)}<div>${n}<small>${k}</small></div></div>`).join('')}</div>
<div class="two">
  <div class="panel"><div class="lbl">The log</div>
    ${log.map(([who, msg, br, t]) => `<div class="row">${ink(who)}<div><b>${who}</b> ${msg}<span class="br">${br}</span></div><span class="t">${t}</span></div>`).join('')}
  </div>
  <div class="panel"><div class="lbl">In the room now</div>
    <div class="room">${['ines', 'lr-scribe', 'ari', 'triage-2', 'lr-review', 'mo', 'build-west'].map(n => ink(n)).join('')}</div>
    <p class="note" style="margin-top:26px">Seven hands writing today. A print is drawn once, from the name, and stays the same; only the lit one changes, with whoever is looking.</p>
    <div class="lbl" style="margin-top:34px">The same print, from 120 to 20 pixels</div>
    <div style="display:flex;gap:18px;align-items:end">${[120, 64, 40, 28, 20].map(z => `<div style="width:${z}px;height:${z}px">${ink('ari')}</div>`).join('')}</div>
  </div>
</div>
<div class="app">
  <div class="bar">${tileSvg(C.night, C.vermilion, C.bone, 7, 't')}<span class="wm">longroom</span><span class="crumb">&nbsp;/&nbsp; harbor &nbsp;/&nbsp; <b>research</b></span>
    <span class="me">ines ${print('ines', C.vermilion, C.night)}</span></div>
  <div class="body"><div class="l"><h3>research</h3><p>The program's record: status, plans, decisions and notes, a branch per project. Seven hands, 1,204 changes since March.</p>
    <span class="chip">${print('lr-scribe', C.bone, C.night)}lr-scribe updated STATUS.md · 2 min</span></div>
    <div class="r"><canvas id="room-surface" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div></div>
</div>
<p class="note">The repository page carries its own surface, computed from its history; the header carries the mark. Familjen Grotesk throughout.</p>
`;

// the surface beside the repository: a small live field
import { liveCanvas } from './ink-hero.ts';
const surface = liveCanvas('room-surface-c', {
  hands: [{ x: 120, y: 90, R: 120, ink: 1, start: 4, drift: [1, 1] }, { x: 330, y: 60, R: 120, ink: 2 }, { x: 290, y: 260, R: 130, ink: 2, start: 2 }, { x: 70, y: 290, R: 110, ink: 2, start: 6 }, { x: 420, y: 200, R: 90, ink: 2, start: 8 }],
  palette: [C.night, C.vermilion, C.bone], seed: 5, rounds: 22, flow: { wave: [0.3, 10, 500, 1] }, view: [0, 0, 420, 330], ss: 3,
});
fs.writeFileSync(path.join(dir, 'ink-lives.html'), page(css, body.replace('<canvas id="room-surface" style="position:absolute;inset:0;width:100%;height:100%"></canvas>', `<div style="position:absolute;inset:0">${surface.replace('<canvas id="room-surface-c">', '<canvas id="room-surface-c" style="width:100%;height:100%;display:block">')}</div>`)));
