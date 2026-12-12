import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { loadavg } from 'node:os';
const env = { PATH: process.env.PATH, HOME: process.cwd(), GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'b', GIT_AUTHOR_EMAIL: 'b@x', GIT_COMMITTER_NAME: 'b', GIT_COMMITTER_EMAIL: 'b@x', LC_ALL: 'C', TMPDIR: process.env.TMPDIR };
const g = (a, cwd) => execFileSync('git', ['-c', 'credential.helper=', '-c', 'commit.gpgsign=false', ...a], { cwd, env });
g(['init', '-q', '--bare', 'r.git'], '.'); g(['init', '-q', '-b', 'main', 'w'], '.'); g(['remote', 'add', 'origin', '../r.git'], 'w');
const N = 220, l0 = loadavg()[0]; let tc = 0, tp = 0;
for (let i = 0; i < N; i++) {
  let t = performance.now();
  writeFileSync(`w/f${i % 17}.txt`, `push ${i}\n`); g(['add', '-A'], 'w'); g(['commit', '-q', '-m', `p${i}`], 'w'); g(['rev-parse', 'HEAD'], 'w');
  tc += performance.now() - t; t = performance.now();
  g(['push', '-q', 'origin', 'main'], 'w'); tp += performance.now() - t;
}
console.log(`load ${l0.toFixed(0)}→${loadavg()[0].toFixed(0)}: add+commit+rev-parse ${(tc / N).toFixed(0)} ms, local push ${(tp / N).toFixed(0)} ms, per push ${((tc + tp) / N).toFixed(0)} ms`);
