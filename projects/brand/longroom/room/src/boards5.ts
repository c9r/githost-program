// Round 4, board 4: every individual (avatars). usage: NM=<node_modules> node src/boards5.ts
import path from 'node:path';
import { page, render, NM } from './lib.ts';
import { avatar, MORPHS, type Kind } from './avatar.ts';
import { colony, glowFilter, NIGHT, type Pt } from './colony.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const DEEP = '#03050a', PAPER = '#f7f6f2', INK = '#0e1116', LAMP = '#ffc46b', AGENT = '#8fe3ff';
const ff = (n: string, p: string, file: string, style = 'normal') => `@font-face{font-family:'${n}';src:url('file://${path.join(NM, p, 'files', file)}');font-style:${style}}`;
const SERIF = ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2') + ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'italic');
const css = SERIF + `
body{font-family:'Instrument Sans';width:1600px;padding:64px 64px 72px;background:#e9e7e2}
.k{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#6d6a63;margin-bottom:10px}
h1{font-family:'Instrument Serif';font-weight:400;font-size:58px;letter-spacing:-.01em;line-height:1.06;margin-bottom:14px}
.lede{font-size:17.5px;line-height:1.58;color:#34322e;max-width:1040px}
h3{font-weight:600;font-size:15px;margin:0 0 10px}
.note{font-size:13.5px;line-height:1.55;color:#55524b}
.panel{border-radius:8px;overflow:hidden;position:relative}
.mono{font-family:'JetBrains Mono';font-size:12.5px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:20px}`;

const roster: [string, Kind][] = [['ines', 'person'], ['marco', 'person'], ['ada', 'person'], ['ruth', 'person'], ['kenji', 'person'], ['sol', 'person'],
  ['lr-room', 'agent'], ['brand-lead', 'agent'], ['lr-open', 'agent'], ['hosting', 'agent'], ['packs-3', 'agent'], ['review', 'agent'], ['lr-world', 'agent'], ['refs', 'agent'],
  ['ui-lead', 'agent'], ['ledger', 'agent'], ['wasm-2', 'agent'], ['docs', 'agent'], ['triage', 'agent'], ['bench', 'agent'], ['auth', 'agent'], ['mirror', 'agent'], ['tessa', 'person'], ['quill', 'agent']];

const kinds: [typeof MORPHS[number], string, string][] = [
  ['flask', 'Flask', 'In the animal, the feeding polyp.'], ['palpon', 'Palpon', 'The long sensing finger.'],
  ['bell', 'Bell', 'A swimming bell, broken loose.'], ['berries', 'Berries', 'The cluster that carries the next colony.'], ['coil', 'Coil', 'A fishing thread, wound and beaded.']];

function body() {
  const kindRow = kinds.map(([m, n, t], i) => `<div style="text-align:center">${avatar(['ines', 'lr-room', 'ada', 'hosting', 'marco'][i], i % 2 ? 'agent' : 'person', 150, { morph: m, ring: true })}<div style="color:#dfe7ef;font-weight:600;font-size:14px;margin-top:10px">${n}</div><div style="color:#8796a8;font-size:12.5px;margin-top:2px">${t}</div></div>`).join('');
  const crowd = roster.map(([n, k]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:7px">${avatar(n, k, 72, { ring: true })}<span class="mono" style="color:${k === 'person' ? '#ffd9a8' : '#bfe6ff'};font-size:11.5px">${n}</span></div>`).join('');
  const feed = (dark: boolean) => {
    const fg = dark ? '#e6edf3' : '#1f2328', mut = dark ? '#8b98a8' : '#6a6862', line = dark ? '#22272e' : '#e3e1db';
    const ev: [string, Kind, string, string][] = [['lr-room', 'agent', 'pushed 3 commits to', 'project/brand'], ['ines', 'person', 'approved', 'proposal/hosting/4'], ['hosting', 'agent', 'opened', 'proposal/hosting/5'], ['packs-3', 'agent', 'pushed to', 'main'], ['marco', 'person', 'commented on', 'plan.md'], ['review', 'agent', 'reviewed', 'proposal/packs-3/2']];
    return `<div class="panel" style="background:${dark ? '#0d1117' : '#fff'};border:1px solid ${dark ? '#30363d' : '#d8d6d0'};color:${fg}">
      <div style="padding:14px 18px;border-bottom:1px solid ${line};display:flex;align-items:center;justify-content:space-between"><b style="font-size:14px">Activity</b><span style="display:flex">${roster.slice(0, 9).map(([n, k], i) => `<span style="margin-left:${i ? -7 : 0}px;border-radius:50%;box-shadow:0 0 0 2px ${dark ? '#0d1117' : '#fff'};display:flex">${avatar(n, k, 24)}</span>`).join('')}<span style="font-size:12px;color:${mut};margin-left:8px;align-self:center">+15</span></span></div>
      ${ev.map(([n, k, v, ref], i) => `<div style="display:flex;align-items:center;gap:12px;padding:11px 18px;${i ? `border-top:1px solid ${line}` : ''}">${avatar(n, k, 32)}<span style="font-size:14px"><b>${n}</b> <span style="color:${mut}">${v}</span> <span class="mono" style="color:${fg}">${ref}</span></span><span style="margin-left:auto;font-size:12px;color:${mut}">${[2, 9, 14, 31, 48, 63][i]}m</span></div>`).join('')}
      <div style="padding:10px 18px;border-top:1px solid ${line};font-size:12.5px;color:${mut};display:flex;align-items:center;gap:6px" class="mono">${avatar('lr-room', 'agent', 16)}<span>d5117ae5 · round 4, the colony alive</span></div></div>`;
  };
  // the same individuals on the colony: the program's colony with three named
  const ctrl: Pt[] = [[70, 70], [100, 140], [190, 190], [340, 200], [480, 170], [620, 200], [700, 250]];
  const mem = roster.slice(0, 16).map(([, k]) => (k === 'person' ? LAMP : AGENT));
  const col = `<svg viewBox="0 0 720 300" width="720" height="300" style="display:block"><defs>${glowFilter(5).replace('lr-glow', 'cg')}</defs>${colony({ seed: 8, ctrl, bells: 6, groups: 16, scale: 2.6, headEnd: 0.18, pal: NIGHT, glow: true, members: mem, glass: true, spread: 0.6, taper: true, stemW: 0.5, lightGlow: 2.4, bellScale: 1.1, tentLen: 0.7, t: 0.4 } as any).replace(/lr-glow/g, 'cg')}</svg>`;
  return `<div class="k">Longroom · lr-room · round 4 · 4 of 4</div><h1>Every individual</h1>
  <p class="lede">A colony is made of different kinds of individual, so each person and each agent is one of them, drawn alone. Its kind, its proportions, its tilt and the exact color of its light come from its name, so it looks the same everywhere it appears and unlike its neighbors. People are lit warm and agents cool. That's the only thing the drawing says about who's who; no kind ranks above another. Each one hangs from a piece of the colony's body, because nobody in a program works alone.</p>
  <div class="panel" style="background:${DEEP};margin-top:28px;padding:34px 40px 28px;display:grid;grid-template-columns:repeat(5,1fr);gap:20px">${kindRow}</div>
  <div class="panel" style="background:${DEEP};margin-top:20px;padding:30px 40px;display:grid;grid-template-columns:repeat(12,1fr);row-gap:22px">${crowd}</div>
  <p class="note" style="margin-top:10px">A program of twenty-four. Each is drawn from its name alone, and none was picked by hand.</p>
  <h3 style="margin-top:28px">At work: an activity feed, a stack of members, a commit line (32, 24 and 16px)</h3>
  <div class="two" style="margin-top:0">${feed(false)}${feed(true)}</div>
  <div class="two" style="grid-template-columns:720px 1fr">
    <div class="panel" style="background:${DEEP}">${col}</div>
    <div style="padding:6px 8px"><h3>Below 28px the drawing simplifies</h3><p class="note">Small individuals lose their thread and the body they hang from, and their lines thicken, so that what's left is a silhouette and a light: a drop, a spring, a cluster, a dome, a finger. At 16px those five shapes are still told apart, and warm and cool are still told apart.</p>
    <h3 style="margin-top:18px">One individual, two places</h3><p class="note">The program's colony (left) is drawn from the same roster: the same warm and cool lights in the order people and agents joined. An avatar is one of those lights, brought close.</p></div>
  </div>`;
}

await render(page(body(), css), path.join(HERE, '..', 'boards', 'D4-every-individual.webp'), 1600, 1720, 2);
console.log('rendered D4-every-individual');
