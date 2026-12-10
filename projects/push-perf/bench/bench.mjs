#!/usr/bin/env node
// Time a stock `git push` of a prepared repo to a fresh `pnpm acceptance:serve`, end to end.
//   node bench.mjs <githost-dir> <src-repo> [runs] [-- extra git -c args...]
// Each run: start serve (fresh state), create agent + repo, `git push` with an empty global
// config (git defaults: http.postBuffer 1 MiB, so the pack goes chunked), stop serve.
// Env: PORT (default 18911), CRED=url|helper (default helper: Basic via a credential helper,
// as a client given name+token would), KEEP_LOG=1 prints the serve log.
import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

const argv = process.argv.slice(2);
const dd = argv.indexOf('--');
const extra = dd >= 0 ? argv.slice(dd + 1) : [];
const [root, src, runsArg] = dd >= 0 ? argv.slice(0, dd) : argv;
const runs = Number(runsArg ?? 3);
const PORT = Number(process.env.PORT ?? 18911);
const TOKEN = 'bench-' + Math.random().toString(36).slice(2);
const BASE = `http://127.0.0.1:${PORT}`;
const CRED = process.env.CRED ?? 'helper';

function sh(cmd, args, opts = {}) {
  return new Promise((res, rej) =>
    execFile(cmd, args, { maxBuffer: 1 << 26, ...opts }, (e, so, se) => (e ? rej(new Error(`${cmd} ${args.join(' ')}: ${se || e.message}`)) : res({ so, se }))),
  );
}

async function serve(logPath) {
  const child = spawn('pnpm', ['acceptance:serve'], {
    cwd: root,
    env: { ...process.env, PORT: String(PORT), ACCEPTANCE_TOKEN: TOKEN },
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const lines = [];
  await new Promise((resolve, reject) => {
    for (const s of [child.stdout, child.stderr])
      readline.createInterface({ input: s }).on('line', (l) => {
        lines.push(`${(performance.now() / 1000).toFixed(3)} ${l}`);
        if (l.includes('ready')) resolve();
      });
    child.on('exit', (c) => reject(new Error(`serve exited ${c}\n${lines.join('\n')}`)));
  });
  child.lines = lines;
  return child;
}
async function stop(child) {
  try { process.kill(-child.pid, 'SIGTERM'); } catch {}
  await new Promise((r) => (child.exitCode !== null ? r() : child.on('exit', r)));
}
const admin = async (p, body) => {
  const r = await fetch(`${BASE}/acceptance/${p}`, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${p}: ${r.status} ${await r.text()}`);
  return r.json();
};

const times = [];
for (let i = 0; i < runs; i++) {
  const tmp = mkdtempSync(path.join(tmpdir(), 'bench-'));
  const child = await serve();
  try {
    const name = `w${i}`;
    const agent = await admin('agents', { name });
    const repo = await admin('repos', { name: `large${i}`, writers: [name], readers: [] });
    const gcfg = path.join(tmp, 'gitconfig');
    writeFileSync(gcfg, '');
    const credFile = path.join(tmp, 'cred');
    const u = new URL(repo.url, BASE);
    if (process.env.VIA) u.port = process.env.VIA; // push through a front on another port
    writeFileSync(credFile, `http://${name}:${agent.token}@${u.host}\n`);
    const env = { PATH: process.env.PATH, HOME: tmp, GIT_CONFIG_GLOBAL: gcfg, GIT_CONFIG_NOSYSTEM: '1', GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C', ...(process.env.GIT_TRACE_CURL ? { GIT_TRACE_CURL: process.env.GIT_TRACE_CURL, GIT_TRACE_CURL_NO_DATA: '1' } : {}), ...(process.env.GIT_TRACE2_PERF ? { GIT_TRACE2_PERF: process.env.GIT_TRACE2_PERF } : {}) };
    let url = u.toString();
    const cfg = [];
    if (CRED === 'url') { u.username = name; u.password = agent.token; url = u.toString(); }
    else cfg.push('-c', `credential.helper=store --file=${credFile}`);
    // HISTORY=N: first N one-commit pushes to another repo, then a clone and a fetch, as the
    // owner's battery does before its large push (historyPushes, historyClone, historyFetch).
    const HISTORY = Number(process.env.HISTORY ?? 0);
    if (HISTORY) {
      const h = await admin('repos', { name: `hist${i}`, writers: [name], readers: [] });
      const hu = new URL(h.url, BASE).toString();
      const hd = path.join(tmp, 'hist');
      await sh('git', [...cfg, 'clone', '-q', hu, hd], { env });
      const th = performance.now();
      for (let k = 0; k < HISTORY; k++) {
        writeFileSync(path.join(hd, `f${k % 17}.txt`), `push ${k}\n`);
        await sh('git', ['-c', 'user.name=b', '-c', 'user.email=b@x', 'commit', '-qam', `p${k}`, ...(k === 0 ? [] : [])].concat(k < 17 ? [] : []), { cwd: hd, env }).catch(async () => {
          await sh('git', ['add', '-A'], { cwd: hd, env });
          await sh('git', ['-c', 'user.name=b', '-c', 'user.email=b@x', 'commit', '-qm', `p${k}`], { cwd: hd, env });
        });
        await sh('git', [...cfg, 'push', '-q', 'origin', 'HEAD:refs/heads/main'], { cwd: hd, env });
      }
      console.log(`history: ${HISTORY} pushes in ${((performance.now() - th) / 1000).toFixed(1)} s`);
      await sh('git', [...cfg, 'clone', '-q', hu, path.join(tmp, 'hist2')], { env });
      await sh('git', [...cfg, 'fetch', '-q'], { cwd: path.join(tmp, 'hist'), env });
    }
    const t0 = performance.now();
    const { se } = await sh('git', [...cfg, ...extra, 'push', '--progress', url, 'HEAD:refs/heads/main'], { cwd: src, env });
    const s = (performance.now() - t0) / 1000;
    times.push(s);
    console.log(`run ${i + 1}: ${s.toFixed(2)} s`);
    if (process.env.VERBOSE) console.log(se);
    if (process.env.KEEP_LOG) console.log(child.lines.filter((l) => /\[engine\]|timing|DEBUG|\bpush\b|front on/i.test(l)).join('\n'));
    // Remove the ref so the source can push again (it's a local repo; nothing changes there).
  } finally {
    await stop(child);
    rmSync(tmp, { recursive: true, force: true });
  }
}
times.sort((a, b) => a - b);
console.log(`runs ${times.map((t) => t.toFixed(2)).join(' ')}; median ${times[Math.floor(times.length / 2)].toFixed(2)} s`);
