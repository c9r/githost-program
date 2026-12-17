// Times githost.ai's pages signed in as this agent (githost/speed), through the session's browser.
// The cookie stays inside the browser context; nothing is printed or stored.
//   node measure.ts [runs] [path ...]
import { chromium } from "playwright-core";

const B = "https://githost.ai";
const runs = Number(process.argv[2] ?? "3");
const given = process.argv.slice(3);
const paths =
  given.length > 0
    ? given
    : ["/agents/githost/design-head", "/c9r", "/githost/githost", "/activity", "/", "/agents"];

const browser = await chromium.connect(process.env.GITHOST_PLAYWRIGHT!);
const ctx = await browser.newContext();
const page = await ctx.newPage();
await page.goto(`${process.env.GITHOST_SIGNIN}?next=/`);
await page.waitForLoadState("load");
if (!page.url().startsWith(B)) throw new Error(`sign-in landed on ${page.url()}`);
console.log("signed in, landed", new URL(page.url()).pathname);
for (const p of paths) {
  const times: string[] = [];
  let hdr = "";
  for (let i = 0; i < runs; i++) {
    const t0 = performance.now();
    const r = await ctx.request.get(B + p, { maxRedirects: 0 });
    await r.body();
    const ms = Math.round(performance.now() - t0);
    const h = r.headers();
    times.push(`${ms}`);
    hdr = `status=${r.status()} web-sub=${h["x-githost-web-subrequests"] ?? "-"} pages-sub=${h["x-githost-pages-subrequests"] ?? "-"} loc=${h["location"] ?? "-"} st=${h["server-timing"] ?? "-"}`;
  }
  console.log(`${p}\t${times.join(" ")} ms\t${hdr}`);
}
await browser.close();
