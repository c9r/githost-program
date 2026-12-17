// Render a board's HTML to PNG at its full content height, through $PROGRAM_BROWSER, with a screencast frame
// (never a screenshot, which would hold the machine's display awake). Then webp for committing.
// node src/render.ts <in.html> <out.png> [width=3200] [scale=1]
// playwright-core is resolved from $TMPDIR/tools (see README).
import path from 'node:path';
import fs from 'node:fs';
const T = path.join(process.env.TMPDIR ?? '.', 'tools', 'node_modules', 'playwright-core', 'index.mjs');
const { chromium } = await import(T);
const [src, out, w = '3200', s = '1'] = process.argv.slice(2);
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const ctx = b.contexts()[0] ?? (await b.newContext());
const p = await ctx.newPage();
await p.setViewportSize({ width: +w, height: 1000 });
await p.goto('file://' + path.resolve(src));
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
const h = await p.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
await p.setViewportSize({ width: +w, height: h });
const cdp = await ctx.newCDPSession(p);
if (+s !== 1) await cdp.send('Emulation.setDeviceMetricsOverride', { width: +w, height: h, deviceScaleFactor: +s, mobile: false });
await p.waitForTimeout(300);
const frame: string = await new Promise(async (res) => {
  cdp.on('Page.screencastFrame', async (f: any) => { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); res(f.data); });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: +w * +s, maxHeight: h * +s });
});
fs.writeFileSync(out, Buffer.from(frame, 'base64'));
await b.close();
console.log(out, w + '×' + h);
