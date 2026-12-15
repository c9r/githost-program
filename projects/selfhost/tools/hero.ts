// What a live front page says, and a frame of it at phone and desktop widths: node hero.ts <url> <outdir>
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright-core");
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const p = await (await b.newContext()).newPage();
const cdp = await p.context().newCDPSession(p);
for (const [w, h] of [[390, 844], [1440, 900]] as const) {
  await p.setViewportSize({ width: w, height: h });
  const r = await p.goto(process.argv[2]!, { waitUntil: "networkidle", timeout: 60000 });
  await p.waitForTimeout(1500);
  const t = await p.evaluate(() => {
    const v = (e: Element) => e.getBoundingClientRect().height > 0;
    const hero = document.querySelector("#hero-title")!.closest("section, header, div")!;
    return { title: document.title, desc: document.querySelector("meta[name=description]")?.getAttribute("content"), h1: (document.querySelector("#hero-title") as HTMLElement).innerText, hero: (hero as HTMLElement).innerText, links: [...document.querySelectorAll("a")].filter(v).map((a) => a.innerText.trim()).filter((x) => /start|sign/i.test(x)) };
  });
  console.log(`${w}px HTTP ${r?.status()}`, JSON.stringify(t, null, 1));
  const frame = new Promise<string>((ok) => cdp.once("Page.screencastFrame", (f: { data: string }) => ok(f.data)));
  await cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: h });
  writeFileSync(`${process.argv[3]}/hero-${w}.png`, Buffer.from(await frame, "base64"));
  await cdp.send("Page.stopScreencast");
}
await b.close();
