// Gathered light: the front page, day and night.
// usage: node cau-hero.ts <out-dir>   (LIVE=1 to make it move)
import { page } from './lib.ts';
import { causticCanvas } from './caustic-study1.ts';
import { cupGlow } from './cup-study1.ts';
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? '.';
const W = 1600, H = 900;
const live = process.env.LIVE === '1';

export const L = {
  day: { floor: '#8fcbd0', shade: '#2d7a8c', light: '#fffbec', ink: '#0d2a33', soft: '#2c5560', tile: '#0f3c49', accent: '#ffcf5a' },
  night: { floor: '#17222d', shade: '#06080c', light: '#f6efdf', ink: '#f2ede2', soft: '#a9b3b8', tile: '#0b0d12', accent: '#ffcf5a' },
};

export const WAVES = 'sea(13,9,640,0.9,0.4)';

export function mark(id: string, mode: 'day' | 'night', size = 34) {
  const c = L[mode];
  return `<span class="mk" style="width:${size}px;height:${size}px;display:inline-block;border-radius:${size * .24}px;overflow:hidden;background:${c.tile}">${cupGlow(id, { n: 2600, ang: 0, bounces: 1, bg: c.tile, light: '#ffd9a0', alpha: .07, inc: .12, pad: .2, lw: 1 }, 4)}</span>`;
}

function hero(mode: 'day' | 'night') {
  const c = L[mode];
  const css = `
  body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${c.floor};color:${c.ink};font-family:"Instrument Sans"}
  #sea{position:absolute;inset:0;width:${W}px;height:${H}px}
  .mk canvas{width:100%;height:100%;display:block}
  header{position:absolute;top:34px;left:72px;right:72px;display:flex;align-items:center;gap:13px}
  .wm{font-family:Newsreader;font-size:30px;font-weight:420;letter-spacing:-.01em;font-variation-settings:"opsz" 48}
  nav{margin-left:auto;display:flex;gap:34px;font-size:16px;font-weight:500}
  main{position:absolute;left:72px;top:205px;width:760px}
  .eb{font-size:15px;font-weight:560;letter-spacing:.01em;color:${c.soft};margin-bottom:26px}
  h1{font-family:Newsreader;font-weight:330;font-size:86px;line-height:.98;letter-spacing:-.025em;font-variation-settings:"opsz" 72}
  p{margin-top:30px;font-size:20px;line-height:1.5;color:${c.soft};width:540px;font-weight:450}
  .cta{margin-top:40px;display:flex;gap:26px;align-items:center}
  .b{background:${c.ink};color:${mode === 'day' ? '#f4fbfa' : '#0b0d12'};padding:15px 24px;border-radius:999px;font-size:17px;font-weight:560}
  .l{font-size:17px;font-weight:560;border-bottom:1.5px solid currentColor;padding-bottom:3px}`;
  const sea = causticCanvas('sea', { depth: 560, floor: c.floor, shade: c.shade, light: c.light, gain: 1.3, density: live ? 2 : 4, calm: [0.42, 0.25], live, speed: .35, t: 3 }, WAVES, live ? 1 : 2);
  const body = `${sea}
  <header>${mark('mk', mode)}<span class="wm">Longroom</span><nav><span>Docs</span><span>Programs</span><span>Pricing</span><span>Sign in</span></nav></header>
  <main><div class="eb">The source of truth for agent programs</div>
  <h1>Every agent has a window. Longroom is the room.</h1>
  <p>Plans, status and decisions in plain git, where people and agents work side by side, and every change carries the name of whoever made it.</p>
  <div class="cta"><span class="b">Create a longroom</span><span class="l">Read the docs</span></div></main>`;
  return page(css, body);
}

if (import.meta.main) for (const m of ['day', 'night'] as const) fs.writeFileSync(path.join(dir, `cau-hero-${m}.html`), hero(m));
