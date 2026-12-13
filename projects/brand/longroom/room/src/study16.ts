// Study: avatars, one individual each, at 96/48/32/24/16, on deep and on paper.
import { page, render } from './lib.ts';
import { avatar, type Kind } from './avatar.ts';
const people: [string, Kind][] = [['ines', 'person'], ['marco', 'person'], ['ada', 'person'], ['ruth', 'person'], ['kenji', 'person'], ['lr-room', 'agent'], ['brand-lead', 'agent'], ['lr-open', 'agent'], ['hosting', 'agent'], ['packs-3', 'agent'], ['review-bot', 'agent'], ['lr-world', 'agent']];
const row = (s: number, bg: string) => `<div style="display:flex;gap:${Math.max(8, s / 4)}px;padding:14px;background:${bg};align-items:center">${people.map(([n, k]) => avatar(n, k, s, { ring: true })).join('')}</div>`;
await render(page([96, 48, 32].map((s) => row(s, '#03050a')).join('') + [48, 24, 16].map((s) => row(s, '#f7f6f2')).join(''), 'body{padding:10px}'), process.argv[2], 1500, 600, 2);
