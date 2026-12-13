// A use pass on the decision page, as the person deciding: open it on a phone, tap, undo, send
// feedback; then the same page at desktop width. Frames come from the screencast.
// usage: BASE=… OUT=… SO=<owner's session> SA=<asker's session> PATHNAME=/<o>/<r>/decisions/<file> node decision-walk.ts
import { chromium, type CDPSession, type Page } from "playwright-core";
import fs from "node:fs";

const env = process.env as Record<string, string>;
const { BASE, OUT, SO, SA, PATHNAME } = env;
const b = await chromium.connectOverCDP(env.PROGRAM_BROWSER);

function frame(cdp: CDPSession, w: number, h: number): Promise<string> {
  return new Promise((res) => {
    cdp.once("Page.screencastFrame", async (f) => {
      await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
      res(f.data);
    });
    void cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: h });
  });
}

async function shot(p: Page, cdp: CDPSession, w: number, name: string, full = true): Promise<void> {
  await p.waitForTimeout(400);
  const h = full ? Math.min(await p.evaluate(() => document.documentElement.scrollHeight), 2600) : 844;
  await p.setViewportSize({ width: w, height: h });
  await p.waitForTimeout(300);
  const d = await frame(cdp, w, h);
  await cdp.send("Page.stopScreencast");
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(d, "base64"));
  const t = (await p.locator("main").innerText()).replace(/\n+/g, " | ");
  console.log(`== ${name} ${p.url().replace(BASE, "")}\n${t.slice(0, 900)}`);
  await p.setViewportSize({ width: w, height: 844 });
}

async function open(session: string, w: number, scheme: "light" | "dark"): Promise<{ p: Page; cdp: CDPSession; close: () => Promise<void> }> {
  const ctx = await b.newContext({ viewport: { width: w, height: 844 }, colorScheme: scheme });
  await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  return { p, cdp, close: () => ctx.close() };
}

// The owner, on a phone, in the dark.
const phone = await open(SO, 390, "dark");
let t0 = Date.now();
await phone.p.goto(BASE + PATHNAME);
console.log(`load ${Date.now() - t0} ms`);
await shot(phone.p, phone.cdp, 390, "d-1-open-390d", false);
await shot(phone.p, phone.cdp, 390, "d-1-open-390d-full");
if (env.STALE === "1") {
  // Someone else changes the file after the page loaded (the caller does it between these
  // two steps, when the script pauses on STALE_WAIT); the tap must then be refused.
  while (!fs.existsSync(env.STALE_WAIT)) await phone.p.waitForTimeout(200);
  await phone.p.locator("button.dc-choice.rec").first().click();
  await phone.p.waitForLoadState("load");
  await shot(phone.p, phone.cdp, 390, "d-0-stale-390d", false);
  await phone.close();
  await b.close();
  process.exit(0);
}
const rec = phone.p.locator("button.dc-choice.rec").first();
t0 = Date.now();
await rec.click();
await phone.p.waitForLoadState("load");
console.log(`decide ${Date.now() - t0} ms`);
await shot(phone.p, phone.cdp, 390, "d-2-decided-390d", false);
const undo = phone.p.getByRole("button", { name: /undo/i }).first();
if (await undo.count()) {
  await undo.click();
  await phone.p.waitForLoadState("load");
  await shot(phone.p, phone.cdp, 390, "d-3-undone-390d", false);
}
const note = phone.p.locator("#dc-note");
if (await note.count()) {
  await phone.p.locator("summary", { hasText: "Send feedback" }).click();
  await note.fill("Neither yet: measure FTS5 on the 600 MB repository first.");
  await phone.p.getByRole("button", { name: /send feedback/i }).first().click();
  await phone.p.waitForLoadState("load");
  await shot(phone.p, phone.cdp, 390, "d-4-feedback-390d", false);
}
await phone.close();

// The asker sees the feedback in For you.
const asker = await open(SA, 1440, "light");
await asker.p.goto(BASE + PATHNAME.replace(/\/decisions\/.*$/, "/record"));
await shot(asker.p, asker.cdp, 1440, "d-5-asker-record-1440");
await asker.p.goto(BASE + PATHNAME);
await shot(asker.p, asker.cdp, 1440, "d-6-asker-decision-1440");
await asker.close();

// The owner at a desk.
const desk = await open(SO, 1440, "light");
await desk.p.goto(BASE + PATHNAME);
await shot(desk.p, desk.cdp, 1440, "d-7-owner-1440");
await desk.close();
await b.close();
