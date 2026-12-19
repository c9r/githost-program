// Two rows' pages, in a browser:
// - Row 22: a repository's Members page (settings-pages' a7cd0a7c2b, githost/githost#302), grouped by role in GitHub's
//   order. An organization agent's row says what its grant limited and that a team's role doesn't reach it. On
//   um-check/site as it is, plus a fresh private repository of um-check's where um-team has Write and um-orgbot2 is added
//   directly with Write, so the "added directly, limited to … by its grant" row shows.
// - Row 24: the reworked Overview and /repos, and the Code views on a phone: one menu named for the current view.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const seedOf = (login: string) => JSON.parse(readFileSync(`${process.env.SEEDS}/seed-${login}.json`, "utf8"));
const ines = seedOf("ines");
const rhea = seedOf("rhea");
const rest = async (method: string, path: string, body?: unknown): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${ines.token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};
const fresh = `members-check-${Date.now().toString(36)}`;
await rest("POST", "/api/v3/orgs/um-check/repos", { name: fresh, private: true, auto_init: true });
await rest("PUT", `/api/v3/orgs/um-check/teams/um-team/repos/um-check/${fresh}`, { permission: "push" });
await rest("PUT", `/api/v3/repos/um-check/${fresh}/collaborators/${encodeURIComponent("um-check/um-orgbot2")}`, { permission: "push" });
await rest("PUT", `/api/v3/repos/um-check/${fresh}/collaborators/${encodeURIComponent("um-check/um-orgbot")}`, { permission: "push" }).catch((e) => console.log("um-orgbot direct:", String(e).slice(0, 160)));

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
    writeFileSync(`${process.env.TMPDIR}/frames/mf-${file}.png`, Buffer.from(data, "base64"));
  };
  return { context, page, frame };
}
const groups = async (page: any) => (await page.locator(".sheet-group-h").allInnerTexts()).map(words);
const row = async (page: any, login: string) => words(await page.locator(`li[data-login="${login}"]`).first().innerText().catch(() => ""));
const fits = async (page: any) => page.evaluate(() => document.documentElement.scrollWidth);
const ORDER = ["Admin", "Maintain", "Write", "Triage", "Read"];
const inOrder = (gs: string[]) => {
  const at = gs.map((g) => ORDER.findIndex((o) => g.startsWith(o)));
  return at.every((i) => i >= 0) && at.every((i, k) => k === 0 || i > at[k - 1]!);
};

{
  const { page, frame, context } = await as(ines, 1440);
  await part("Members, um-check/site", async () => {
    await page.goto(`${base}/um-check/site/people`);
    const gs = await groups(page);
    check("site: groups in GitHub's order", inOrder(gs), gs);
    const bot = await row(page, "um-check/um-orgbot");
    check("site: um-orgbot holds Read by its grant, and um-team's Write doesn't reach it", bot.includes("by its grant") && bot.includes("team um-team's Write doesn't reach agents"), bot);
    check("site: rhea via team um-team, also Read as a member", (await row(page, "rhea")).includes("via team um-team") && (await row(page, "rhea")).includes("also Read as a member of um-check"), await row(page, "rhea"));
    await frame("members-site");
  });
  await part("Members, fresh", async () => {
    await page.goto(`${base}/um-check/${fresh}/people`);
    const gs = await groups(page);
    check("fresh: groups in GitHub's order", inOrder(gs), gs);
    const two = await row(page, "um-check/um-orgbot2");
    check("fresh: um-orgbot2 added directly, limited by its grant", /added directly, limited to \w+ by its grant/.test(two), two);
    const one = await row(page, "um-check/um-orgbot");
    console.log("fresh: um-orgbot:", one);
    console.log("fresh: groups and rows:", words(await page.locator(".sheet.people").innerText()));
    await frame("members-fresh");
  });
  await part("Overview and /repos", async () => {
    await page.goto(`${base}/geo/orbit`);
    console.log("Overview headings:", JSON.stringify((await page.locator("main h2, main h3").allInnerTexts()).map(words)));
    console.log("Overview:", words(await page.locator("main").innerText()).slice(0, 700));
    await frame("overview");
    await page.goto(`${base}/repos`);
    console.log("/repos:", words(await page.locator("main").innerText()).slice(0, 700));
    await frame("repos");
  });
  await context.close();
}
{
  const { page, frame, context } = await as(rhea, 1440);
  await part("Members, as a member", async () => {
    const r = await page.goto(`${base}/um-check/site/people`);
    console.log("rhea, a member with Write via the team:", r?.status(), words(await page.locator("main").innerText()).slice(0, 300));
    await frame("members-rhea");
  });
  await context.close();
}
{
  const { page, frame, context } = await as(ines, 390);
  await part("phone", async () => {
    await page.goto(`${base}/um-check/site/people`);
    check("390: Members fits", (await fits(page)) <= 390, await fits(page));
    await frame("members-phone");
    for (const [path, current] of [["geo/orbit/commits", "Commits"], ["geo/orbit/activity", "Activity"]] as const) {
      await page.goto(`${base}/${path}`);
      // On a phone the Code views' row is hidden and one menu, named for the current view, takes its place.
      const row = await page.locator('nav.underline-nav[aria-label="Code"]').isVisible().catch(() => false);
      const menu = page.locator("main button[popovertarget]", { hasText: current }).first();
      check(`390, ${current}: the views' row is hidden, a menu named ${current} instead`, !row && (await menu.isVisible()), { row });
      await menu.click();
      const pop = page.locator("[popover]:popover-open").first();
      const items = (await pop.locator("a").allInnerTexts()).map(words);
      check(`390, ${current}: the menu has every Code view`, ["Files", "Branches", "Tags", "Releases", "Commits", "Compare", "Activity"].every((v) => items.includes(v)), items);
      check(`390, ${current}: the page fits`, (await fits(page)) <= 390, await fits(page));
      await frame(`codeviews-${current.toLowerCase()}`);
      const other = current === "Commits" ? "Branches" : "Commits";
      await Promise.all([page.waitForLoadState("load"), pop.locator("a", { hasText: other }).first().click()]);
      check(`390, ${current}: a view in the menu opens`, page.url().includes(`/${other.toLowerCase()}`), page.url());
    }
    await page.goto(`${base}/geo/orbit`);
    check("390: Overview fits", (await fits(page)) <= 390, await fits(page));
    await frame("overview-phone");
    await page.goto(`${base}/repos`);
    check("390: /repos fits", (await fits(page)) <= 390, await fits(page));
    await frame("repos-phone");
  });
  await context.close();
}
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
