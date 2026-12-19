// Notifications at 390 and 1440 as ines (branches.md row 21; inbox-page's 16ff8dfedf): the page's width, and which rows scroll inside themselves.
//   PLAYWRIGHT_CORE=… node <this file>, with TMPDIR holding seed-ines.json
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE!);
const base = "http://127.0.0.1:8811";
const ines = JSON.parse(readFileSync(`${process.env.TMPDIR}/seed-ines.json`, "utf8"));
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => { throw new Error("no browser"); });
for (const width of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  await ctx.addCookies([{ name: "githost_session", value: ines.session, url: base }]);
  const page = await ctx.newPage(); page.setDefaultTimeout(30_000);
  page.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
  for (const q of ["", "?query=is%3Aread"]) {
    await page.goto(`${base}/notifications${q}`);
    const st = await page.evaluate(() => {
      const rows = [...document.querySelectorAll("nav, ul, div")].filter((e) => (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 1 && getComputedStyle(e).overflowX !== "visible");
      const repos = document.querySelectorAll('a[href*="/notifications?"][href*="repo"]').length;
      return { width: document.documentElement.scrollWidth, scrollers: rows.map((e) => `${e.tagName}.${(e as HTMLElement).className}`.slice(0, 60)), repos };
    });
    console.log(width, q || "(inbox)", JSON.stringify(st));
    if (width === 390 && q === "") {
      const cdp = await ctx.newCDPSession(page);
      const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: 390, maxHeight: 844 }); });
      writeFileSync(`${process.env.TMPDIR}/frames/notifications-390.png`, Buffer.from(data, "base64"));
      await cdp.detach();
    }
  }
  await ctx.close();
}
await browser.close();
