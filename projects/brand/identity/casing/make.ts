import fs from 'node:fs';
const P = process.env.P!;
const { wordmark } = await import(P + '/projects/brand/longroom/room/kit/wordmark.ts');
const { lockup, wordOf } = await import(P + '/projects/brand/identity/g-critter/lockup.ts');
const out = process.env.OUT!;
const shipped = fs.readFileSync(process.env.G + '/apps/web/src/assets/brand/lockup.svg', 'utf8');
const old = wordOf(shipped);
const w0 = await wordmark('githost');
console.log('githost reproduces shipped:', w0.d === old.d);
const sh = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m, x, y) => `${x} ${+(+y - 101.5).toFixed(2)}`);
const fake = (d: string) => wordOf(`<g transform="translate(0 0)"><path d="${sh(d)}"`);
console.log('shifted githost == shipped:', sh(w0.d) === old.d, sh(w0.d).slice(0,60), '|', old.d.slice(0,60));
for (const [name, tag] of [['GitHost','camel'], ['Githost','proper']]) {
  const w = await wordmark(name);
  console.log(name, 'cap', w.cap.toFixed(1), 'asc', w.baseline.toFixed(1), 'ink', w.ink.toFixed(1));
  const word = fake(w.d);
  for (const mode of ['day', 'night'] as const) {
    fs.writeFileSync(`${out}/lockup-${tag}-${mode}.svg`, lockup(word, mode, { label: name }));
    fs.writeFileSync(`${out}/lockup-${tag}-${mode}-stem.svg`, lockup(word, mode, { label: name, stem: true }));
  }
  fs.writeFileSync(`${out}/word-${tag}.svg`, w.svg);
}
for (const mode of ['day', 'night'] as const) fs.writeFileSync(`${out}/today-${mode}.svg`, lockup(old, mode, { label: 'githost' }));
{
  const w = await wordmark('itHost'); const k = 73.9 / w.cap; const word = wordOf(`<g transform="translate(0 0)"><path d="${sh(w.d).replace(/-?\d+(?:\.\d+)?/g, (n: string) => String(+(+n * k).toFixed(2)))}"`);
  for (const g of [0.05, 0.08, 0.12]) for (const mode of ['day','night'] as const)
    fs.writeFileSync(`${out}/lockup-asG-${g}-${mode}.svg`, lockup(word, mode, { label: 'GitHost', gap: g }));
}
