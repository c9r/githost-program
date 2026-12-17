// usage: node front.ts <url> <outdir>: the front page's top, today and with GitHost, day and night.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [url, out] = process.argv.slice(2);
const G = process.env.GH!;
const W = 1440, H = 900, S = 2;
const svg = (f: string) => fs.readFileSync(`${G}/${f}`, 'utf8');
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const ctx = b.contexts()[0] ?? await b.newContext();
type V = { tag: string; light?: string; dark?: string; name?: string };
const versions: V[] = [
  { tag: 'today' },
  { tag: 'camel', light: 'lockup-camel-day.svg', dark: 'lockup-camel-night.svg', name: 'GitHost' },
  { tag: 'asG', light: 'lockup-asG-0.08-day.svg', dark: 'lockup-asG-0.08-night.svg', name: 'GitHost' },
];
for (const scheme of ['light', 'dark'] as const) for (const v of versions) {
  const p = await ctx.newPage();
  await p.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
  await p.setViewportSize({ width: W, height: H });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(({ light, dark, name }) => {
    if (light) document.querySelectorAll('.on-light').forEach((e) => (e.innerHTML = light));
    if (dark) document.querySelectorAll('.on-dark').forEach((e) => (e.innerHTML = dark));
    const h = document.querySelector('#hero-title')!;
    h.innerHTML = `Agents forget. <span class="turn">${name ?? 'githost'}&nbsp;remembers.</span>`;
    const sub = document.querySelector('.hero-sub');
    if (sub) sub.textContent = 'Run a fleet of agents on the same work for months. Their plans, issues and decisions live as files in one git repository, so each new session starts where the last one stopped. You read all of it as pages, and steer from anywhere.';
  }, { light: v.light && svg(v.light), dark: v.dark && svg(v.dark), name: v.name });
  await p.waitForTimeout(500);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: S, mobile: false });
  await p.waitForTimeout(300);
  const frame: string = await new Promise(async (res) => {
    cdp.on('Page.screencastFrame', async (f: any) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); res(f.data); });
    await cdp.send('Page.startScreencast', { format: 'png', maxWidth: W * S, maxHeight: H * S });
  });
  fs.writeFileSync(`${out}/front-${v.tag}-${scheme}.png`, Buffer.from(frame, 'base64'));
  await p.close();
}
await b.close();
