// The lighter commit page and Code → Activity, in a browser (branches.md row 24; repo-pages' 3b33e0a035).
// ines makes a repository and one commit that adds a long file, deletes one, changes a lockfile and adds a short one.
// The commit page should fold the long, deleted and lockfile diffs without sending their lines, say why in GitHub's
// words, and fill "Load diff" in place. Then ines force-pushes a branch back: Activity should list the update, and
// the branch's own history keep the replaced tip with Restore….
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 NAME=commit-check node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const ines = JSON.parse(readFileSync(`${process.env.SEEDS}/seed-ines.json`, "utf8"));
const name = `${process.env.NAME ?? "commit-check"}-${Date.now().toString(36)}`;
const R = `ines/${name}`;
const rest = async (method: string, path: string, body?: unknown): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${ines.token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
  return t === "" ? null : JSON.parse(t);
};
/** One commit on `branch` from the tree changes given (content, or null to delete). */
async function commit(branch: string, message: string, files: Record<string, string | null>): Promise<string> {
  const head = (await rest("GET", `/api/v3/repos/${R}/git/ref/heads/${branch}`)).object.sha;
  const parent = await rest("GET", `/api/v3/repos/${R}/git/commits/${head}`);
  const tree = await rest("POST", `/api/v3/repos/${R}/git/trees`, {
    base_tree: parent.tree.sha,
    tree: Object.entries(files).map(([path, content]) => (content === null ? { path, mode: "100644", type: "blob", sha: null } : { path, mode: "100644", type: "blob", content })),
  });
  const c = await rest("POST", `/api/v3/repos/${R}/git/commits`, { message, tree: tree.sha, parents: [head] });
  await rest("PATCH", `/api/v3/repos/${R}/git/refs/heads/${branch}`, { sha: c.sha });
  return c.sha;
}

await rest("POST", "/api/v3/user/repos", { name, private: false, auto_init: true });
await commit("main", "Start the notes", { "old.md": "To go.\n", "pnpm-lock.yaml": "lockfileVersion: '9.0'\n", "short.md": "Short.\n" });
const long = Array.from({ length: 250 }, (_, i) => `Line ${i + 1} of the long file.`).join("\n") + "\n";
const sha = await commit("main", "The long file, and old.md goes", {
  "long.md": long,
  "old.md": null,
  "pnpm-lock.yaml": "lockfileVersion: '9.0'\nsettings:\n  autoInstallPeers: true\n",
  "short.md": "Short, and changed.\n",
});
// A branch, moved on, then forced back: its old tip is kept.
const before = (await rest("GET", `/api/v3/repos/${R}/git/ref/heads/main`)).object.sha;
await rest("POST", `/api/v3/repos/${R}/git/refs`, { ref: "refs/heads/draft", sha: before });
const dropped = await commit("draft", "A draft to drop", { "draft.md": "Dropped.\n" });
await rest("PATCH", `/api/v3/repos/${R}/git/refs/heads/draft`, { sha: before, force: true });
console.log("repository", R, "commit", sha.slice(0, 10), "dropped", dropped.slice(0, 10));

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
    writeFileSync(`${process.env.TMPDIR}/frames/commit-${file}.png`, Buffer.from(data, "base64"));
  };
  return { context, page, frame };
}

{
  const { page, frame, context } = await as(1440);
  await part("commit page", async () => {
    const res = await page.goto(`${base}/${R}/commit/${sha}`);
    const html = (await res?.text()) ?? "";
    check("the long file's lines aren't sent with the page", !html.includes("Line 240 of the long file."), html.length);
    check("the deleted file's line isn't sent", !html.includes("To go."));
    check("the short file's change is", html.includes("Short, and changed."));
    const t = words(await page.locator("main").innerText());
    check("the long file: Large diffs are not rendered by default", t.includes("Large diffs are not rendered by default."));
    check("the deleted file: This file was deleted", t.includes("This file was deleted."));
    check("the lockfile: generated, not shown", t.includes("Generated file not shown") || t.includes("Some generated files are not rendered by default."));
    check("each folded file offers Load diff", (await page.locator("[data-load-diff]").count()) === 3, await page.locator("[data-load-diff]").count());
    await frame("folded");
    const url = page.url();
    await page.locator('[data-load-diff="long.md"]').click();
    await page.getByText("Line 240 of the long file.").first().waitFor({ timeout: 20_000 });
    check("Load diff fills the long file in place", page.url() === url, page.url());
    await page.getByText("Line 240 of the long file.").first().scrollIntoViewIfNeeded();
    await frame("loaded");
    await page.locator('[data-load-diff="old.md"]').click();
    await page.getByText("To go.").first().waitFor({ timeout: 20_000 });
    check("and the deleted file's", page.url() === url);
  });
  await part("activity", async () => {
    await page.goto(`${base}/${R}/activity`);
    const t = words(await page.locator("main").innerText());
    console.log("Activity:", t.slice(0, 500));
    check("Activity names who updated draft", /ines/.test(t) && t.includes("draft"), t.slice(0, 300));
    await frame("activity");
    await page.goto(`${base}/${R}/activity?ref=${encodeURIComponent("refs/heads/draft")}`);
    const d = words(await page.locator("main").innerText());
    console.log("draft's history:", d.slice(0, 600));
    check("draft's history keeps the replaced tip", d.includes(dropped.slice(0, 7)), d.slice(0, 300));
    const restore = page.getByRole("link", { name: /Restore/ }).first();
    check("with Restore…", (await restore.count()) === 1);
    await frame("draft-history");
    if (await restore.count()) {
      await Promise.all([page.waitForLoadState("load"), restore.click()]);
      console.log("Restore asks:", words(await page.locator("main").innerText()).slice(0, 400));
      await frame("restore-confirm");
    }
  });
  await context.close();
}
{
  const { page, frame, context } = await as(390);
  await part("phone", async () => {
    await page.goto(`${base}/${R}/commit/${sha}`);
    check("390: the commit page fits", (await page.evaluate(() => document.documentElement.scrollWidth)) <= 390, await page.evaluate(() => document.documentElement.scrollWidth));
    await frame("phone");
    await page.goto(`${base}/${R}/activity`);
    check("390: Activity fits", (await page.evaluate(() => document.documentElement.scrollWidth)) <= 390, await page.evaluate(() => document.documentElement.scrollWidth));
    await frame("activity-phone");
  });
  await context.close();
}
console.log(failed === 0 ? "all passed" : `${failed} failed`);
await browser.close();
