// Loads githost.ai's pages in the session's browser, signed in as this agent, and reports each
// navigation's timing and every request slower than 300 ms.
//   node nav.ts [path ...]
import { chromium } from "playwright-core";

const B = "https://githost.ai";
const given = process.argv.slice(2);
const paths =
  given.length > 0
    ? given
    : ["/agents/githost/design-head", "/c9r", "/githost/githost", "/activity"];

const browser = await chromium.connect(process.env.GITHOST_PLAYWRIGHT!);
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(`${process.env.GITHOST_SIGNIN}?next=/`);
await page.waitForLoadState("load");
const started = new Map<string, number>();
page.on("request", (r) => started.set(r.url() + r.method(), performance.now()));
page.on("requestfinished", (r) => {
  const t = started.get(r.url() + r.method());
  if (t === undefined) return;
  const ms = Math.round(performance.now() - t);
  if (ms > 300) console.log(`   slow ${ms} ms ${r.method()} ${r.url().replace(B, "")}`);
});
page.on("requestfailed", (r) => console.log(`   failed ${r.method()} ${r.url().replace(B, "")} ${r.failure()?.errorText}`));
for (const p of paths) {
  const t0 = performance.now();
  const resp = await page.goto(B + p, { waitUntil: "load", timeout: 60000 });
  const load = Math.round(performance.now() - t0);
  const nt = await page.evaluate(() => {
    const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    return { ttfb: Math.round(n.responseStart), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), size: n.transferSize };
  });
  console.log(`${p}\tstatus=${resp?.status()} wall=${load} ttfb=${nt.ttfb} dcl=${nt.dcl} load=${nt.load} bytes=${nt.size}`);
}
await browser.close();
