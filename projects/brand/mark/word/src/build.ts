// Writes the lantern's SVGs into ../svg/. Pure drawing functions, so the same source gives the same bytes.
//   node src/build.ts
import fs from 'node:fs';
import path from 'node:path';
import { lantern, INK, type Mood } from './marks.ts';
import { appIcon } from './icon.ts';

const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'svg');
fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, svg: string) => fs.writeFileSync(path.join(OUT, name), svg + '\n');
const label = 'githost';
const inner = (svg: string) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

for (const mood of ['day', 'night'] as Mood[]) {
  write(`mark-${mood}.svg`, lantern({ mood, label, size: 512 }));
  write(`mark-small-${mood}.svg`, lantern({ mood, label, size: 20, small: true })); // 16–24px: the header, the drawer
  write(`app-icon-${mood}.svg`, appIcon(lantern, mood, 512, { label }));
}
// one color: currentColor, so it takes the text color where it's inlined; mask-icon and print use it as is
write('mark-mono.svg', lantern({ mono: 'currentColor', label, size: 512 }));
write('mark-small-mono.svg', lantern({ mono: 'currentColor', label, size: 20, small: true }));
// the favicon: the small drawing, following the browser's color scheme
const fav = (small: boolean, size: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><style>.n{display:none}@media (prefers-color-scheme: dark){.d{display:none}.n{display:inline}}</style><g class="d">${inner(lantern({ mood: 'day', small, id: 'fd' }))}</g><g class="n">${inner(lantern({ mood: 'night', small, id: 'fn' }))}</g></svg>`;
write('favicon.svg', fav(true, 32));
console.log(fs.readdirSync(OUT).join(' '));
void INK;
