// Two leftovers, in a browser:
// - Row 23: an issue file's row in the Issues list (its column), and its page at 390 (whose it is).
//   ines writes issues/<name>.md in ines/reach-check with state doing and herself assigned.
// - Row 38: a field edit's message. On the Project that rows-23-38-39-walk.ts made (PROJECT, with Start date and
//   Target date), change one date in the item's pane and read what the page says: it should name only what changed,
//   with the date as people write it.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 PROJECT=14 node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const ines = JSON.parse(readFileSync(`${process.env.SEEDS}/seed-ines.json`, "utf8"));
const R = "ines/reach-check";
const name = `trip-${Date.now().toString(36)}`;
const rest = async (method: string, path: string, body?: unknown): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${ines.token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};
await rest("PUT", `/api/v3/repos/${R}/contents/issues/${name}.md`, {
  message: `File ${name}`,
  content: Buffer.from(`---\nstate: doing\nassignees: [ines]\n---\n\n# Pack for the lake day ${name}\n\nTowels, the cooler, sunscreen.\n`).toString("base64"),
});

const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
let failed = 0;
const check = (what: string, ok: boolean, saw?: unknown) => {
  if (!ok) failed++;
  console.log(ok ? "ok  " : "FAIL", what, saw === undefined ? "" : JSON.stringify(saw));
};
const words = (t: string) => t.replace(/\s+/g, " ").trim();
const part = async (what: string, go: () => Promise<void>) => {
  try { await go(); } catch (e) { check(`${what}: stopped`, false, e instanceof Error ? e.message.slice(0, 300) : "no reason given"); }
};
async function as(width: number) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  await context.addCookies([{ name: "githost_session", value: ines.session, url: base }]);
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);
  page.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
  const frame = async (file: string) => {
    const cdp = await context.newCDPSession(page);
    const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: width, maxHeight: 1000 }); });
    await cdp.detach();
    writeFileSync(`${process.env.TMPDIR}/frames/leftover-${file}.png`, Buffer.from(data, "base64"));
  };
  return { context, page, frame };
}

let href: string | null = null;
{
  const { page, frame, context } = await as(1440);
  await part("23: the issue file's row", async () => {
    await page.goto(`${base}/${R}/issues`);
    const row = page.locator("main li, main tr").filter({ hasText: name }).first();
    await row.waitFor({ timeout: 20_000 });
    const t = words(await row.innerText());
    href = await row.locator("a").first().getAttribute("href");
    console.log("row:", t, "|", href);
    check("23: the issue file's row has a number", /#\d+/.test(t), t);
    check("23: and its column", /\bDoing\b/i.test(t), t);
    await row.scrollIntoViewIfNeeded();
    await frame("file-issue-row");
  });
  await part("38: a field edit's message", async () => {
    const P = `${base}/users/ines/projects/${process.env.PROJECT ?? 14}/views/1`;
    await page.goto(`${P}?pane=issue&itemId=1`);
    const pane = page.locator("[role=dialog], aside, .pane").filter({ has: page.locator('input[type="date"]') }).first();
    const inputs = pane.locator('input[type="date"]');
    console.log("date inputs in the pane:", await inputs.count());
    const first = inputs.first();
    const was = await first.inputValue();
    const next = new Date(Date.parse(was || "2026-12-20") + 3 * 864e5).toISOString().slice(0, 10);
    await first.fill(next);
    const form = first.locator("xpath=ancestor::form[1]");
    const submit = form.locator("button[type=submit], button:not([type])").first();
    if (await submit.count()) await Promise.all([page.waitForLoadState("load"), submit.click()]);
    else await Promise.all([page.waitForLoadState("load"), first.press("Enter")]);
    await page.waitForTimeout(800);
    const said = (await page.locator(".flash, [role=status], [role=alert]").allInnerTexts()).map(words).filter(Boolean);
    console.log("changed", was, "→", next, "| the page said:", JSON.stringify(said));
    check("38: the message names the date that changed, as people write it", said.some((x) => /Start date/.test(x) && /[A-Z][a-z]{2} \d{1,2}/.test(x)), said);
    check("38: and not the date that didn't", !said.some((x) => /Target date/.test(x)), said);
    await frame("set-words");
  });
  await context.close();
}
{
  const { page, frame, context } = await as(390);
  await part("23: the issue file at 390", async () => {
    if (href === null) throw new Error("no row to open");
    await page.goto(`${base}${href}`);
    const facts = words(await page.locator(".issue-facts").first().innerText().catch(() => ""));
    check("23: the issue file says whose it is, in one line", /^(Assigned to .+|No one assigned)/.test(facts), facts);
    check("23: fits", (await page.evaluate(() => document.documentElement.scrollWidth)) <= 390);
    await frame("file-issue-phone");
  });
  await context.close();
}
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
