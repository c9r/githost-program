// node subres.ts <path> — which subresources hold the load event
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
const b = await chromium.connect('ws://127.0.0.1:7701/');
const p = await (await b.newContext()).newPage();
await p.goto(execFileSync('curl', ['-s','-o','/dev/null','-w','%{redirect_url}', process.env.GITHOST_SIGNIN + '?next=/']).toString(), { waitUntil: 'domcontentloaded' });
const starts = new Map<any, number>(); const t0 = Date.now(); const rows: string[] = [];
p.on('request', (r) => starts.set(r, Date.now()));
p.on('requestfinished', (r) => { const d = Date.now() - (starts.get(r) ?? t0); if (d > 1000) rows.push(`${d} ms ${r.resourceType()} ${r.url().slice(0, 120)}`); });
p.on('requestfailed', (r) => rows.push(`FAILED ${r.url().slice(0, 120)} ${r.failure()?.errorText}`));
await p.goto('https://githost.ai' + process.argv[2], { waitUntil: 'load', timeout: 60000 });
console.log('load', Date.now() - t0, 'ms'); console.log(rows.join('\n'));
await b.close();
