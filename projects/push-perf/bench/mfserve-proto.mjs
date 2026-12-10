// Prototype: the gateway bundle under Miniflare directly (no wrangler dev proxy), plus the engine.
//   node mfserve.mjs <githost-root> <bundleDir> <port> <token>
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [root, bundle, port, token] = process.argv.slice(2);
const { Miniflare, convertV4MiniflareOptions } = await import(join(root, 'node_modules/.pnpm/miniflare@5.20261203.0-beta/node_modules/miniflare/dist/src/index.js'));
const state = mkdtempSync(join(tmpdir(), 'mfproto-'));
console.error(`state ${state}`);
const secret = 'proto-secret';
const engine = spawn(join(root, 'target/release/githost-engine'), ['--listen', '127.0.0.1:0', '--data', join(state, 'engine'), '--gateway', `http://127.0.0.1:${port}`], { env: { ...process.env, GITHOST_INTERNAL_SECRET: secret }, stdio: ['ignore', 'pipe', 'inherit'] });
const addr = await new Promise((r) => createInterface({ input: engine.stdout }).once('line', (l) => r(/listening on (\S+)/.exec(l)[1])));
const mf = new Miniflare(convertV4MiniflareOptions({
  host: '127.0.0.1', port: Number(port),
  defaultPersistRoot: join(state, 'mf'),
  workers: [{
    name: 'githost-gateway', modulesRoot: bundle,
    modules: [{ type: 'ESModule', path: join(bundle, 'index.js') }, ...readdirSync(bundle).filter((f) => f.endsWith('.wasm')).map((f) => ({ type: 'CompiledWasm', path: join(bundle, f) }))],
    compatibilityDate: '2026-12-01', compatibilityFlags: ['nodejs_compat'],
    durableObjects: { REGISTRY: { className: 'Registry', useSQLite: true }, REPO: { className: 'Repo', useSQLite: true } },
    r2Buckets: { PACKS: 'githost-packs' },
    bindings: { ACCEPTANCE_TOKEN: token, INTERNAL_SECRET: secret, ENGINE_URL: `http://${addr}`, RUN_ID: 'proto', PUBLIC_ORIGIN: `http://127.0.0.1:${port}`, STRICT: '0', SUBREQUEST_BUDGET: 'enforce' },
  }],
}));
await mf.ready;
console.log('ready');
const stop = async () => { engine.kill(); await mf.dispose(); process.exit(0); };
process.on('SIGTERM', stop); process.on('SIGINT', stop);
