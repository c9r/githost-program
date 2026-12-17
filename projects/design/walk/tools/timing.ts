// node timing.ts <path>... — signed-in load time and Server-Timing header for each path
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
const b = await chromium.connect('ws://127.0.0.1:7701/');
const p = await (await b.newContext()).newPage();
await p.goto(execFileSync('curl', ['-s','-o','/dev/null','-w','%{redirect_url}', process.env.GITHOST_SIGNIN + '?next=/']).toString(), { waitUntil: 'domcontentloaded' });
for (const path of process.argv.slice(2)) {
  for (let i = 0; i < 2; i++) {
    const t = Date.now();
    const r = await p.goto('https://githost.ai' + path, { waitUntil: 'commit', timeout: 60000 });
    const st = (await r!.allHeaders())['server-timing'] ?? '';
    console.log(path, `try${i}`, r!.status(), Date.now() - t, 'ms |', st.split(',').map(s => s.trim()).filter(s => { const d = /dur=([\d.]+)/.exec(s); return d && +d[1] > 300; }).join(', ').slice(0, 400));
    await p.waitForTimeout(2500);
  }
}
await b.close();
