// walker: walk githost.ai pages as the owner meets them.
// usage: node walk.ts <routes.json> <outdir> [configs=ipad-dark,desk-light,desk-dark,ipad-light]
import { chromium, webkit, type Browser, type BrowserContext } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const [routesFile, outDir, cfgArg] = process.argv.slice(2);
const routes: { name: string; path: string }[] = JSON.parse(readFileSync(routesFile, 'utf8'));
mkdirSync(outDir, { recursive: true });
const CONFIGS: Record<string, { engine: 'webkit' | 'chromium'; w: number; h: number; scheme: 'light' | 'dark'; mobile: boolean }> = {
  'ipad-dark': { engine: 'webkit', w: 820, h: 1180, scheme: 'dark', mobile: true },
  'narrow-dark': { engine: 'webkit', w: 390, h: 844, scheme: 'dark', mobile: true },
  'ipad-light': { engine: 'webkit', w: 820, h: 1180, scheme: 'light', mobile: true },
  'desk-light': { engine: 'chromium', w: 1440, h: 900, scheme: 'light', mobile: false },
  'desk-dark': { engine: 'chromium', w: 1440, h: 900, scheme: 'dark', mobile: false },
};
const cfgs = (cfgArg ?? 'ipad-dark,desk-light').split(',');
const BASE = process.env.GITHOST_URL ?? 'https://githost.ai';

function signinUrl(): string {
  const out = execFileSync('curl', ['-s', '-m', '10', '-o', '/dev/null', '-w', '%{redirect_url}', `${process.env.GITHOST_SIGNIN}?next=/`]).toString();
  if (!out.startsWith('https://')) throw new Error('no sign-in redirect: ' + out);
  return out;
}

const PATTERNS: [string, RegExp][] = [
  ['UTC', /\bUTC\b|\d\d:\d\d(:\d\d)?Z\b|T\d\d:\d\d:\d\d/],
  ['needs you', /needs you|waiting on you|asked of you/i],
  ['for githost', /\bfor githost\b/],
  ['ref plumbing', /refs\/(land|pull|heads|tags|kept|ended)\//],
  ['raw markdown', /(^|\n)#{1,4} \S|\*\*[^*\n]+\*\*|\]\(https?:/],
  ['runner id', /\brunner[-_ ]?id\b|\bgithostd\b|session id/i],
  ['grant text', /contents: ?write|issues: ?write|agents: ?write/],
  ['error text', /\b(undefined|null|NaN|\[object Object\])\b|Internal Server Error|Something went wrong/],
];

const results: any[] = [];
for (const cfgName of cfgs) {
  const c = CONFIGS[cfgName];
  const bt = c.engine === 'webkit' ? webkit : chromium;
  const browser: Browser = await bt.connect('ws://127.0.0.1:7701/', { timeout: 20000 });
  const ctx: BrowserContext = await browser.newContext({ viewport: { width: c.w, height: c.h }, colorScheme: c.scheme, deviceScaleFactor: 1, hasTouch: c.mobile, timezoneId: 'America/Los_Angeles', locale: 'en-US' });
  const p0 = await ctx.newPage();
  await p0.goto(signinUrl(), { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p0.close();
  for (const r of routes) {
    const page = await ctx.newPage();
    const consoleErrs: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrs.push(m.text().slice(0, 200)); });
    page.on('pageerror', (e) => consoleErrs.push('pageerror: ' + String(e).slice(0, 200)));
    const t0 = Date.now();
    let status = 0, err = '', timing = '';
    try {
      for (let attempt = 0; attempt < 4; attempt++) {
        const resp = await page.goto(BASE + r.path, { waitUntil: 'load', timeout: 45000 });
        status = resp?.status() ?? 0;
        timing = (await resp?.allHeaders().catch(() => ({} as Record<string, string>)))?.['server-timing'] ?? '';
        if (status !== 429) break;
        console.log(JSON.stringify({ r: r.name, rateLimited: attempt }));
        await page.waitForTimeout(70000);
      }
    } catch (e) { err = String(e).slice(0, 200); }
    const ms = Date.now() - t0;
    await page.waitForTimeout(1200);
    // Scroll through so reveal-on-scroll sections draw before the full-page shot (a blank frame in a capture isn't a blank page).
    try {
      const sh = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < Math.min(sh, 40000); y += 600) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500);
    } catch {}
    const shot = `${outDir}/${r.name}.${cfgName}.png`;
    let info: any = {};
    try {
      info = await page.evaluate(() => {
        const de = document.documentElement;
        const over: string[] = [];
        for (const el of Array.from(document.querySelectorAll('body *')) as HTMLElement[]) {
          const rc = el.getBoundingClientRect();
          if (rc.width > 0 && rc.right > de.clientWidth + 2 && getComputedStyle(el).position !== 'fixed') {
            over.push(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '') + `@${Math.round(rc.right)}`);
            if (over.length > 6) break;
          }
        }
        return { title: document.title, text: document.body?.innerText ?? '', scrollW: de.scrollWidth, clientW: de.clientWidth, h: de.scrollHeight, url: location.pathname + location.search, over };
      });
    } catch (e) { info = { text: '', err: String(e) }; }
    try { await page.screenshot({ path: shot, fullPage: true, timeout: 30000 }); } catch (e) { err += ' shot:' + String(e).slice(0, 100); }
    const flags: string[] = [];
    for (const [n, re] of PATTERNS) { const m = (info.text ?? '').match(re); if (m) flags.push(`${n}: «${(info.text as string).slice(Math.max(0, m.index! - 40), m.index! + 60).replace(/\s+/g, ' ')}»`); }
    if (info.scrollW > info.clientW + 2) flags.push(`h-overflow ${info.scrollW}>${info.clientW} ${info.over?.join(',')}`);
    if (/sign in/i.test(info.title ?? '') || info.url?.startsWith('/signin')) flags.push('ASKED TO SIGN IN');
    const res = { route: r.name, path: r.path, cfg: cfgName, status, ms, timing, title: info.title, finalUrl: info.url, height: info.h, flags, consoleErrs: consoleErrs.slice(0, 5), err, shot };
    results.push(res);
    writeFileSync(`${outDir}/${r.name}.${cfgName}.txt`, info.text ?? '');
    console.log(JSON.stringify({ r: r.name, cfg: cfgName, status, ms, h: info.h, flags: flags.length, errs: consoleErrs.length, err: err || undefined }));
    await page.close();
    await new Promise((res) => setTimeout(res, Number(process.env.WALK_GAP_MS ?? 2500)));
  }
  await ctx.close();
  await browser.close();
}
writeFileSync(`${outDir}/results.json`, JSON.stringify(results, null, 1));
