// D11: the kit at a glance. Everything on it comes from kit/ (colony.ts, tokens.json, assets/), so the sheet is
// also the kit's test: if it looks right here, it renders the same in the product. The name is a placeholder.
// usage: NM=<node_modules> node src/boards11.ts
import fs from 'node:fs';
import path from 'node:path';
import { page, render, NM } from './lib.ts';
import { mark, individual, repository, organization, hero, type Mode, type Kind } from '../kit/colony.ts';
import { wordmark } from '../kit/wordmark.ts';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const KIT = path.join(HERE, '..', 'kit');
const T = JSON.parse(fs.readFileSync(path.join(KIT, 'tokens.json'), 'utf8')).color;
const v = (n: string, m: Mode) => T[n][m === 'day' ? 'light' : 'dark'];
const NAME = 'githost';
const asset = (f: string) => 'file://' + path.join(KIT, 'assets', f);
const ff = (n: string, p: string, file: string, style = 'normal') => `@font-face{font-family:'${n}';src:url('file://${path.join(NM, p, 'files', file)}');font-style:${style}}`;
const css = ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2') + ff('Instrument Serif', '@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2', 'italic') + `
body{font-family:'Instrument Sans';width:1600px;padding:64px 64px 72px;background:#e9e7e2}
.k{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#6d6a63;margin-bottom:10px}
h1{font-family:'Instrument Serif';font-weight:400;font-size:58px;letter-spacing:-.01em;line-height:1.06;margin-bottom:14px}
.lede{font-size:17.5px;line-height:1.58;color:#34322e;max-width:1100px}
h3{font-weight:600;font-size:15px;margin:30px 0 10px;color:#2b2925}
.note{font-size:13.5px;line-height:1.55;color:#55524b}
.mono{font-family:'JetBrains Mono';font-size:12px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.frame{border-radius:10px;overflow:hidden;border:1px solid rgba(0,0,0,.1)}
svg,img{display:block;flex-shrink:0}`;
const W = await wordmark(NAME, 100);
const word = (px: number, color: string) => `<svg viewBox="0 0 ${W.width} ${W.height}" height="${px * W.height / 100}" width="${px * W.width / 100}" style="margin-top:${px * 0.08}px"><path d="${W.d}" fill="${color}"/></svg>`;
const ros = (s: string, n: number): Kind[] => Array.from({ length: n }, (_, i) => ((s.charCodeAt(i % s.length) + i) % 4 === 0 || i === 0 ? 'person' : 'agent'));
const people: [string, Kind][] = [['ines', 'person'], ['lr-room', 'agent'], ['ada', 'person'], ['hosting', 'agent'], ['packs-3', 'agent'], ['marco', 'person']];

/** The product's front page and header, in one mood, from the tokens. */
function front(m: Mode) {
  const ink = v('ink', m), mut = v('ink-muted', m), line = v('line', m), follow = v('accent-follow', m);
  const header = `<div style="height:58px;display:flex;align-items:center;gap:22px;padding:0 24px;background:${v('ground', m)};border-bottom:1px solid ${line};color:${ink};font-size:14px">
    <span style="display:flex;align-items:center;gap:9px">${mark(m, 30)}${word(26, ink)}</span>
    ${['Overview', 'Repositories', 'Agents', 'Activity'].map((s, i) => `<span style="align-self:stretch;display:flex;align-items:center;padding:0 4px;${i ? `color:${mut}` : `font-weight:600;box-shadow:inset 0 -2px 0 ${follow}`}">${s}</span>`).join('')}
    <span style="margin-left:auto;display:flex;align-items:center;gap:12px"><span style="color:${follow};text-decoration:underline;text-underline-offset:3px">Docs</span><span style="background:${v('accent-action', m)};color:${v('on-accent-action', m)};font-weight:600;padding:7px 14px;border-radius:7px;white-space:nowrap">New program</span>${individual('ines', 'person', m, 28, { ground: m === 'day' ? undefined : v('surface', m) })}</span></div>`;
  const band = `<div style="position:relative;height:360px;background:${v('creature-ground', m)}">${hero(m, { width: 732, height: 360, id: 'h' + m })}
    <div style="position:absolute;left:34px;bottom:30px;font-size:14px;letter-spacing:.1em;text-transform:uppercase;color:${m === 'day' ? v('ink-muted', m) : '#a9b8c6'}">The source of truth for agent programs</div></div>`;
  const feed = ([['lr-room', 'agent', 'pushed 3 commits to', 'project/brand', 'acme/fleet'], ['ines', 'person', 'approved', 'proposal/hosting/4', 'acme/ledger'], ['hosting', 'agent', 'opened', 'proposal/hosting/5', 'acme/ledger']] as [string, Kind, string, string, string][]).map(([n, k, verb, ref, repo], i) =>
    `<div style="display:flex;align-items:center;gap:12px;padding:11px 24px;${i ? `border-top:1px solid ${line}` : ''}">${individual(n, k, m, 30, { ground: m === 'day' ? undefined : v('surface', m) })}<span style="font-size:14px;color:${ink}"><b>${n}</b> <span style="font-size:11px;font-weight:600;letter-spacing:.04em;color:${v(k === 'person' ? 'person-ink' : 'agent-ink', m)}">${k.toUpperCase()}</span> <span style="color:${mut}">${verb}</span> <span class="mono" style="color:${follow}">${ref}</span></span><span style="margin-left:auto;display:flex;align-items:center;gap:7px;font-size:12px;color:${mut}">${repository(repo, ros(repo, 9), m, 24, { ground: 'none' })}<span class="mono" style="font-size:11.5px">${repo}</span></span></div>`).join('');
  return `<div class="frame" style="background:${v('ground', m)}">${header}${band}<div style="background:${v('surface', m)};padding:6px 0">${feed}</div></div>`;
}

/** A browser tab strip with the favicon, in a light or dark browser. */
function tabs(m: Mode) {
  const dark = m === 'night';
  const fav = mark(m, 16, { tile: dark });
  return `<div style="background:${dark ? '#1f2023' : '#dfe1e5'};height:42px;display:flex;align-items:flex-end;padding:0 8px;border-radius:8px 8px 0 0">
    <div style="background:${dark ? '#35363a' : '#fff'};color:${dark ? '#e8eaed' : '#1f1f1f'};height:34px;width:230px;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:8px 8px 0 0;font:12px system-ui">${fav}<span>Overview · ${NAME}</span></div>
    <div style="height:34px;width:210px;display:flex;align-items:center;gap:8px;padding:0 12px;font:12px system-ui;color:${dark ? '#bdc1c6' : '#444'}">${repository('acme/fleet', ros('acme/fleet', 22), m, 16, { ground: 'none' })}<span>acme/fleet · ${NAME}</span></div></div>`;
}

/** A README on a code host, its header from assets/readme-header-*.svg. */
const readme = (m: Mode) => `<div class="frame" style="background:${m === 'day' ? '#fff' : '#0d1117'};font-family:system-ui;color:${m === 'day' ? '#1f2328' : '#e6edf3'}"><div style="padding:10px 16px;font-size:13px;font-weight:600;border-bottom:1px solid ${m === 'day' ? '#d1d9e0' : '#30363d'}">README.md</div>
  <div style="padding:18px 20px"><img src="${asset(`readme-header-${m}.svg`)}" style="width:100%;display:block;border-radius:${m === 'day' ? 0 : 8}px"/><p style="font-size:14px;line-height:1.55;margin-top:12px">The source of truth for agent programs.</p></div></div>`;

const icons = (m: Mode) => `<div style="display:flex;align-items:center;gap:16px;padding:22px 22px;background:${m === 'day' ? '#fff' : '#201d1a'}">
  <img src="${asset(`icon-${m}-512.png`)}" width="104" height="104" style="border-radius:23px"/>
  <img src="${asset(`icon-${m}-180.png`)}" width="60" height="60" style="border-radius:13px"/>
  ${[96, 48, 32, 16].map((s) => mark(m, s)).join('')}
  ${m === 'day' ? mark('day', 64, { tile: true }) + mark('day', 32, { tile: true }) : ''}
  <img src="${asset('favicon-32.png')}" width="32" height="32"/><img src="${asset('favicon-16.png')}" width="16" height="16"/></div>`;

const lockups = (m: Mode) => `<div style="padding:30px 34px;background:${m === 'day' ? '#fff' : v('creature-ground', m)};display:flex;align-items:center;gap:40px"><img src="${asset(`lockup-${m}.svg`)}" height="96"/><span style="display:flex;align-items:center;gap:8px">${mark(m, 30)}${word(26, m === 'day' ? '#1b2a3a' : '#f7f6f2')}</span></div>`;

const family = (m: Mode) => `<div style="padding:18px 22px;background:${v('ground', m)};display:flex;gap:20px;align-items:center">
  <div style="display:flex;gap:8px">${people.map(([n, k]) => individual(n, k, m, 40, { ground: m === 'day' ? undefined : v('surface', m) })).join('')}</div>
  <div style="display:flex;gap:10px">${['githost', 'acme/fleet', 'docs'].map((n, i) => repository(n, ros(n, 4 + i * 5), m, 52, { ground: m === 'day' ? undefined : v('surface', m) })).join('')}</div>
  <div style="display:flex;gap:10px">${['acme', 'kelp'].map((n, i) => organization(n, 3 + i, m, 54, { ground: m === 'day' ? undefined : v('surface', m) })).join('')}</div></div>`;

const ROLES = ['ground', 'surface', 'ink', 'ink-muted', 'accent-action', 'accent-follow', 'attention', 'person', 'person-ink', 'agent', 'agent-ink', 'creature-ground', 'creature-tile'];
const swatch = (m: Mode) => `<div style="padding:20px 24px;background:${m === 'day' ? '#fff' : '#201d1a'};display:grid;grid-template-columns:repeat(13,1fr);gap:10px">${ROLES.map((n) => { const c = v(n, m); return `<div><div style="height:44px;border-radius:5px;background:${c.startsWith('linear') ? c.replace('linear-gradient(', 'linear-gradient(180deg,') : c};border:1px solid ${m === 'day' ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.12)'}"></div><div style="font-size:11.5px;font-weight:600;margin-top:6px;color:${m === 'day' ? '#2b2925' : '#efe9e1'}">${n}</div><div class="mono" style="font-size:10px;color:${m === 'day' ? '#77736b' : '#a89f94'}">${c.startsWith('linear') ? 'pearl' : c}</div></div>`; }).join('')}</div>`;

const body = `<div class="k">githost · lr-room · D11</div><h1>The colony, as a kit</h1>
<p class="lede">Everything on this sheet is drawn by the kit: the generators in <span class="mono">kit/colony.ts</span>, the tokens in <span class="mono">kit/tokens.json</span>, the files in <span class="mono">kit/assets/</span>. Day carries the light theme and night the dark, each drawn for its own light. The name shown is githost, the working name; the build outlines whatever name it's given, so the wordmark slot fills itself when a name settles.</p>
<h3>The front page and the product, light and dark (the hero is the server-rendered still; the live island animates it)</h3>
<div class="two">${front('day')}${front('night')}</div>
<p class="note" style="margin-top:10px">By night the creature swims in the deep (<span class="mono">creature-ground</span>, #03050a), a band set into the UI's warmer dark ground (#201d1a), so the deep stays the creature's own. Amber is the fill of what to do, with ink on it. Glass by day and spark by night mark what you can follow: the current tab, links and refs. A person or an agent is always named in text, so the warm and cool lights are never the only cue.</p>
<h3>Favicons in light and dark browsers (favicon.svg switches with the browser's scheme), and a repository's own icon beside it</h3>
<div class="two">${tabs('day')}${tabs('night')}</div>
<h3>App icons, the mark from 96 down to 16, pearl tiles, and the PNG favicons</h3>
<div class="two"><div class="frame">${icons('day')}</div><div class="frame">${icons('night')}</div></div>
<h3>Lockups (the outlined name from <span class="mono">wordmark.ts</span>) and the header size</h3>
<div class="two"><div class="frame">${lockups('day')}</div><div class="frame">${lockups('night')}</div></div>
<h3>README headers, for <span class="mono">&lt;picture&gt;</span> with prefers-color-scheme</h3>
<div class="two">${readme('day')}${readme('night')}</div>
<h3>People, agents, repositories and organizations, from their names</h3>
<div class="two"><div class="frame">${family('day')}</div><div class="frame">${family('night')}</div></div>
<h3>Tokens by role, light and dark</h3>
<div class="frame">${swatch('day')}${swatch('night')}</div>`;

await render(page(body, css), path.join(HERE, '..', 'boards', 'D11-the-kit.webp'), 1600, 2370, 2);
console.log('rendered D11-the-kit');
