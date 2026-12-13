// Render an HTML file to PNG through $PROGRAM_BROWSER with a screencast frame (no display lock), at a device scale.
// usage: node shot.ts <file.html> <out.png> <width> <height> [scale]
import fs from 'node:fs'; import path from 'node:path';
const NM = process.env.NM ?? '';
const { chromium } = await import(NM + '/playwright-core/index.mjs');
const [src, out, w = '1600', h = '1000', s = '2'] = process.argv.slice(2);
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
// Screencast frames come at CSS pixels, so scale by zooming the page into a larger viewport.
const ctx = await b.newContext({ viewport: { width: +w * +s, height: +h * +s } });
const p = await ctx.newPage();
await p.goto('file://' + path.resolve(src)); await p.evaluate((z) => { document.documentElement.style.zoom = String(z); return document.fonts.ready; }, +s); await p.waitForTimeout(300);
const cdp = await ctx.newCDPSession(p);
const frame: string = await new Promise(async (res) => {
  cdp.on('Page.screencastFrame', async (f: any) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); res(f.data); });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: +w * +s, maxHeight: +h * +s });
});
fs.writeFileSync(out, Buffer.from(frame, 'base64'));
await b.close();
