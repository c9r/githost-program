// Rows 23, 38 and 39 of branches.md, in a browser:
// - 23: the Issues list (issue files with their column), an issue on a phone (whose it is, in one line), the wording.
// - 38: a fresh Project of ines's with no date fields: its roadmap says why it's empty and offers "Add date fields";
//   adding them, then giving an item dates, puts it on the roadmap. The project head at 1440 and 390.
// - 39: the front page, signed out, whole, at 1440 and 390.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const ines = JSON.parse(readFileSync(`${process.env.SEEDS}/seed-ines.json`, "utf8"));
const REPO = process.env.REPO ?? "geo/orbit";
const gql = async (query: string, variables: Record<string, unknown> = {}): Promise<any> => {
  const r = await fetch(`${base}/api/graphql`, { method: "POST", headers: { authorization: `Bearer ${ines.token}`, "content-type": "application/json" }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 300));
  return j.data;
};
const rest = async (method: string, path: string, body?: unknown): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${ines.token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};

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
async function as(width: number, signedIn = true) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  if (signedIn) await context.addCookies([{ name: "githost_session", value: ines.session, url: base }]);
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);
  page.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
  const frame = async (file: string) => {
    const cdp = await context.newCDPSession(page);
    const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: width, maxHeight: 1000 }); });
    await cdp.detach();
    writeFileSync(`${process.env.TMPDIR}/frames/r${file}.png`, Buffer.from(data, "base64"));
  };
  return { context, page, frame };
}
const fits = async (page: any) => page.evaluate(() => document.documentElement.scrollWidth);
const board = (t: string) => [...t.matchAll(/.{0,40}\bthe board\b.{0,40}/gi)].map((m) => m[0]);

// Row 23.
let fileIssue: string | null = null;
let plainIssue: string | null = null;
{
  const { page, frame, context } = await as(1440);
  await part("23: Issues", async () => {
    await page.goto(`${base}/${REPO}/issues`);
    const rows = await page.locator("main li, main tr").filter({ has: page.locator('a[href*="/issues/"]') }).evaluateAll((ls: Element[]) =>
      ls.map((l) => ({ text: (l as HTMLElement).innerText.replace(/\s+/g, " ").trim().slice(0, 140), href: l.querySelector<HTMLAnchorElement>('a[href*="/issues/"]')!.getAttribute("href")! })));
    console.log("Issues rows:", rows.length);
    for (const r of rows.slice(0, 12)) console.log("  ", r.href, "|", r.text);
    const files = rows.filter((r: any) => !/\/issues\/\d+$/.test(r.href));
    fileIssue = files[0]?.href ?? null;
    plainIssue = rows.find((r: any) => /\/issues\/\d+$/.test(r.href))?.href ?? null;
    check("23: every row is reached by a number", rows.every((r: any) => /#\d+/.test(r.text)), rows.filter((r: any) => !/#\d+/.test(r.text)).map((r: any) => r.text).slice(0, 3));
    console.log("file issues in the list:", files.length, files.slice(0, 3).map((f: any) => f.text));
    check("23: no \"the board\" on Issues", board(words(await page.locator("main").innerText())).length === 0, board(words(await page.locator("main").innerText())));
    await frame("23-issues");
  });
  await context.close();
}
{
  const { page, frame, context } = await as(390);
  await part("23: an issue on a phone", async () => {
    for (const [what, href] of [["issue", plainIssue], ["file issue", fileIssue]] as const) {
      if (href === null) { console.log(`no ${what} to open`); continue; }
      await page.goto(`${base}${href}`);
      const facts = page.locator(".issue-facts").first();
      const said = words(await facts.innerText().catch(() => ""));
      check(`23, ${what} at 390: whose it is, in one line near the top`, (await facts.isVisible()) && /^(Assigned to .+|No one assigned)/.test(said) && said.includes("Details"), said);
      check(`23, ${what} at 390: fits`, (await fits(page)) <= 390, await fits(page));
      check(`23, ${what}: no "the board"`, board(words(await page.locator("main").innerText())).length === 0, board(words(await page.locator("main").innerText())));
      await frame(`23-${what.replace(" ", "-")}-phone`);
    }
  });
  await context.close();
}

// Row 38.
{
  const me = (await gql("{viewer{id login}}")).viewer;
  const made = (await gql(`mutation($o:ID!,$t:String!){createProjectV2(input:{ownerId:$o,title:$t}){projectV2{id number}}}`, { o: me.id, t: `Roadmap check ${Date.now().toString(36)}` })).createProjectV2.projectV2;
  const issue = await rest("POST", "/api/v3/repos/ines/reach-check/issues", { title: "Plan the trip" });
  await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: made.id, c: issue.node_id });
  const P = `${base}/users/ines/projects/${made.number}`;
  console.log("project", P);
  const { page, frame, context } = await as(1440);
  await part("38: empty roadmap", async () => {
    await page.goto(`${P}/views/1?layout=roadmap`);
    const t = words(await page.locator(".rm-unset").first().innerText());
    check("38: says why it's empty", t.startsWith("Nothing is on this roadmap yet") && t.includes("this project has no date fields"), t);
    check("38: offers Add date fields", (await page.getByRole("button", { name: "Add date fields" }).count()) === 1);
    await frame("38-empty");
    await Promise.all([page.waitForLoadState("load"), page.getByRole("button", { name: "Add date fields" }).click()]);
    const after = words(await page.locator("main").innerText());
    console.log("after Add date fields:", after.slice(0, 500));
    const fields = (await gql(`query($o:String!,$n:Int!){user(login:$o){projectV2(number:$n){fields(first:20){nodes{... on ProjectV2FieldCommon{id name dataType}}}}}}`, { o: "ines", n: made.number })).user.projectV2.fields.nodes;
    const dates = fields.filter((f: any) => f.dataType === "DATE").map((f: any) => f.name);
    check("38: the project now has Start date and Target date", dates.includes("Start date") && dates.includes("Target date"), dates);
    await frame("38-fields-added");
    // An item with dates goes on the roadmap.
    const item = (await gql(`query($o:String!,$n:Int!){user(login:$o){projectV2(number:$n){id items(first:5){nodes{id}}}}}`, { o: "ines", n: made.number })).user.projectV2;
    const today = new Date();
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    for (const [name, days] of [["Start date", 0], ["Target date", 10]] as const) {
      const f = fields.find((x: any) => x.name === name);
      await gql(`mutation($p:ID!,$i:ID!,$f:ID!,$d:Date!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{date:$d}}){projectV2Item{id}}}`, { p: item.id, i: item.items.nodes[0].id, f: f.id, d: iso(new Date(today.getTime() + days * 864e5)) });
    }
    await page.goto(`${P}/views/1?layout=roadmap`);
    const bar = page.locator(".rm-bar").first();
    check("38: the dated item is a bar on the roadmap", await bar.isVisible().catch(() => false), words(await page.locator("main").innerText()).slice(0, 200));
    await frame("38-bar");
  });
  await part("38: project head", async () => {
    await page.goto(P);
    const head = await page.evaluate(() => { const h = document.querySelector("main h1")!; const r = h.getBoundingClientRect(); return { title: (h as HTMLElement).innerText, top: Math.round(r.top) }; });
    console.log("project head at 1440:", JSON.stringify(head));
    await frame("38-head");
  });
  await context.close();
  const phone = await as(390);
  await part("38: at 390", async () => {
    await phone.page.goto(`${P}/views/1?layout=roadmap`);
    check("38, 390: roadmap fits", (await fits(phone.page)) <= 390, await fits(phone.page));
    await phone.frame("38-phone");
  });
  await phone.context.close();
}

// Row 39.
for (const width of [1440, 390]) {
  const { page, frame, context } = await as(width, false);
  await part(`39: front page at ${width}`, async () => {
    await page.goto(`${base}/`);
    await page.waitForTimeout(1500);
    const t = words(await page.locator("body").innerText());
    if (width === 1440) console.log("front page headings:", JSON.stringify((await page.locator("h1, h2").allInnerTexts()).map(words)));
    check(`39, ${width}: says nothing of githost telling both agents`, !/tells both/i.test(t));
    check(`39, ${width}: fits`, (await fits(page)) <= width, await fits(page));
    await frame(`39-front-${width}`);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(600);
    await frame(`39-front-${width}-middle`);
  });
  await context.close();
}
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
