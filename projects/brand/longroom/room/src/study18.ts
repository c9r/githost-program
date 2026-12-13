// Study: a colony for every repository, a bloom for every organization.
import { page, render } from './lib.ts';
import { repoMark, orgMark, type Member } from './creature.ts';
const repos = ['githost', 'program', 'packs', 'ines/notes', 'acme/fleet', 'wasm-git', 'docs', 'brand', 'ledger', 'mirror', 'bench', 'auth'];
const ros = (n: number, p: number): Member[] => Array.from({ length: n }, (_, i) => (i % p === 0 ? 'person' : 'agent'));
const row = (s: number) => `<div style="display:flex;gap:${s / 4 + 6}px;padding:12px;align-items:center">${repos.map((n, i) => repoMark(n, ros(4 + i * 2, 3), s)).join('')}</div>`;
const orgs = `<div style="display:flex;gap:30px;padding:12px">${['acme', 'githost', 'ines', 'northwind', 'tidal', 'kelp'].map((n, i) => orgMark(n, 3 + i, 140)).join('')}${['acme', 'githost', 'ines'].map((n, i) => orgMark(n, 3 + i, 32)).join('')}</div>`;
await render(page(row(120) + row(48) + row(24) + orgs, 'body{padding:10px;background:#03050a}'), process.argv[2], 1960, 520, 1.5);
