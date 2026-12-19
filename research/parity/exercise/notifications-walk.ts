// Notifications as a person uses it (branches.md row 21; inbox-page's 88cfc78956), on a shared instance:
// rhea makes a public repository of hers, asks ines to review a pull request there, and opens three issues with
// the same title that mention her; ines makes an agent that asks for her review in ines's own repository, then
// revokes it. ines reads /notifications at 1440 and 390: what comes first, one act per line, the three
// issues as one line with a count, an empty list narrowed to a repository, and Mark all read in rhea's repository
// alone, so ines's other notifications on the shared instance stay as they are.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 NAME=notif-check node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const seedOf = (login: string) => JSON.parse(readFileSync(`${process.env.SEEDS}/seed-${login}.json`, "utf8"));
const rhea = seedOf("rhea");
const ines = seedOf("ines");
const name = process.env.NAME ?? "notif-check";
const R = `rhea/${name}`;
const OWN = `ines/${name}`;
const rest = async (method: string, path: string, body: unknown, token: string): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};
const pull = async (repo: string, branch: string, token: string, reviewer: string) => {
  const main = await rest("GET", `/api/v3/repos/${repo}/git/ref/heads/main`, undefined, token);
  await rest("POST", `/api/v3/repos/${repo}/git/refs`, { ref: `refs/heads/${branch}`, sha: main.object.sha }, token);
  await rest("PUT", `/api/v3/repos/${repo}/contents/${branch}.md`, { message: `Add ${branch}`, branch, content: Buffer.from(`# ${branch}\n`).toString("base64") }, token);
  const p = await rest("POST", `/api/v3/repos/${repo}/pulls`, { title: `Add ${branch}`, head: branch, base: "main" }, token);
  await rest("POST", `/api/v3/repos/${repo}/pulls/${p.number}/requested_reviewers`, { reviewers: [reviewer] }, token);
  return p.number as number;
};

// rhea's repository: a review asked of ines, and three issues of one title that mention her.
await rest("POST", "/api/v3/user/repos", { name, private: false, auto_init: true }, rhea.token);
const invitation = await rest("PUT", `/api/v3/repos/${R}/collaborators/ines`, { permission: "push" }, rhea.token);
if (invitation?.id !== undefined) await rest("PATCH", `/api/v3/user/repository_invitations/${invitation.id}`, undefined, ines.token);
await pull(R, "review-me", rhea.token, "ines");
for (const i of [1, 2, 3]) await rest("POST", `/api/v3/repos/${R}/issues`, { title: "The upload test is flaky", body: `@ines it failed again (${i}).` }, rhea.token);

// ines's own agent asks for her review, then is revoked.
await rest("POST", "/api/v3/user/repos", { name, private: false, auto_init: true }, ines.token);
const agent = await rest("POST", "/api/v3/user/agents", { name: `${name}-bot` }, ines.token);
await rest("PUT", `/api/v3/repos/${OWN}/collaborators/${encodeURIComponent(`ines/${name}-bot`)}`, { permission: "push" }, ines.token);
await pull(OWN, "from-the-bot", agent.token, "ines");
await rest("DELETE", `/api/v3/user/agents/${name}-bot`, undefined, ines.token);
await new Promise((done) => setTimeout(done, 3000));

// The error isn't passed on: it holds the browser's address, with a credential in it.
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addCookies([{ name: "githost_session", value: ines.session, url: base }]);
const page = await context.newPage();
page.setDefaultTimeout(30_000);
let failed = 0;
const check = (what: string, ok: boolean, saw?: unknown) => {
  if (!ok) failed++;
  console.log(ok ? "ok  " : "FAIL", what, saw === undefined ? "" : JSON.stringify(saw));
};
const shot = async (file: string) => {
  const cdp = await context.newCDPSession(page);
  const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1440, maxHeight: 1000 }); });
  await cdp.detach();
  writeFileSync(`${process.env.TMPDIR}/frames/${file}.png`, Buffer.from(data, "base64"));
};
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();
const rows = async (sel = "li.nt-row") => (await page.locator(sel).allInnerTexts()).map(tidy);
const step = async (what: string, run: () => Promise<void>) => {
  try { await run(); } catch (e) { check(`${what}: stopped`, false, e instanceof Error ? e.message.slice(0, 300) : "no reason given"); }
};

await step("the whole page", async () => {
  await page.goto(`${base}/notifications`);
  const groups = (await page.locator(".nt-group h2").allInnerTexts()).map(tidy);
  check("groups: Ready for you first", groups[0] === "Ready for you", groups);
  const ready = await rows(".nt-ready li.nt-row");
  check("ready: rhea's review request is there, naming the repository", ready.some((r) => r.includes(R) && /review/i.test(r)), ready.slice(0, 8));
  const flaky = (await rows()).filter((r) => r.includes("The upload test is flaky"));
  check("repeats: the three issues of one title are one line, with a count", flaky.length === 1 && /\b3\b|three/i.test(flaky[0] ?? ""), flaky);
  const acts = await page.locator(".nt-ready li.nt-row").evaluateAll((l: any[]) => l.slice(0, 10).map((e) => [e.querySelectorAll("a.btn, button.btn, .btn").length, e.innerText.replace(/\s+/g, " ").slice(0, 80)]));
  check("one act per line: each ready line has its act and Done, not more", acts.every((a: any) => a[0] <= 3), acts);
  const retired = (await rows()).filter((r) => r.includes(`${name}-bot`));
  console.log("SAW the revoked agent's lines:", JSON.stringify(retired));
  const whose = (await rows()).filter((r) => / for (geo|harbor|ines)\b/.test(r));
  console.log("SAW lines that say whom something is for:", JSON.stringify(whose.slice(0, 6)));
  await shot("notifications-1440");
});

await step("on a phone", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/notifications`);
  const wide = await page.evaluate(() => (globalThis as any).document.documentElement.scrollWidth);
  check("390: the page fits its width", wide <= 390, wide);
  const cut = await page.locator("li.nt-row").evaluateAll((l: any[]) => l.slice(0, 12).filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 80)));
  check("390: no line runs past its edge", cut.length === 0, cut);
  console.log("SAW at 390:", JSON.stringify((await rows()).slice(0, 5)));
  await shot("notifications-390");
  await page.setViewportSize({ width: 1440, height: 900 });
});

await step("narrowed and empty", async () => {
  await page.goto(`${base}/notifications?repo=${encodeURIComponent(`ines/field-notes-7`)}`);
  const says = tidy(await page.locator("main").innerText());
  check("an empty list narrowed to one repository names it, and offers every repository", /field-notes-7/.test(says) && /Show every repository/.test(says), says.slice(0, 300));
  await shot("notifications-narrowed-empty");
});

await step("mark all read, in rhea's repository", async () => {
  await page.goto(`${base}/notifications?repo=${encodeURIComponent(R)}`);
  const before = await rows();
  const button = page.getByRole("button", { name: /^Mark all( in .+)? read$/i });
  check("Mark all read is offered", (await button.count()) > 0, before.slice(0, 4));
  if ((await button.count()) === 0) return;
  await Promise.all([page.waitForLoadState("load"), button.first().click()]);
  const says = tidy(await page.locator("main").innerText());
  check("it says so, naming the repository", says.includes(`Marked everything in ${R} read`), says.slice(0, 300));
  check("Unread is empty there, and says caught up", /caught up/i.test(says), says.slice(0, 400));
  await shot("notifications-caught-up");
});

console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
