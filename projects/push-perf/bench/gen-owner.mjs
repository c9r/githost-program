#!/usr/bin/env node
// A repo shaped like the owner's largePush repo (as the lead relayed it, 2026-12-09):
// built with `git fast-import`, 3,000 commits over 2,000 small text files that change a
// little each commit, plus 40 incompressible 256 KB binaries; then `git gc --aggressive`,
// so one pack with deep delta chains. The binaries are rewritten as history goes, so the
// pack comes to about 283 MB (incompressible bytes can't delta).
//   node gen-owner.mjs <dir> [--commits 3000] [--bin-every 3] [--no-gc]
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a));
const opt = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 ? Number(args[i + 1]) : d;
};
const COMMITS = opt('commits', 3000);
const TEXTS = opt('texts', 2000);
const BINS = opt('bins', 40);
const BIN_SIZE = 256 * 1024;
const BIN_EVERY = opt('bin-every', 3); // one binary rewritten every BIN_EVERY commits
const EDITS = opt('edits', 8); // text files edited per commit
const GC = !args.includes('--no-gc');
if (!dir) throw new Error('usage: gen-owner.mjs <dir>');

let s = 0x2545f491;
const rnd = () => {
  s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
  return s;
};
const vocab = Array.from({ length: 3000 }, () => {
  let w = '';
  for (let k = 0, n = 3 + (rnd() % 8); k < n; k++) w += String.fromCharCode(97 + (rnd() % 26));
  return w;
});
const line = () => Array.from({ length: 5 + (rnd() % 10) }, () => vocab[rnd() % vocab.length]).join(' ');
const randomBuf = (n) => {
  const b = Buffer.alloc(n);
  for (let o = 0; o + 4 <= n; o += 4) b.writeUInt32LE(rnd(), o);
  return b;
};

const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
mkdirSync(dir, { recursive: true });
execFileSync('git', ['init', '-q', '--bare', '-b', 'main', dir], { env });
const fi = spawn('git', ['fast-import', '--quiet', '--done'], { cwd: dir, env, stdio: ['pipe', 'inherit', 'inherit'] });
const out = fi.stdin;
const write = (b) => (out.write(b) ? null : new Promise((r) => out.once('drain', r)));

const texts = Array.from({ length: TEXTS }, () => Array.from({ length: 40 + (rnd() % 120) }, line));
const tpath = (i) => `src/m${String(i % 50).padStart(2, '0')}/f${String(i).padStart(4, '0')}.txt`;
const bpath = (i) => `assets/b${String(i).padStart(2, '0')}.bin`;
const t0 = Date.now();
let when = 1_700_000_000;
for (let c = 0; c < COMMITS; c++) {
  const files = [];
  if (c === 0) {
    for (let i = 0; i < TEXTS; i++) files.push([tpath(i), Buffer.from(texts[i].join('\n') + '\n')]);
    for (let i = 0; i < BINS; i++) files.push([bpath(i), randomBuf(BIN_SIZE)]);
  } else {
    for (let k = 0; k < EDITS; k++) {
      const i = rnd() % TEXTS;
      const t = texts[i];
      const j = rnd() % t.length;
      if (rnd() % 3 === 0) t.splice(j, 0, line());
      else t[j] = line();
      files.push([tpath(i), Buffer.from(t.join('\n') + '\n')]);
    }
    if (c % BIN_EVERY === 0) files.push([bpath(rnd() % BINS), randomBuf(BIN_SIZE)]);
  }
  const msg = `commit ${c}\n`;
  when += 60;
  let p = write(`commit refs/heads/main\ncommitter Gen <gen@example.invalid> ${when} +0000\ndata ${Buffer.byteLength(msg)}\n${msg}`);
  if (p) await p;
  for (const [f, data] of files) {
    p = write(`M 100644 inline ${f}\ndata ${data.length}\n`);
    if (p) await p;
    p = write(data);
    if (p) await p;
    p = write('\n');
    if (p) await p;
  }
  p = write('\n');
  if (p) await p;
}
out.end('done\n');
await new Promise((r, j) => fi.on('exit', (code) => (code ? j(new Error(`fast-import ${code}`)) : r())));
console.log(`fast-import: ${COMMITS} commits in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
if (GC) {
  const t1 = Date.now();
  execFileSync('git', ['gc', '-q', '--aggressive', '--prune=now'], { cwd: dir, env, stdio: 'inherit' });
  console.log(`gc --aggressive in ${((Date.now() - t1) / 1000).toFixed(1)} s`);
}
console.log(execFileSync('git', ['count-objects', '-vH'], { cwd: dir, env }).toString());
