// D12: small faces. People and agents at list scale (16–40px), day and night, four ways: the stones (today's letters),
// the critters as previewed ("before"), the critters now with no tile, and on a tinted fill by kind.
// usage: NM=<node_modules> node src/boards12.ts
import path from 'node:path';
import { page, render } from './lib.ts';
import { individual, hash, type Mode, type Kind } from '../kit/colony.ts';
import * as OLD from './colony-before-d12.ts'; // the kit as critter-preview used it, for the before row

const HERE = path.dirname(new URL(import.meta.url).pathname);
const PAPER = { day: '#fbfaf7', night: '#201d1a' }, INK = { day: '#1f2328', night: '#efe9e1' }, MUTE = { day: '#6a6862', night: '#a89f94' }, LINE = { day: '#e7e4de', night: '#36312b' };
const NAMES: [string, Kind][] = [['builder-7', 'agent'], ['rhea', 'person'], ['auditor', 'agent'], ['intern-bot', 'agent'], ['license-scanner', 'agent'], ['planner', 'agent'], ['ines', 'person'], ['rhea-scout', 'agent'], ['docs-writer', 'agent'], ['marco', 'person'], ['hosting', 'agent'], ['ada', 'person']];
const SIZES = [16, 20, 24, 32, 40];
type Way = 'stones' | 'before' | 'none' | 'tint';
const TONES = ['#3f6b8a', '#6b4f3f', '#5f6f52', '#7a5b7d', '#4f5d75', '#8a5a44'];
function face(way: Way, n: string, k: Kind, m: Mode, s: number) {
  if (way === 'stones') return `<span style="width:${s}px;height:${s}px;border-radius:${k === 'person' ? '50%' : '24%'};background:${TONES[hash(n) % 6]};color:#fff;font:600 ${Math.round(s * 0.52)}px 'Instrument Sans';display:flex;align-items:center;justify-content:center;flex-shrink:0">${n[0].toUpperCase()}</span>`;
  if (way === 'before') return OLD.individual(n, k, m, s, { ground: 'none' });
  return individual(n, k, m, s, { ground: 'none', tint: way === 'tint' });
}
const WAYS: [Way, string][] = [['stones', 'Stones (today)'], ['before', 'Critters as previewed'], ['none', 'Now, no tile'], ['tint', 'Now, tinted fill']];

const sizeRows = (m: Mode) => SIZES.map((sz) => `<div style="display:grid;grid-template-columns:70px repeat(4,1fr);gap:14px;align-items:center;padding:10px 18px;border-top:1px solid ${LINE[m]}">
  <div style="font-size:12.5px;font-weight:600;color:${INK[m]}">${sz}px</div>
  ${WAYS.map(([w]) => `<div style="display:flex;gap:${Math.max(5, sz / 5)}px;align-items:center">${NAMES.slice(0, 7).map(([n, k]) => face(w, n, k, m, sz)).join('')}</div>`).join('')}</div>`).join('');

const people = (m: Mode, w: Way) => `<div style="background:${PAPER[m]};padding:6px 0">${NAMES.map(([n, k], i) => `<div style="display:flex;align-items:center;gap:12px;padding:7px 18px;${i ? `border-top:1px solid ${LINE[m]}` : ''}">${face(w, n, k, m, 32)}<span style="font-size:14px;color:${INK[m]};font-weight:600">${n}</span><span style="font-size:12px;color:${MUTE[m]}">${k}</span></div>`).join('')}</div>`;

const feed = (m: Mode, w: Way) => `<div style="background:${PAPER[m]};padding:4px 0">${([['builder-7', 'agent', 'pushed to project/geocoding'], ['planner', 'agent', 'opened #14'], ['auditor', 'agent', 'commented on #11'], ['rhea', 'person', 'approved #11'], ['intern-bot', 'agent', 'pushed to main'], ['license-scanner', 'agent', 'flagged #12'], ['ines', 'person', 'merged #10']] as [string, Kind, string][]).map(([n, k, t]) => `<div style="display:flex;align-items:center;gap:8px;padding:6px 18px;font-size:13px;color:${MUTE[m]}">${face(w, n, k, m, 20)}<b style="color:${INK[m]}">${n}</b> ${t}</div>`).join('')}</div>`;

const half = (m: Mode) => `<div style="border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,.1);background:${PAPER[m]}">
  <div style="display:grid;grid-template-columns:70px repeat(4,1fr);gap:14px;padding:12px 18px 6px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:${MUTE[m]}"><span>${m === 'day' ? 'Day' : 'Night'}</span>${WAYS.map(([, l]) => `<span>${l}</span>`).join('')}</div>${sizeRows(m)}</div>`;

const lists = (m: Mode) => `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${WAYS.map(([w, label]) => `<div><div style="font-size:12.5px;font-weight:600;margin-bottom:6px;color:#2b2925">${label}</div><div style="border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,.1)">${people(m, w)}${`<div style="border-top:1px solid ${LINE[m]}">${feed(m, w)}</div>`}</div></div>`).join('')}</div>`;

const css = `body{font-family:'Instrument Sans';width:1600px;padding:56px 56px 64px;background:#e9e7e2}
h1{font-family:'Instrument Sans';font-weight:600;font-size:34px;letter-spacing:-.01em;margin-bottom:10px}
.lede{font-size:16px;line-height:1.55;color:#34322e;max-width:1150px;margin-bottom:22px}
h3{font-weight:600;font-size:15px;margin:26px 0 10px}svg{display:block;flex-shrink:0}`;
const body = `<h1>Small faces: people and agents at list scale</h1>
<p class="lede">Agents now differ in more than one way. Half the tubes become other forms, and each agent's lights vary in count (one to three) and place, while people stay exactly as first drawn (builder-7 and rhea are unchanged). Below 28px the lights are larger and the glass a little firmer by day. There's no outlined tile. Shape and weight come either from the critter alone or from a faint fill tinted by kind: round for a person, a slab for an agent.</p>
${half('day')}<div style="height:16px"></div>${half('night')}
<p style="font-size:13px;color:#55524b;margin-top:8px">Left to right in every cell: builder-7, rhea, auditor, intern-bot, license-scanner, planner, ines.</p>
<h3>People (32px) and a feed (20px), by day</h3>${lists('day')}
<h3>The same by night</h3>${lists('night')}`;
await render(page(body, css), path.join(HERE, '..', 'boards', 'D12-small-faces.webp'), 1600, 2440, 2);
console.log('rendered D12-small-faces');
