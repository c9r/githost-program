// First look: each direction in the header, at 20px beside "githost" and a person's critter, day and night.
// usage: NM=<node_modules> node mark/lr-room/src/explore.ts
import path from 'node:path';
import { page, render } from '../../../longroom/room/src/lib.ts';
import { individual } from '../../../longroom/room/kit/colony.ts';
import { swoop, curl3, svg, GROUND, type Ground } from './marks.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const DIRS: [string, (g: Ground | 'ink', o?: any) => string][] = [
  ['H2 as sent (the float drops out small)', (g, o) => swoop(g, o)],
  ['H3 the float grown to a head, a hollow lit core', (g, o) => curl3(g, o)],
];
const header = (g: Ground, m: (g: Ground | 'ink') => string, one = false) => {
  const c = GROUND[g];
  return `<div style="height:52px;display:flex;align-items:center;gap:20px;padding:0 18px;background:${c.paper};border:1px solid ${g === 'day' ? '#e7e4de' : '#36312b'};border-radius:8px;color:${c.ink}">
  <span style="display:flex;align-items:center;gap:8px">${svg(one ? m('ink') : m(g), 20, c.ink)}<span style="font:600 18px 'Red Hat Text';letter-spacing:-.01em">githost</span></span>
  ${['Overview', 'Repositories', 'Agents'].map((s, i) => `<span style="font:${i ? 400 : 600} 14px 'Red Hat Text';${i ? `opacity:.7` : ''}">${s}</span>`).join('')}
  <span style="margin-left:auto">${individual('ines', 'person', g, 26, { ground: 'none', tint: true })}</span></div>`;
};
const tab = (g: Ground, m: (g: Ground | 'ink', o?: any) => string) => `<div style="display:flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:8px 8px 0 0;background:${g === 'day' ? '#ffffff' : '#35363a'};color:${g === 'day' ? '#1f1f1f' : '#e8eaed'};font:12px system-ui;width:220px">${svg((m as any)(g, { small: true }) ?? m(g), 16)}<span>Overview · githost</span></div>`;
const row = ([name, m]: [string, (g: Ground | 'ink') => string]) => `<div style="margin-bottom:26px"><div style="font:600 15px 'Red Hat Text';margin-bottom:8px">${name}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${header('day', m)}${header('night', m)}${header('day', m, true)}${header('night', m, true)}</div>
  <div style="display:flex;gap:14px;align-items:center;margin-top:10px">${tab('day', m)}${tab('night', m)}
  ${[64, 128].map((s) => `<div style="background:${GROUND.day.paper};padding:8px;border-radius:10px">${svg(m('day'), s)}</div><div style="background:${GROUND.night.paper};padding:8px;border-radius:10px">${svg(m('night'), s)}</div>`).join('')}
  <div style="padding:8px">${svg(m('ink'), 64, '#1f2328')}</div></div></div>`;
await render(page(DIRS.map(row).join(''), `body{width:1400px;padding:40px;background:#e9e7e2;font-family:'Red Hat Text'}`), path.join(HERE, '..', 'explore-7.webp'), 1400, 780, 2);
console.log('rendered explore-7');
