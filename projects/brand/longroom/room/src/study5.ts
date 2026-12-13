// Working study: the field and a set of avatars at 48/32/20.
import { fieldDefs, avatar, FW, FH, roomField, type Who } from './field.ts';
import { page, render } from './lib.ts';
const out = process.argv[2];
const people: Who[] = ['ines', 'marcus', 'ada', 'tomas', 'priya', 'jun'].map((name) => ({ name, kind: 'person' }));
const agents: Who[] = ['builder-7', 'reviewer-2', 'lr-room', 'scribe', 'plat-git', 'deploy-bot'].map((name) => ({ name, kind: 'agent' }));
const all = [...people, ...agents];
const html = page(`${fieldDefs()}<svg viewBox="0 0 ${FW} ${FH}" width="1760">${roomField()}</svg>
<div class="row">${all.map((w) => `<div>${avatar(w, 64)}${avatar(w, 32)}${avatar(w, 20)}<small>${w.name}</small></div>`).join('')}</div>
<div class="row dark">${all.map((w) => `<div>${avatar(w, 64, 'd')}${avatar(w, 32, 'd')}${avatar(w, 20, 'd')}</div>`).join('')}</div>`, `
body{padding:20px;background:#f8f7f4}.row{display:grid;grid-template-columns:repeat(12,1fr);gap:8px;margin-top:16px}.row>div{display:flex;flex-direction:column;align-items:center;gap:6px}
.dark{background:#0f0f10;padding:12px}small{color:#666;font-size:11px}`);
await render(html, out, 1800, 900, 1);
