// node scrollshot.ts <path> <out.png> [w] [scheme] — scroll the page through slowly before a full-page shot, so reveal-on-scroll content shows.
import { chromium } from 'playwright-core';
const [path, out, w = '1440', scheme = 'light'] = process.argv.slice(2);
const b = await chromium.connect('ws://127.0.0.1:7701/');
const p = await b.newPage({ viewport: { width: +w, height: 900 }, colorScheme: scheme as 'light' | 'dark' });
await p.goto('https://githost.ai' + path, { waitUntil: 'load' });
const h = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < h; y += 400) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(250); }
await p.waitForTimeout(1500);
await p.screenshot({ path: out, fullPage: true });
console.log(out, h);
await b.close();
