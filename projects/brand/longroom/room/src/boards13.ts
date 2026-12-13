// DECLINED: the owner read this day weight as heavier lines; it is reverted in the kit. Kept as the record of round 12.
// D13: day weight from the critter itself. People (32px) and a feed (20px) on warm paper, by day: the stones, the critters
// before, after, and after on a night-faint ground. Nights are unchanged and not shown.
// usage: NM=<node_modules> node src/boards13.ts
import path from 'node:path';
import { page, render } from './lib.ts';
import { individual, hash, type Kind } from '../kit/colony.ts';
import * as OLD from './colony-d13-before.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const PAPER = '#fbfaf7', INK = '#1f2328', MUTE = '#6a6862', LINE = '#e7e4de';
const NAMES: [string, Kind][] = [['builder-7', 'agent'], ['rhea', 'person'], ['auditor', 'agent'], ['intern-bot', 'agent'], ['license-scanner', 'agent'], ['planner', 'agent'], ['ines', 'person'], ['rhea-scout', 'agent'], ['docs-writer', 'agent'], ['marco', 'person'], ['hosting', 'agent'], ['ada', 'person']];
type Way = 'stones' | 'before' | 'after' | 'faint';
const TONES = ['#3f6b8a', '#6b4f3f', '#5f6f52', '#7a5b7d', '#4f5d75', '#8a5a44'];
const face = (w: Way, n: string, k: Kind, s: number) =>
  w === 'stones' ? `<span style="width:${s}px;height:${s}px;border-radius:${k === 'person' ? '50%' : '24%'};background:${TONES[hash(n) % 6]};color:#fff;font:600 ${Math.round(s * 0.52)}px 'Red Hat Text';display:flex;align-items:center;justify-content:center;flex-shrink:0">${n[0].toUpperCase()}</span>`
  : w === 'before' ? OLD.individual(n, k, 'day', s, { ground: 'none' }) : individual(n, k, 'day', s, { ground: 'none', tint: w === 'faint' });
const WAYS: [Way, string][] = [['stones', 'Stones (today)'], ['before', 'Critters before'], ['after', 'After, no ground'], ['faint', 'After, night-faint ground']];
const list = (w: Way) => NAMES.map(([n, k], i) => `<div style="display:flex;align-items:center;gap:12px;padding:7px 16px;${i ? `border-top:1px solid ${LINE}` : ''}">${face(w, n, k, 32)}<span style="font:600 14px 'Red Hat Text';color:${INK}">${n}</span><span style="font-size:12px;color:${MUTE}">${k}</span></div>`).join('');
const feed = (w: Way) => ([['builder-7', 'agent', 'pushed to project/geocoding'], ['planner', 'agent', 'opened #14'], ['auditor', 'agent', 'commented on #11'], ['rhea', 'person', 'approved #11'], ['intern-bot', 'agent', 'pushed to main'], ['license-scanner', 'agent', 'flagged #12'], ['ines', 'person', 'merged #10']] as [string, Kind, string][]).map(([n, k, t]) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 16px;font:13px 'Red Hat Text';color:${MUTE}">${face(w, n, k, 20)}<b style="color:${INK}">${n}</b> ${t}</div>`).join('');
const strip = (w: Way) => [16, 24].map((s) => `<div style="display:flex;gap:${s / 4}px;padding:8px 14px;border-top:1px solid ${LINE}">${NAMES.slice(0, s > 20 ? 10 : 12).map(([n, k]) => face(w, n, k, s)).join('')}</div>`).join('');
const body = `<h1>By day, the weight is in the critter</h1>
<p class="lede">No ground stronger than the night's. At 32px and under, by day, the critter carries itself: a firmer, darker hairline rim, a little more tone in the glass, larger and brighter lights. Every line keeps its weight, so nothing turns stalky. Nights and every size from 40px up are unchanged.</p>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${WAYS.map(([w, l]) => `<div><div class="cap">${l}</div><div class="card">${list(w)}<div style="border-top:1px solid ${LINE};padding:4px 0">${feed(w)}</div>${strip(w)}</div></div>`).join('')}</div>`;
const css = `body{font-family:'Red Hat Text';width:1600px;padding:50px 56px;background:#e9e7e2}
h1{font-weight:600;font-size:30px;margin-bottom:8px}.lede{font-size:15.5px;line-height:1.55;color:#34322e;max-width:1150px;margin-bottom:20px}
.cap{font-size:13px;font-weight:600;margin-bottom:6px;color:#2b2925}.card{background:${PAPER};border:1px solid rgba(0,0,0,.1);border-radius:10px;overflow:hidden}svg{display:block;flex-shrink:0}`;
await render(page(body, css), path.join(HERE, '..', 'boards', 'D13-day-weight.webp'), 1600, 1140, 2);
console.log('rendered D13-day-weight');
