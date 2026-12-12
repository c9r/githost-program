import { chromium } from "playwright-core";
import { writeFileSync } from "fs";
const { BASE, OUT, N1, N2, N3, S1, S2, SR } = process.env; const phase = process.argv[2];
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
async function as(who, cookie, w, scheme, paths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 1000 }, colorScheme: scheme });
  await ctx.addCookies([{ name: "githost_session", value: cookie, url: BASE }]);
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  for (const [name, p] of paths) {
    const r = await page.goto(BASE + p); await page.waitForTimeout(400);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: w, height: Math.min(h, 2600) }); await page.waitForTimeout(300);
    const data = await new Promise(async (res) => { cdp.once("Page.screencastFrame", async (f) => { await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }); res(f.data); }); await cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: 2600 }); });
    await cdp.send("Page.stopScreencast");
    const f = `${phase}-${who}-${name}-${w}${scheme === "dark" ? "d" : ""}`;
    writeFileSync(`${OUT}/${f}.png`, Buffer.from(data, "base64"));
    const main = (await page.locator("main").innerText().catch(() => "")).replace(/\s+\n/g, "\n").slice(0, 1500);
    const btns = await page.getByRole("button").allInnerTexts();
    console.log(`== ${f} ${r.status()} ${page.url()}\n${main}\n-- buttons: ${btns.join(" | ")}`);
    await page.setViewportSize({ width: w, height: 1000 });
  }
  await ctx.close();
}
const pr = (n) => `/acceptance/q/pull/${n}`;
if (phase === "before") await as("qa1", S1, 1440, "light", [["pr1", pr(N1)], ["pr3", pr(N3)]]);
if (phase === "during") {
  await as("qa1", S1, 1440, "light", [["pr1", pr(N1)], ["pr3", pr(N3)], ["queue", "/acceptance/q/queue/main"], ["pulls", "/acceptance/q/pulls"]]);
  await as("qa2", S2, 1440, "light", [["pr1", pr(N1)], ["pr2", pr(N2)], ["pulls", "/acceptance/q/pulls"]]);
  await as("qr", SR, 1440, "light", [["pr1", pr(N1)], ["queue", "/acceptance/q/queue/main"]]);
  await as("qa1", S1, 390, "dark", [["pr1", pr(N1)], ["queue", "/acceptance/q/queue/main"]]);
}
if (phase === "after") await as("qa1", S1, 1440, "light", [["pulls", "/acceptance/q/pulls"], ["pr1", pr(N1)], ["pr3", pr(N3)], ["queue", "/acceptance/q/queue/main"]]);
await browser.close();
