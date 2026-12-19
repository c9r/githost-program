// Whom a review comment reaches, in a browser (branches.md row 36; reach-review's e727c8ac0c): the reach line under
// the review form's note, a line comment's box and a reply box, for a writer (ines) and for a reader (rhea), at 1440
// and 390. ines makes a public repository, a pull request in it, and an agent of hers with push there; the shared
// server has no runner, so the agent is stopped, the only state it can be in here.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 NAME=reach-check node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const seedOf = (login: string) => JSON.parse(readFileSync(`${process.env.SEEDS}/seed-${login}.json`, "utf8"));
const ines = seedOf("ines");
const rhea = seedOf("rhea");
const name = process.env.NAME ?? "reach-check";
const R = `ines/${name}`;
const BOT = `ines/${name}-bot`;
const rest = async (method: string, path: string, body?: unknown, token = ines.token): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};

// Made once: the repository, the agent and its access (a second run finds them).
if ((await fetch(`${base}/api/v3/repos/${R}`, { headers: { authorization: `Bearer ${ines.token}` } })).status === 404)
  await rest("POST", "/api/v3/user/repos", { name, private: false, auto_init: true });
await rest("POST", "/api/v3/user/agents", { name: `${name}-bot` }).catch(() => undefined);
await rest("PUT", `/api/v3/repos/${R}/collaborators/${encodeURIComponent(BOT)}`, { permission: "push" });
const main = await rest("GET", `/api/v3/repos/${R}/git/ref/heads/main`);
const branch = `notes-${Date.now().toString(36)}`;
await rest("POST", `/api/v3/repos/${R}/git/refs`, { ref: `refs/heads/${branch}`, sha: main.object.sha });
await rest("PUT", `/api/v3/repos/${R}/contents/notes.md`, { message: "Add notes", branch, content: Buffer.from("# Notes\n\nOne line.\nAnother line.\n").toString("base64") });
const pull = await rest("POST", `/api/v3/repos/${R}/pulls`, { title: "Add notes", head: branch, base: "main" });
const P = `${base}/${R}/pull/${pull.number}`;
console.log("pull request", `${R}#${pull.number}`);

// The error isn't passed on: it holds the browser's address, with a credential in it.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
let failed = 0;
const check = (what: string, ok: boolean, saw?: unknown) => {
  if (!ok) failed++;
  console.log(ok ? "ok  " : "FAIL", what, saw === undefined ? "" : JSON.stringify(saw));
};
const words = (t: string) => t.replace(/\s+/g, " ").trim();
async function as(seed: any, width: number) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  await context.addCookies([{ name: "githost_session", value: seed.session, url: base }]);
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);
  page.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
  const frame = async (file: string) => {
    const cdp = await context.newCDPSession(page);
    const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: width, maxHeight: 1000 }); });
    await cdp.detach();
    writeFileSync(`${process.env.TMPDIR}/frames/reach-${file}.png`, Buffer.from(data, "base64"));
  };
  return { context, page, frame };
}
/** Types into a box and reads the reach rows that appear under it in the same form. */
async function reach(page: any, box: any, text: string): Promise<string[]> {
  await box.click();
  await page.keyboard.press("ControlOrMeta+End");
  await page.keyboard.type(text, { delay: 15 });
  const rows = box.locator("xpath=ancestor::form[1]").locator(".reach-row");
  await rows.first().waitFor({ timeout: 15_000 }).catch(() => undefined);
  await page.waitForTimeout(500);
  return (await rows.allInnerTexts()).map(words);
}
const stopped = `${BOT} is stopped. It reads this when ines starts it again.`;
const part = async (what: string, run: () => Promise<void>) => {
  try { await run(); } catch (e) { check(`${what}: stopped`, false, e instanceof Error ? e.message.slice(0, 300) : "no reason given"); }
};

// ines, who may write, at 1440.
{
  const { page, frame, context } = await as(ines, 1440);
  await part("review form", async () => {
    await page.goto(P);
    const box = page.locator(".rf-form textarea[name=body]").first();
    const rows = await reach(page, box, `Please look again, @${BOT} and @rhea `);
    check("the review note names the agent and its state", rows.length === 1 && rows[0]!.startsWith(stopped), rows);
    check("a person mentioned gets no row", !rows.some((r) => r.includes("rhea")), rows);
    check("Start it… goes to the agent", (await page.locator(".rf-form .reach-row a.reach-go").first().getAttribute("href").catch(() => null)) === `/agents/${BOT}`);
    check("focus stays in the note", await box.evaluate((e: Element) => e === document.activeElement));
    const live = words(await page.locator(".rf-form [data-reach-live]").first().innerText().catch(() => ""));
    check("the live region says it as the row does", live.startsWith(stopped), live);
    await frame("review-form");
  });
  await part("line comment", async () => {
    await page.goto(`${P}/files`);
    await Promise.all([page.waitForURL(/line=/), page.locator(`a[aria-label="Comment on new line 3 of notes.md"]`).click()]);
    await page.waitForLoadState("load");
    const box = page.locator(".line-form textarea").first();
    await box.waitFor();
    const rows = await reach(page, box, `\n@${BOT} is this right? `);
    check("a line comment's box names the agent", rows.length === 1 && rows[0]!.startsWith(stopped), rows);
    await frame("line-comment");
    await Promise.all([page.waitForLoadState("load"), page.locator(".line-form button[value=single]").click()]);
  });
  await part("reply", async () => {
    await page.goto(`${P}/files`);
    await page.locator("details.thread-reply summary").first().click();
    const rows = await reach(page, page.locator("details.thread-reply textarea").first(), `@${BOT} one more thing `);
    check("a reply box names the agent", rows.length === 1 && rows[0]!.startsWith(stopped), rows);
    await frame("reply");
  });
  // A review that asked agents to look now says so in its verb; only an asleep or working agent is asked, and the
  // shared server has neither (no runner), so that mark isn't walked here.
  await context.close();
}

// ines at 390: the line fits.
{
  const { page, frame, context } = await as(ines, 390);
  await part("phone", async () => {
    await page.goto(P);
    const rows = await reach(page, page.locator(".rf-form textarea[name=body]").first(), `@${BOT} `);
    check("390: the row is there", rows.length === 1, rows);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    check("390: fits", w <= 390, w);
    await page.locator(".rf-form .reach-row").first().scrollIntoViewIfNeeded();
    await frame("phone");
  });
  await context.close();
}

// rhea, who may only read: she's told no more than "may not read this right away".
{
  const { page, frame, context } = await as(rhea, 1440);
  await part("reader", async () => {
    await page.goto(P);
    const boxes = page.locator("form textarea[name=body]");
    console.log("reader's boxes:", await boxes.count());
    const rows = await reach(page, boxes.last(), `@${BOT} could you look? `);
    check("a reader is told only that it may not read this right away", rows.length === 1 && rows[0] === `${BOT} may not read this right away.`, rows);
    check("a reader isn't offered Start it…", (await page.locator(".reach-row a.reach-go").count()) === 0);
    await frame("reader");
  });
  await context.close();
}
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
