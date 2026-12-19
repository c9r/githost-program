// Visit each URL as ines and say what the page offers: status, heading, the main's text (cut),
// and every control (buttons, links, inputs, selects) in main. A frame is saved when FRAME=1.

import { readFileSync, writeFileSync } from "node:fs";
// Where playwright-core is installed: PLAYWRIGHT_CORE, its index.mjs.
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const tmp = process.env.TMPDIR!;
const seed = JSON.parse(readFileSync(process.env.SEED!, "utf8"));
const B = process.env.BASE ?? "http://127.0.0.1:8811";
// The endpoint's address carries a credential, and playwright's own error prints it, so a failure says only this.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!).catch(() => {
  throw new Error("the browser at $PROGRAM_BROWSER didn't start");
});
const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
if (process.env.ANON !== "1")
  await ctx.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
const page = await ctx.newPage();
const textLen = Number(process.env.TEXT ?? 1200);
for (const u of process.argv.slice(2)) {
  const r = await page.goto(u.startsWith("http") ? u : B + u, { waitUntil: "load" });
  console.log(`\n### ${u} -> ${r?.status()} ${page.url()}`);
  console.log("title:", await page.title());
  const main = (await page.$("main")) ? "main" : "body";
  const text = (await page.innerText(main)).replace(/\n{2,}/g, "\n");
  console.log(text.slice(0, textLen));
  const controls = await page.$$eval(
    `${main} button, ${main} a, ${main} input, ${main} select, ${main} summary`,
    (els) =>
      els.map((e) => {
        const el = e as HTMLElement & { name?: string; type?: string; value?: string };
        const t = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.name || "").trim().replace(/\s+/g, " ");
        const extra = el.tagName === "A" ? el.getAttribute("href") : el.tagName === "INPUT" ? `${el.type} ${el.name}=${el.value}` : el.getAttribute("popovertarget") ?? "";
        const dis = el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true" ? " [disabled]" : "";
        return `${el.tagName.toLowerCase()}: ${t.slice(0, 60)} ${extra ?? ""}${dis}`;
      }),
  );
  if (process.env.CONTROLS !== "0") console.log("controls:\n  " + [...new Set(controls)].join("\n  "));
  if (process.env.FRAME === "1") {
    const cdp = await ctx.newCDPSession(page);
    const frame = await new Promise<string>((ok) => {
      cdp.on("Page.screencastFrame", async (f: { data: string; sessionId: number }) => {
        await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
        ok(f.data);
      });
      void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1400, maxHeight: 1000 });
    });
    await cdp.send("Page.stopScreencast");
    const file = `${tmp}/frames/${u.replace(/[^a-z0-9]+/gi, "_").slice(0, 80)}.png`;
    writeFileSync(file, Buffer.from(frame, "base64"));
    console.log("frame:", file);
  }
}
await browser.close();
