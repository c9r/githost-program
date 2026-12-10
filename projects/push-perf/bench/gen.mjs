#!/usr/bin/env node
// Generate the battery's large repo (a copy of generateLarge in githost tests/battery/run.mjs).
//   node gen.mjs <dir> [mb] [--no-repack]
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const [dir, mbArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const targetMb = Number(mbArg ?? 300);
const REPACK = !process.argv.includes('--no-repack');
const env = { ...process.env, GIT_AUTHOR_NAME: 'b', GIT_AUTHOR_EMAIL: 'b@x', GIT_COMMITTER_NAME: 'b', GIT_COMMITTER_EMAIL: 'b@x', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };
const gitOk = async (args, { cwd }) => execFileSync('git', ['-c', 'commit.gpgsign=false', ...args], { cwd, env, maxBuffer: 1 << 26 });
function xorshift(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s;
  };
}
async function generateLarge(dir, targetMb) {
  const t0 = performance.now();
  const rnd = xorshift(0x9e3779b9);
  const pad = (n, w) => String(n).padStart(w, '0');
  const TEXT = 1200;
  const DIRS = 40;
  const COMMITS = 120;
  const sizes = new Map();
  const texts = new Map();

  const vocab = Array.from({ length: 2000 }, () => {
    let w = '';
    const len = 3 + (rnd() % 7);
    for (let k = 0; k < len; k++) w += String.fromCharCode(97 + (rnd() % 26));
    return w;
  });
  const randLine = () => {
    const n = 6 + (rnd() % 10);
    const parts = [];
    for (let k = 0; k < n; k++) parts.push(vocab[rnd() % vocab.length]);
    return parts.join(' ');
  };
  const writeAbs = (rel, buf) => {
    const abs = path.join(dir, rel);
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, buf);
    sizes.set(rel, buf.length);
  };
  const writeText = (rel) => writeAbs(rel, Buffer.from(`${texts.get(rel).join('\n')}\n`));
  const randomBuf = (size) => {
    const buf = Buffer.alloc(size);
    for (let o = 0; o + 4 <= size; o += 4) buf.writeUInt32LE(rnd(), o);
    for (let o = 0; o < size; o += 65536) buf.fill(0, o, Math.min(size, o + 512)); // binary-ish headers
    return buf;
  };

  for (let i = 0; i < TEXT; i++) {
    const rel = `docs/d${pad(i % DIRS, 2)}/f${pad(i, 5)}.txt`;
    const lines = [];
    const n = 200 + (rnd() % 400);
    for (let k = 0; k < n; k++) lines.push(randLine());
    texts.set(rel, lines);
    writeText(rel);
  }
  const textBytes = [...sizes.values()].reduce((a, b) => a + b, 0);
  const nBin = Math.max(4, Math.round((targetMb * 1048576 - textBytes) / (3.5 * 1048576)));
  const bins = [];
  for (let i = 0; i < nBin; i++) {
    const rel = `assets/bin/blob-${pad(i, 3)}.bin`;
    bins.push(rel);
    writeAbs(rel, randomBuf(2_500_000 + (rnd() % 2_000_000)));
  }

  await gitOk(['init', '-q'], { cwd: dir });
  await gitOk(['symbolic-ref', 'HEAD', 'refs/heads/main'], { cwd: dir });
  await gitOk(['add', '-A'], { cwd: dir });
  await gitOk(['commit', '-q', '-m', 'history 0'], { cwd: dir });

  const textKeys = [...texts.keys()];
  let files = TEXT + nBin;
  for (let c = 1; c <= COMMITS; c++) {
    for (let k = 0; k < 6; k++) {
      const rel = textKeys[rnd() % textKeys.length];
      const lines = texts.get(rel);
      const idx = rnd() % lines.length;
      lines[idx] = `${lines[idx]} ${vocab[rnd() % vocab.length]}`;
      writeText(rel);
    }
    if (c % 10 === 0) {
      const rel = bins[rnd() % bins.length];
      const extra = randomBuf(131072);
      appendFileSync(path.join(dir, rel), extra);
      sizes.set(rel, sizes.get(rel) + extra.length);
    }
    if (c % 20 === 0) {
      const rel = `docs/extra/x${pad(c, 4)}.txt`;
      texts.set(rel, [randLine(), randLine()]);
      writeText(rel);
      textKeys.push(rel);
      files++;
    }
    await gitOk(['add', '-A'], { cwd: dir });
    await gitOk(['commit', '-q', '-m', `history ${c}`], { cwd: dir });
  }
  if (REPACK) await gitOk(['repack', '-a', '-d', '-q', '--depth=50', '--window=10'], { cwd: dir, timeout: LONG });

  const bytes = [...sizes.values()].reduce((a, b) => a + b, 0);
  const gen = {
    commits: COMMITS + 1,
    files,
    bytes,
    mb: bytes / 1048576,
    head: await rev(dir, 'HEAD'),
  };
  info(`generated ${gen.files} files, ${gen.commits} commits, ${gen.mb.toFixed(1)} MB in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  return gen;
}
const rev = async (d, r) => String(await gitOk(['rev-parse', r], { cwd: d })).trim();
const info = (s) => console.log(s);
const LONG = 0;
mkdirSync(dir, { recursive: true });
console.log(JSON.stringify(await generateLarge(dir, targetMb)));
