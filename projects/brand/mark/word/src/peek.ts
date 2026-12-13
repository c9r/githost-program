// Draws one mark large, day and night, for close inspection: node src/peek.ts <mark> <out.html>
import fs from 'node:fs';
import * as M from './marks.ts';
const [name, out] = process.argv.slice(2);
const draw = (M as any)[name] as (o: M.Opts) => string;
fs.writeFileSync(out, `<body style="margin:0;display:flex">${['day', 'night'].map((m) => `<div style="background:${m === 'day' ? '#eeebe5' : '#110f0d'};padding:40px;line-height:0">${draw({ mood: m as M.Mood, size: 480 })}</div>`).join('')}<div style="background:#eeebe5;padding:40px;line-height:0">${draw({ mono: '#1d1a17', size: 480 })}</div></body>`);
