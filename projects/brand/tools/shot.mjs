// usage: node shot.mjs <file.html|url> <out.png> [width] [height] [scale]
import { chromium } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const [src, out, w='1600', h='1000', s='1'] = process.argv.slice(2);
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const ctx = b.contexts()[0] ?? await b.newContext();
const p = await ctx.newPage();
await p.setViewportSize({ width: +w, height: +h });
const url = /^https?:|^file:/.test(src) ? src : 'file://' + path.resolve(src);
await p.goto(url); await p.waitForTimeout(400);
const cdp = await ctx.newCDPSession(p);
if (+s !== 1) await cdp.send('Emulation.setDeviceMetricsOverride', { width:+w, height:+h, deviceScaleFactor:+s, mobile:false });
const frame = await new Promise(async (res) => {
  cdp.on('Page.screencastFrame', async (f) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); res(f.data); });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: +w * +s, maxHeight: +h * +s });
});
fs.writeFileSync(out, Buffer.from(frame, 'base64'));
await b.close();
