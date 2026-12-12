// usage: node shot-zoom.mjs <file.html> <out.png> [width] [height] [scale]: true 2x via page zoom (the screencast frame caps at 1x with deviceScaleFactor)
import { chromium } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const [src, out, w='1600', h='1000', s='1'] = process.argv.slice(2);
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const ctx = b.contexts()[0] ?? await b.newContext();
const p = await ctx.newPage();
await p.setViewportSize({ width: +w*+s, height: +h*+s });
const url = /^https?:|^file:/.test(src) ? src : 'file://' + path.resolve(src);
await p.goto(url); await p.evaluate(z=>{document.documentElement.style.zoom=z}, +s); await p.waitForTimeout(500);
const cdp = await ctx.newCDPSession(p);

const frame = await new Promise(async (res) => {
  cdp.on('Page.screencastFrame', async (f) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); res(f.data); });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: +w*+s, maxHeight: +h*+s });
});
fs.writeFileSync(out, Buffer.from(frame, 'base64'));
await b.close();
