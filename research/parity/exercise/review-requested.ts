// Answering a review someone asked of you, in a browser (collab.md's review row; reach-review's 4db22a7ca4):
// rhea opens two pull requests in a public repository of hers and asks ines to review both; ines approves one and
// requests changes on the other from the page. Each should say it was sent, and the review be recorded.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 NAME=review-check node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const seedOf = (login: string) => JSON.parse(readFileSync(`${process.env.SEEDS}/seed-${login}.json`, "utf8"));
const rhea = seedOf("rhea");
const ines = seedOf("ines");
const R = `rhea/${process.env.NAME ?? "review-check"}`;
const rest = async (method: string, path: string, body: unknown, token: string): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};

await rest("POST", "/api/v3/user/repos", { name: R.split("/")[1], private: false, auto_init: true }, rhea.token);
// A reviewer has to reach the repository, as on GitHub: ines is a collaborator (PERMISSION, push by default;
// githost lets only those who may write to the base approve or request changes, where GitHub lets readers too).
const invitation = await rest("PUT", `/api/v3/repos/${R}/collaborators/ines`, { permission: process.env.PERMISSION ?? "push" }, rhea.token);
if (invitation?.id !== undefined) await rest("PATCH", `/api/v3/user/repository_invitations/${invitation.id}`, undefined, ines.token);
const main = await rest("GET", `/api/v3/repos/${R}/git/ref/heads/main`, undefined, rhea.token);
const pulls: number[] = [];
for (const name of ["approve-me", "change-me"]) {
  await rest("POST", `/api/v3/repos/${R}/git/refs`, { ref: `refs/heads/${name}`, sha: main.object.sha }, rhea.token);
  await rest("PUT", `/api/v3/repos/${R}/contents/${name}.md`, { message: `Add ${name}`, branch: name, content: Buffer.from(`# ${name}\n`).toString("base64") }, rhea.token);
  const p = await rest("POST", `/api/v3/repos/${R}/pulls`, { title: `Add ${name}`, head: name, base: "main" }, rhea.token);
  await rest("POST", `/api/v3/repos/${R}/pulls/${p.number}/requested_reviewers`, { reviewers: ["ines"] }, rhea.token);
  pulls.push(p.number);
}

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
for (const [n, event, body] of [[pulls[0]!, "APPROVE", ""], [pulls[1]!, "REQUEST_CHANGES", "Please add a line."]] as const) {
  try {
    await page.goto(`${base}/${R}/pull/${n}`);
    await page.locator(`.rf-form input[name=event][value=${event}]`).check({ force: true });
    if (body !== "") await page.locator(".rf-form textarea[name=body]").first().fill(body);
    await Promise.all([page.waitForLoadState("load"), page.locator(".rf-form .rf-send").first().click()]);
    await page.waitForTimeout(1000);
    const flash = (await page.locator(".flash, [role=alert], [role=status]").allInnerTexts()).map((t: string) => t.replace(/\s+/g, " ").trim()).filter(Boolean);
    const reviews = (await rest("GET", `/api/v3/repos/${R}/pulls/${n}/reviews`, undefined, ines.token)).map((r: any) => `${r.user.login} ${r.state}`);
    check(`#${n} ${event}: recorded`, reviews.includes(`ines ${event === "APPROVE" ? "APPROVED" : "CHANGES_REQUESTED"}`), reviews);
    check(`#${n} ${event}: the page doesn't say "Not done"`, !flash.some((f: string) => /Not done/.test(f)), flash);
    const cdp = await context.newCDPSession(page);
    const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1440, maxHeight: 1000 }); });
    await cdp.detach();
    writeFileSync(`${process.env.TMPDIR}/frames/review-${event.toLowerCase()}.png`, Buffer.from(data, "base64"));
  } catch (e) {
    check(`#${n} ${event}: stopped`, false, e instanceof Error ? e.message.slice(0, 300) : "no reason given");
  }
}
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
