// Checks the kit's rebuilt identity files as they're used: the README header through a <picture> under
// prefers-color-scheme light and dark, the lockups, favicon.svg (which switches by scheme) and the app icons.
// usage: NM=<node_modules> node src/check-kit-mark.ts
import path from 'node:path';
import { page, render } from './lib.ts';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const A = path.join(HERE, '..', 'kit', 'assets');
const u = (f: string) => 'file://' + path.join(A, f);
for (const scheme of ['light', 'dark'] as const) {
  const bg = scheme === 'light' ? '#ffffff' : '#0d1117', fg = scheme === 'light' ? '#1f2328' : '#e6edf3';
  const body = `<div style="padding:32px;background:${bg};color:${fg}">
<p style="font:13px system-ui;opacity:.7;margin-bottom:10px">README, prefers-color-scheme: ${scheme}</p>
<picture><source media="(prefers-color-scheme: dark)" srcset="${u('readme-header-night.svg')}"><img alt="githost" src="${u('readme-header-day.svg')}" width="1000"></picture>
<div style="display:flex;gap:28px;align-items:center;margin-top:24px">
<picture><source media="(prefers-color-scheme: dark)" srcset="${u('lockup-night.svg')}"><img alt="githost" src="${u('lockup-day.svg')}" height="40"></picture>
<picture><source media="(prefers-color-scheme: dark)" srcset="${u('lockup-night.svg')}"><img alt="githost" src="${u('lockup-day.svg')}" height="22"></picture>
<img src="${u('favicon.svg')}" width="32"><img src="${u('favicon.svg')}" width="16">
<img src="${u(`icon-${scheme === 'light' ? 'day' : 'night'}-180.png`)}" width="90" style="border-radius:20px">
<img src="${u('favicon-32.png')}" width="32"><img src="${u('favicon-16.png')}" width="16">
</div></div>`;
  await render(page(body, 'body{width:1064px}'), path.join(HERE, '..', 'boards', `kit-mark-${scheme}.webp`), 1064, 420, 2, scheme);
}
console.log('rendered');
