// One view of a live page per width, with the element whose text matches in the middle: node at.ts <url> <text> <outdir>
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");
const [url, text, out] = process.argv.slice(2) as [string, string, string];
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
for (const [w, h] of [[390, 1100], [1440, 1000]] as const) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  const cdp = await p.context().newCDPSession(p);
  await p.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await p.getByRole("heading", { name: text }).evaluate((e: Element) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight / 2));
  await p.waitForTimeout(4000);
  const f = new Promise<string>((ok) => cdp.once("Page.screencastFrame", (x: { data: string }) => ok(x.data)));
  await cdp.send("Page.startScreencast", { format: "png" });
  writeFileSync(`${out}/at-${w}.png`, Buffer.from(await f, "base64"));
  await p.close();
}
await b.close();
