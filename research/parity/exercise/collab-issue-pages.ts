// The issue pages in a browser, as ines: collab.md's Issues rows, and the gaps it lists. Prints evidence.
import { api, browser, controls, flash, frame, go, must, page, press, R, repo, row, say, V } from "./collab-pages.ts";
await repo();
await api("POST", `${V}/labels`, { name: "bug", color: "d73a4a" });
await api("POST", `${V}/milestones`, { title: "First" });
let at = "";
const n = () => at.split("/").pop();
const issue = () => must("GET", `${V}/issues/${n()}`);

await row("Issues list empty state", async () => { await go(`/${R}/issues`); return (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 400); });
await row("Open an issue with a label and a milestone", async () => {
  await go(`/${R}/issues/new`);
  await page.fill("#title", "Pages check");
  await page.fill("#body", "Opened from the page.");
  const label = page.locator('input[name=label][value="bug"]');
  if (await label.count()) await label.first().check({ force: true });
  const ms = page.getByRole("radio", { name: "First" });
  if (await ms.count()) await ms.first().check({ force: true });
  await press('main form button[type=submit]:has-text("Open issue")');
  at = new URL(page.url()).pathname;
  const i = await issue();
  return { at, labels: i.labels.map((l: any) => l.name), milestone: i.milestone?.title };
});
await row("Issue types and templates on the new-issue page", async () => { await go(`/${R}/issues/new`); return await controls(/type|template/i); });
await row("Edit title and body", async () => {
  await go(`${at}?edit=1`);
  await page.fill("#edit-title", "Pages check, renamed");
  const said = await press('form:has(#edit-title) button[type=submit]');
  await page.reload();
  return { said, title: (await issue()).title, shown: (await page.innerText("h1")).trim() };
});
await row("Comment, edit and delete a comment", async () => {
  await go(at);
  await page.fill("#comment-body", "A first comment.");
  const posted = await press('button[name=action][value=comment]');
  const [c] = await must("GET", `${V}/issues/${n()}/comments`);
  await go(`${at}?edit-comment=${c.id}`);
  await page.fill('.comment-edit textarea[name=markdown]', "A first comment, edited.");
  const edited = await press('.comment-edit button[type=submit]');
  const now = (await must("GET", `${V}/issues/${n()}/comments`))[0].body;
  await go(`${at}?delete-comment=${c.id}`);
  const offered = await controls(/delete/i);
  const deleted = await press('button[name=action][value=delete-comment], form:has(input[name=entry]) button:has-text("Delete")');
  return { posted, edited, now, offered, deleted, left: (await must("GET", `${V}/issues/${n()}/comments`)).length };
});
await row("Reactions: add, then press again to remove", async () => {
  await go(at);
  const counts = async () => (await issue()).reactions?.total_count;
  const before = await counts();
  // The picker shows with its comment's hover or focus.
  await page.locator("#issue-body").hover();
  await page.locator("#issue-body .reaction.add").click();
  await press('#issue-body .react-panel button[name=content]:visible');
  const added = await counts();
  await press("#issue-body button.reaction.has");
  return { before, added, again: await counts() };
});
await row("Sidebar: labels, assignees, milestone, type, parent, subscribe, lock", async () => { await go(at); return await controls(/label|assign|milestone|type|parent|sub-issue|subscri|lock/i); });
await row("Close as not planned with a comment, then reopen", async () => {
  await go(at);
  await page.fill("#comment-body", "Not now.");
  const closed = await press('button[name=action][value="close-not-planned"]');
  const was = await issue();
  const reopened = await press('button[name=action][value=reopen]');
  return { closed, state: was.state, reason: was.state_reason, reopened, now: (await issue()).state };
});
await row("Timeline on the page", async () => { await go(at); await frame("collab-issue"); return (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 1200); });
await row("Mention reach line for an agent", async () => {
  await go(at);
  const asked: string[] = [];
  const hear = (r: { url(): string }) => { if (/reach/.test(r.url())) asked.push(new URL(r.url()).pathname); };
  page.on("request", hear);
  await page.locator("#comment-body").pressSequentially("@ines/builder-7 hi");
  await page.waitForTimeout(3000);
  page.off("request", hear);
  return { asked, near: (await page.locator("form:has(#comment-body)").innerText()).replace(/\s+/g, " ").slice(0, 400) };
});
await row("Issues list: search box and sort", async () => {
  await go(`/${R}/issues`);
  const has = await controls(/search|filter|sort|\[q\]/i);
  const rows = async (q: string) => { await go(`/${R}/issues?q=${encodeURIComponent(q)}`); return (await page.innerText("main")).includes("Pages check"); };
  return { has, matching: await rows("Pages"), notMatching: await rows("zzzz") };
});
await row("Search page", async () => { const status = await go("/search?q=Pages&type=issues"); return { status, found: (await page.innerText("main")).includes("Pages check") }; });
await row("/issues across repositories", async () => ({ status: await go("/issues") }));
say("last flash:", await flash());
await browser.close();
