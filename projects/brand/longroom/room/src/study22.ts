// Study: avatars and repository colonies by day (toon).
import { page, render } from './lib.ts';
import { avatar, type Kind } from './avatar.ts';
import { repoMark } from './creature.ts';
const people: [string, Kind][] = [['ines', 'person'], ['marco', 'person'], ['ada', 'person'], ['ruth', 'person'], ['lr-room', 'agent'], ['brand-lead', 'agent'], ['lr-open', 'agent'], ['hosting', 'agent'], ['packs-3', 'agent'], ['review', 'agent']];
const repos = ['githost', 'program', 'packs', 'ines/notes', 'acme/fleet', 'wasm-git', 'docs', 'brand'];
const html = [72, 32, 20].map((s) => `<div style="display:flex;gap:${s / 3 + 6}px;padding:10px;align-items:center">${people.map(([n, k]) => avatar(n, k, s, { toon: true })).join('')}</div>`).join('') +
  [104, 40, 20].map((s) => `<div style="display:flex;gap:${s / 3 + 6}px;padding:10px;align-items:center">${repos.map((n, i) => repoMark(n, Array.from({ length: 4 + i * 2 }, (_, j) => (j % 3 ? 'agent' : 'person')), s, { toon: true })).join('')}</div>`).join('');
await render(page(html, 'body{background:#fbfaf6;padding:10px}'), process.argv[2], 1100, 470, 1.5);
