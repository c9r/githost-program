#!/usr/bin/env node
// Time an import (docs/AGENTS.md "Large pushes") of <bundle> into a fresh acceptance:serve,
// as the battery does: start, 64 MiB parts, complete. Prints the engine's log lines for it.
//   node import-bench.mjs <githost-dir> <bundle> [runs]     env PORT (default random)
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import readline from 'node:readline';
const [root, bundle, runsArg] = process.argv.slice(2);
const runs = Number(runsArg ?? 1);
const PORT = Number(process.env.PORT ?? 30000 + Math.floor(Math.random() * 25000));
const TOKEN = `ib-${Math.random().toString(36).slice(2)}`;
const BASE = `http://127.0.0.1:${PORT}`;
const data = readFileSync(bundle);
for (let i = 0; i < runs; i++) {
  const child = spawn('pnpm', ['acceptance:serve'], { cwd: root, env: { ...process.env, PORT: String(PORT), ACCEPTANCE_TOKEN: TOKEN }, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const lines = [];
  await new Promise((ok, bad) => {
    for (const s of [child.stdout, child.stderr]) readline.createInterface({ input: s }).on('line', (l) => { lines.push(`${(performance.now() / 1000).toFixed(1)} ${l}`); if (l.includes('ready')) ok(); });
    child.on('exit', (c) => bad(new Error(`serve exited ${c}\n${lines.slice(-20).join('\n')}`)));
  });
  try {
    const admin = async (p, b) => (await fetch(`${BASE}/acceptance/${p}`, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(b) })).json();
    const a = await admin('agents', { name: `w${i}` });
    await admin('repos', { name: `imp${i}`, writers: [`w${i}`], readers: [] });
    const auth = { authorization: `Bearer ${a.token}` };
    const api = `${BASE}/api/repos/imp${i}/imports`;
    const t0 = performance.now();
    const st = await (await fetch(api, { method: 'POST', headers: auth })).json();
    const parts = [];
    for (let n = 1, at = 0; at < data.length; n++, at += st.partSize) {
      const r = await fetch(`${api}/${st.id}/parts/${n}`, { method: 'PUT', headers: auth, body: data.subarray(at, at + st.partSize) });
      parts.push(await r.json());
    }
    const t1 = performance.now();
    const done = await fetch(`${api}/${st.id}/complete`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ parts }) }).catch((e) => ({ status: `fetch failed: ${e.cause?.code ?? e.message}`, text: async () => '' }));
    const t2 = performance.now();
    console.log(`run ${i + 1}: upload ${((t1 - t0) / 1000).toFixed(1)} s (${parts.length} parts), complete ${((t2 - t1) / 1000).toFixed(1)} s -> ${done.status} ${(await done.text()).slice(0, 200)}`);
    console.log(lines.filter((l) => /\[engine\].*imp|import|rror/.test(l) && !/^\S+ \[gateway\]\s+at /.test(l)).slice(-25).join('\n'));
  } finally {
    try { process.kill(-child.pid, 'SIGTERM'); } catch {}
    await new Promise((r) => (child.exitCode !== null ? r() : child.on('exit', r)));
  }
}
