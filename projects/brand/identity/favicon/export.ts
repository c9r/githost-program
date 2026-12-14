// Writes the favicon set: per-size SVGs (16, 32) with day and night inside by prefers-color-scheme,
// transparent; the touch/app tiles (180, 192, 512) on paper by day and ink by night. Usage: node export.ts <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { favicon, tile } from './fav.ts';
const out = process.argv[2]!;
const both = (px: number) => {
  const inner = (m: 'day' | 'night') => favicon(m, px, { id: `${m[0]}${px}` }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const open = favicon('day', px).match(/^<svg[^>]*>/)![0];
  return `${open}<style>.n{display:none}@media (prefers-color-scheme:dark){.d{display:none}.n{display:inline}}</style><g class="d">${inner('day')}</g><g class="n">${inner('night')}</g></svg>\n`;
};
fs.writeFileSync(path.join(out, 'favicon-16.svg'), both(16));
fs.writeFileSync(path.join(out, 'favicon-32.svg'), both(32));
for (const m of ['day', 'night'] as const) for (const px of [180, 192, 512]) fs.writeFileSync(path.join(out, `icon-${m}-${px}.svg`), tile(m, px) + '\n');
