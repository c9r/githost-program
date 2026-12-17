// A live page whole, as one picture per width: node whole.ts <url> <outdir> [width ...]
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const p = await (await b.newContext()).newPage();
const cdp = await p.context().newCDPSession(p);
for (const w of (process.argv.slice(4).length ? process.argv.slice(4) : ["390", "1440"]).map(Number)) {
  await p.setViewportSize({ width: w, height: 900 });
  await p.goto(process.argv[2]!, { waitUntil: "networkidle", timeout: 60000 });
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  console.log(w, h, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("main h1, main h2")].map((e) => `${Math.round(e.getBoundingClientRect().top + scrollY)} ${(e as HTMLElement).innerText}`))));
  await p.setViewportSize({ width: w, height: h });
  await p.waitForTimeout(1500);
  const f = new Promise<string>((ok) => cdp.once("Page.screencastFrame", (x: { data: string }) => ok(x.data)));
  await cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: h });
  writeFileSync(`${process.argv[3]}/whole-${w}.png`, Buffer.from(await f, "base64"));
  await cdp.send("Page.stopScreencast");
}
await b.close();
