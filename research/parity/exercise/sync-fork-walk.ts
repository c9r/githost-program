// Sync fork, when it can and when it can't, in a browser (branches.md row 24; repo-pages' 042b467822). rhea makes a
// public repository; ines forks it. Each case is a fresh pair, so one doesn't set up the next:
//   behind    the original moved on: Sync fork brings the fork up to date.
//   diverged  both moved on, different files: "Syncing merges the two", and it does.
//   conflict  both changed the same line: nothing changes, and the page says so.
// Also: the Code page says the same; rhea, who can't push to ines's fork, sees where it stands and no Sync fork;
// the original's Forks list names the fork; at 390 the line fits.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 NAME=sync-check node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const seedOf = (login: string) => JSON.parse(readFileSync(`${process.env.SEEDS}/seed-${login}.json`, "utf8"));
const ines = seedOf("ines");
const rhea = seedOf("rhea");
const stamp = Date.now().toString(36);
const prefix = `${process.env.NAME ?? "sync-check"}-${stamp}`;
const rest = async (method: string, path: string, body: unknown, token: string): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};
/** Writes a file on a repository's main, as whoever's token. */
async function put(repo: string, path: string, text: string, token: string) {
  const at = await fetch(`${base}/api/v3/repos/${repo}/contents/${path}`, { headers: { authorization: `Bearer ${token}` } });
  const sha = at.ok ? (await at.json()).sha : undefined;
  await rest("PUT", `/api/v3/repos/${repo}/contents/${path}`, { message: `Change ${path}`, content: Buffer.from(text).toString("base64"), ...(sha ? { sha } : {}) }, token);
}
/** A repository of rhea's, and ines's fork of it. */
async function pair(kind: string): Promise<{ original: string; fork: string }> {
  const name = `${prefix}-${kind}`;
  await rest("POST", "/api/v3/user/repos", { name, private: false, auto_init: true }, rhea.token);
  await put(`rhea/${name}`, "notes.md", "# Notes\n\nThe first line.\n", rhea.token);
  const f = await rest("POST", `/api/v3/repos/rhea/${name}/forks`, {}, ines.token);
  for (let i = 0; i < 20; i++) {
    if ((await fetch(`${base}/api/v3/repos/${f.full_name}`, { headers: { authorization: `Bearer ${ines.token}` } })).ok) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  return { original: `rhea/${name}`, fork: f.full_name };
}

const behind = await pair("behind");
await put(behind.original, "later.md", "Added later.\n", rhea.token);
const diverged = await pair("diverged");
await put(diverged.original, "theirs.md", "rhea's.\n", rhea.token);
await put(diverged.fork, "mine.md", "ines's.\n", ines.token);
const conflict = await pair("conflict");
await put(conflict.original, "notes.md", "# Notes\n\nrhea's first line.\n", rhea.token);
await put(conflict.fork, "notes.md", "# Notes\n\nines's first line.\n", ines.token);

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
    writeFileSync(`${process.env.TMPDIR}/frames/sync-${file}.png`, Buffer.from(data, "base64"));
  };
  return { context, page, frame };
}
const part = async (what: string, go: () => Promise<void>) => {
  try { await go(); } catch (e) { check(`${what}: stopped`, false, e instanceof Error ? e.message.slice(0, 300) : "no reason given"); }
};
const standing = async (page: any) => words(await page.locator(".fork-at").first().innerText().catch(() => ""));
const flash = async (page: any) => (await page.locator(".flash, [role=alert], [role=status]").allInnerTexts()).map(words).filter(Boolean).join(" | ");
const mainOf = async (repo: string) => (await rest("GET", `/api/v3/repos/${repo}/git/ref/heads/main`, undefined, ines.token)).object.sha as string;
const files = async (repo: string) => (await rest("GET", `/api/v3/repos/${repo}/contents/`, undefined, ines.token)).map((f: any) => f.name).sort();

{
  const { page, frame, context } = await as(ines, 1440);
  await part("behind", async () => {
    await page.goto(`${base}/${behind.fork}`);
    const s = await standing(page);
    check("behind: says it's 1 commit behind the original, by name", s.includes(`main is 1 commit behind ${behind.original}.`), s);
    check("behind: offers Sync fork", (await page.getByRole("button", { name: "Sync fork" }).count()) === 1);
    await frame("behind");
    await Promise.all([page.waitForLoadState("load"), page.getByRole("button", { name: "Sync fork" }).click()]);
    const said = await flash(page);
    console.log("behind, after Sync fork:", said, "|", await standing(page));
    check("behind: now up to date", (await standing(page)).includes(`main is up to date with ${behind.original}`), await standing(page));
    check("behind: the fork's main is the original's", (await mainOf(behind.fork)) === (await mainOf(behind.original)));
    check("behind: no Sync fork once up to date", (await page.getByRole("button", { name: "Sync fork" }).count()) === 0);
    await frame("behind-synced");
    await page.goto(`${base}/${behind.fork}/tree/main`);
    console.log("Code page:", await standing(page));
  });
  await part("diverged", async () => {
    await page.goto(`${base}/${diverged.fork}/tree/main`);
    const s = await standing(page);
    check("diverged, on Code: 1 ahead and 1 behind, and syncing merges the two", s.includes(`main is 1 commit ahead of and 1 commit behind ${diverged.original}.`) && s.includes("Syncing merges the two."), s);
    await Promise.all([page.waitForLoadState("load"), page.getByRole("button", { name: "Sync fork" }).click()]);
    const said = await flash(page);
    console.log("diverged, after Sync fork:", said, "|", await standing(page));
    const have = await files(diverged.fork);
    check("diverged: the fork has both files", have.includes("mine.md") && have.includes("theirs.md"), have);
    check("diverged: no longer behind", !(await standing(page)).includes("behind"), await standing(page));
    await frame("diverged-synced");
  });
  await part("conflict", async () => {
    await page.goto(`${base}/${conflict.fork}`);
    const before = await mainOf(conflict.fork);
    await Promise.all([page.waitForLoadState("load"), page.getByRole("button", { name: "Sync fork" }).click()]);
    const said = await flash(page);
    console.log("conflict, after Sync fork:", said, "|", await standing(page));
    check("conflict: the page says it couldn't, and why", /conflict|same lines|by hand/i.test(said), said);
    check("conflict: nothing changed", (await mainOf(conflict.fork)) === before);
    check("conflict: still 1 ahead and 1 behind", (await standing(page)).includes("1 commit ahead of and 1 commit behind"), await standing(page));
    await frame("conflict");
  });
  await part("forks list", async () => {
    await page.goto(`${base}/${behind.original}/forks`);
    const t = words(await page.locator("main").innerText());
    check("the original's Forks list names the fork", t.includes(behind.fork), t.slice(0, 300));
    await page.goto(`${base}/${behind.original}`);
    const link = await page.locator(`main a[href="/${behind.original}/forks"]`).count();
    check("the original's Overview links to its forks", link > 0, link);
  });
  await context.close();
}
{
  const { page, frame, context } = await as(rhea, 1440);
  await part("someone who can't push", async () => {
    await page.goto(`${base}/${conflict.fork}`);
    const s = await standing(page);
    check("rhea sees where ines's fork stands", s.includes(`1 commit ahead of and 1 commit behind ${conflict.original}`), s);
    check("rhea isn't offered Sync fork", (await page.getByRole("button", { name: "Sync fork" }).count()) === 0);
    check("nor told syncing merges the two", !s.includes("Syncing"), s);
    await frame("not-yours");
  });
  await context.close();
}
{
  const { page, frame, context } = await as(ines, 390);
  await part("phone", async () => {
    await page.goto(`${base}/${conflict.fork}`);
    await page.locator(".fork-at").first().scrollIntoViewIfNeeded();
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    check("390: fits", w <= 390, w);
    await frame("phone");
  });
  await context.close();
}
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
