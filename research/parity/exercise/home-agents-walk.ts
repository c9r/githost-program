// Home (branches.md row 20; home-feed's 372031ad25) and the Agents pages (row 25; team-pages' 10839fe4b3, and a
// repository's Agents page, 884382d708) as ines reads them on a shared instance, at 1440 and 390, and as a
// stranger signed out. It changes nothing: it reads, and takes pictures into $TMPDIR/frames.
//
//   PLAYWRIGHT_CORE=… SEED=$TMPDIR/seed-ines.json BASE=http://127.0.0.1:8811 node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const ines = JSON.parse(readFileSync(process.env.SEED!, "utf8"));
// The error isn't passed on: it holds the browser's address, with a credential in it.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addCookies([{ name: "githost_session", value: ines.session, url: base }]);
const page = await context.newPage();
page.setDefaultTimeout(30_000);
const errors: string[] = [];
page.on("pageerror", (e: Error) => errors.push(e.message));
let failed = 0;
const check = (what: string, ok: boolean, saw?: unknown) => {
  if (!ok) failed++;
  console.log(ok ? "ok  " : "FAIL", what, saw === undefined ? "" : JSON.stringify(saw));
};
const shot = async (p: any, file: string) => {
  const cdp = await p.context().newCDPSession(p);
  const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1440, maxHeight: 1000 }); });
  await cdp.detach();
  writeFileSync(`${process.env.TMPDIR}/frames/${file}.png`, Buffer.from(data, "base64"));
};
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();
const main = async (p: any = page) => tidy(await p.locator("main").first().innerText());
const heads = async (p: any = page) => (await p.locator("main h2").allInnerTexts()).map(tidy);
const wide = async (p: any = page) => p.evaluate(() => (globalThis as any).document.documentElement.scrollWidth);
const step = async (what: string, run: () => Promise<void>) => {
  try { await run(); } catch (e) { check(`${what}: stopped`, false, e instanceof Error ? e.message.slice(0, 300) : "no reason given"); }
};

await step("Home", async () => {
  await page.goto(`${base}/`);
  const says = await main();
  console.log("SAW Home's headings:", JSON.stringify(await heads()));
  console.log("SAW Home's opening:", JSON.stringify(says.slice(0, 600)));
  check("Home: an opening line answers how the work is going", says.length > 0 && !/couldn.t read/i.test(says.slice(0, 200)), says.slice(0, 200));
  check("Home: what's gone wrong, what comes first, Ready for you, and spend, each as a part", ["gone wrong|went wrong|wrong", "comes first|first", "ready for you", "spen|cost"].every((w) => new RegExp(w, "i").test(says)), await heads());
  check("Home: a stuck agent you answer for is in Ready for you or what's gone wrong", /didn.t start|budget|stopped|couldn.t|out of budget|used up/i.test(says), says.match(/.{0,80}(didn.t start|budget|stopped|used up).{0,80}/i)?.[0] ?? "");
  check("Home: Ready for you isn't counted, and offers Show all", !/Ready for you \d/.test(says) && /Show all/i.test(says), says.match(/Ready for you.{0,160}/)?.[0] ?? "");
  await shot(page, "home-1440");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/`);
  check("Home at 390 fits its width", (await wide()) <= 390, await wide());
  await shot(page, "home-390");
  await page.setViewportSize({ width: 1440, height: 900 });
});

await step("/agents", async () => {
  await page.goto(`${base}/agents`);
  const says = await main();
  console.log("SAW /agents' headings:", JSON.stringify(await heads()));
  console.log("SAW /agents' opening:", JSON.stringify(says.slice(0, 500)));
  check("/agents: ready for you, then going wrong", /ready for you/i.test(says) && /going wrong|gone wrong/i.test(says), await heads());
  check("/agents: no \"No agents yet\" for someone with agents", !/No agents yet/i.test(says));
  await shot(page, "agents-1440");
  await page.goto(`${base}/agents/tree`);
  check("/agents/tree reads", (await main()).length > 50, (await main()).slice(0, 200));
  await page.setViewportSize({ width: 390, height: 844 });
  for (const at of ["/agents", "/agents/tree"]) {
    await page.goto(base + at);
    check(`${at} at 390 fits its width`, (await wide()) <= 390, await wide());
  }
  await shot(page, "agents-tree-390");
  await page.setViewportSize({ width: 1440, height: 900 });
});

await step("a repository's Agents page", async () => {
  await page.goto(`${base}/geo/orbit`);
  const tab = page.locator("nav a", { hasText: /^Agents/ });
  check("a repository has an Agents tab", (await tab.count()) > 0, (await page.locator("nav a").allInnerTexts()).map(tidy).slice(0, 14));
  if ((await tab.count()) === 0) return;
  await tab.first().click();
  await page.waitForLoadState("load");
  check("and it opens the agents working there", (await main()).length > 50, { at: page.url().replace(base, ""), says: (await main()).slice(0, 300) });
  await shot(page, "repo-agents");
});

await step("signed out", async () => {
  const stranger = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  for (const at of ["/", "/agents"]) {
    await stranger.goto(base + at);
    console.log(`SAW signed out, ${at}:`, stranger.url().replace(base, ""), JSON.stringify(tidy(await stranger.locator("body").innerText()).slice(0, 160)));
  }
  await stranger.goto(`${base}/agents`);
  check("signed out, /agents asks you to sign in", new URL(stranger.url()).pathname === "/signin", stranger.url().replace(base, ""));
  await stranger.context().close();
});

check("no script errors", errors.length === 0, errors.slice(0, 3));
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
