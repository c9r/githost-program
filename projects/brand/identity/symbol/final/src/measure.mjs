import { chromium } from 'playwright-core';import path from 'node:path';
const [src,w,h]=process.argv.slice(2);const b=await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);const ctx=b.contexts()[0]??await b.newContext();const p=await ctx.newPage();
await p.setViewportSize({width:+w,height:+h});await p.goto('file://'+path.resolve(src));await p.waitForTimeout(400);console.log(await p.evaluate(()=>document.body.scrollHeight));await b.close();
