// Row 38: a field edit's message. On a Project of ines's with Start date and Target date and one dated item (rows-23-38-39-walk.ts made it), change only the start date from the roadmap's popover and read what the page says.
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE!);
const base = "http://127.0.0.1:8811";
const ines = JSON.parse(readFileSync(`${process.env.TMPDIR}/seed-ines.json`, "utf8"));
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => { throw new Error("no browser"); });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addCookies([{ name: "githost_session", value: ines.session, url: base }]);
const page = await ctx.newPage(); page.setDefaultTimeout(20_000);
page.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
await page.goto(`${base}/users/ines/projects/14/views/1?layout=roadmap`);
const forms = await page.evaluate(() => [...document.querySelectorAll("form")].filter((f) => f.querySelector('input[type="date"]')).map((f) => ({ id: f.id, inPopover: !!f.closest("[popover]"), popover: f.closest("[popover]")?.id ?? null, inputs: [...f.querySelectorAll("input,button")].map((i) => `${i.tagName}:${i.getAttribute("type") ?? ""}:${i.getAttribute("name") ?? ""}=${(i as HTMLInputElement).value}`) })));
console.log(JSON.stringify(forms));
const pop = forms[0]?.popover;
if (pop) {
  await page.locator(`[popovertarget="${pop}"]`).first().click();
  const f = page.locator(`#${pop} form`).first();
  const d = f.locator('input[type="date"]').first();
  const was = await d.inputValue();
  const next = new Date(Date.parse(was) + 3 * 864e5).toISOString().slice(0, 10);
  await d.fill(next);
  await Promise.all([page.waitForLoadState("load"), f.locator("button[type=submit], button:not([type])").first().click()]);
  await page.waitForTimeout(800);
  console.log("changed", was, "→", next, "| the page said:", JSON.stringify((await page.locator(".flash, [role=status], [role=alert]").allInnerTexts()).map((t: string) => t.replace(/\s+/g, " ").trim()).filter(Boolean)));
  const cdp = await ctx.newCDPSession(page);
  const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (fr: { data: string }) => done(fr.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1440, maxHeight: 900 }); });
  writeFileSync(`${process.env.TMPDIR}/frames/leftover-set-words.png`, Buffer.from(data, "base64"));
}
await browser.close();
