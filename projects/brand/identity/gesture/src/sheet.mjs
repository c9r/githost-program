// node sheet.mjs marks1.mjs out.html "Title" "subtitle" [startNumber]
import fs from 'node:fs'; import path from 'node:path';
const [mod, out, title, sub, start = '1'] = process.argv.slice(2);
const { groups } = await import(path.resolve(mod));
const F = process.env.TMPDIR + '/tools/node_modules/@fontsource';
let n = +start;
const body = groups.map(([g, marks]) => `<h2>${g}</h2><div class=grid>` + marks.map(([label, svg]) => {
  const id = String(n++).padStart(2, '0');
  return `<figure><div class=big><svg viewBox="0 0 100 100">${svg}</svg></div><figcaption><span class=n>${id}</span> ${label}<span class=small><svg viewBox="0 0 100 100" width=16 height=16>${svg}</svg><svg viewBox="0 0 100 100" width=32 height=32>${svg}</svg></span></figcaption></figure>`;
}).join('') + '</div>').join('');
fs.writeFileSync(out, `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:RHT;src:url(${F}/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}
@font-face{font-family:RHT;font-weight:600;src:url(${F}/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}
:root{--bg:#f4f1ea;--ink:#1d1a16}
body{margin:0;padding:56px 64px;background:var(--bg);color:var(--ink);font-family:RHT;width:1472px}
h1{font-weight:600;font-size:34px;margin:0 0 6px;letter-spacing:-.01em} p.sub{margin:0 0 28px;color:#6b645a;font-size:17px}
h2{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8a8276;font-weight:600;margin:26px 0 10px;border-top:1px solid #d9d3c7;padding-top:14px}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:10px}
figure{margin:0} .big{background:#fbfaf6;border-radius:6px;aspect-ratio:1;display:grid;place-items:center} .big svg{width:62%;height:62%}
figcaption{font-size:11.5px;color:#4a443c;margin-top:6px;line-height:1.3;min-height:30px;position:relative}
.n{font-weight:600;color:var(--ink)} .small{display:flex;gap:6px;align-items:center;margin-top:4px}
svg{color:var(--ink);overflow:visible}
</style><h1>${title}</h1><p class=sub>${sub}</p>${body}`);
console.log('cells', n - +start);
