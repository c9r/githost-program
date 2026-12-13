import { chromium, type CDPSession } from "playwright-core";
import fs from "node:fs";
const [phase, ...paths] = process.argv.slice(2); const env = process.env as Record<string, string>; const { BASE, OUT, SO } = env;
const b = await chromium.connectOverCDP(env.PROGRAM_BROWSER);
function frame(cdp: CDPSession, w: number): Promise<string> {
  return new Promise((res) => {
    cdp.once("Page.screencastFrame", async (f) => { await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }); res(f.data); });
    void cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: 2600 });
  });
}
const sizes: Array<[number, "light" | "dark"]> = [[1440, "light"], [390, "dark"]];
for (const [w, sc] of sizes) {
  const ctx = await b.newContext({ viewport: { width: w, height: 1000 }, colorScheme: sc });
  await ctx.addCookies([{ name: "githost_session", value: SO, url: BASE }]);
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  for (const path of paths) {
    const r = await p.goto(BASE + path); await p.waitForTimeout(500);
    const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: w, height: Math.min(h, 2600) }); await p.waitForTimeout(300);
    const d = await frame(cdp, w);
    await cdp.send("Page.stopScreencast");
    const name = `w-${phase}-${path.split("/").slice(3).join("_") || "x"}-${w}${sc === "dark" ? "d" : ""}`;
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(d, "base64"));
    const t = (await p.locator("main").innerText()).replace(/\n+/g, " | ");
    console.log(`== ${name} ${r?.status()} ${p.url()}\n${w === 1440 ? t.slice(0, 1600) : ""}`);
    await p.setViewportSize({ width: w, height: 1000 });
  }
  await ctx.close();
}
await b.close();
