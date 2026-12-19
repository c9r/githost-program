// What the other collab-*-pages.ts scripts leave: the issue sidebar's edits, asking for a review, a reply on a
// line, and reading, finishing and muting one notification. As ines, in the throwaway repository only, where
// rhea has push (she was invited and accepted) and has mentioned ines since. Prints evidence.
import { branch, browser, flash, go, must, page, press, R, repo, row, V } from "./collab-pages.ts";
await repo();
const tag = Date.now().toString(36);

await row("Sidebar: assign, label and milestone", async () => {
  for (const name of ["later"]) if ((await must("GET", `${V}/labels`)).every((l: any) => l.name !== name)) await must("POST", `${V}/labels`, { name, color: "0e8a16" });
  if ((await must("GET", `${V}/milestones`)).length === 0) await must("POST", `${V}/milestones`, { title: "First" });
  const i = await must("POST", `${V}/issues`, { title: `Sidebar check ${tag}` });
  const said: Record<string, string> = {};
  for (const [menu, choice] of [["assignees", "ines"], ["labels", "later"], ["milestone", "First"]] as const) {
    await go(`/${R}/issues/${i.number}`);
    const edit = page.locator("details", { has: page.locator("summary", { hasText: `Edit ${menu}` }) }).last();
    await edit.locator("summary").first().click();
    await edit.locator("label", { hasText: choice }).first().click();
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), edit.locator("button[type=submit]").last().click()]);
    said[menu] = await flash();
  }
  const now = await must("GET", `${V}/issues/${i.number}`);
  return { said, assignees: now.assignees.map((a: any) => a.login), labels: now.labels.map((l: any) => l.name), milestone: now.milestone?.title };
});

await branch(`r-${tag}`, `reply-${tag}.md`, "one\ntwo\n");
const p = await must("POST", `${V}/pulls`, { title: `Reply check ${tag}`, head: `r-${tag}`, base: "main" });
const at = `/${R}/pull/${p.number}`;
const pull = () => must("GET", `${V}/pulls/${p.number}`);

await row("Request a review from the sidebar", async () => {
  await go(at);
  const edit = page.locator("details.side-edit", { has: page.locator("input[name=action][value=reviewers]") });
  await edit.locator("summary").click();
  const offered = await edit.locator("label.choice").allInnerTexts();
  await edit.locator("input[name=reviewer][value=rhea]").check({ force: true });
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), edit.locator("button[type=submit]").click()]);
  return { offered, said: await flash(), asked: (await pull()).requested_reviewers.map((u: any) => u.login) };
});
await row("Reply to a line comment, and whether the thread can be resolved here", async () => {
  await must("POST", `${V}/pulls/${p.number}/comments`, { body: "About this line.", path: `reply-${tag}.md`, line: 1, side: "RIGHT", commit_id: (await pull()).head.sha });
  await go(at);
  await page.locator("details.thread-reply summary").first().click();
  await page.locator("details.thread-reply textarea[name=body]").first().fill("A reply.");
  const said = await press("details.thread-reply button[type=submit]");
  const thread = (await page.locator(".thread").first().innerText()).replace(/\s+/g, " ");
  return { said, shown: thread.includes("A reply."), resolve: /resolve/i.test(thread), inReplyTo: (await must("GET", `${V}/pulls/${p.number}/comments`)).map((c: any) => c.in_reply_to_id ?? null) };
});
await row("Notifications: one repository; mark as read, then done", async () => {
  await go("/notifications");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator(".nt-nav a", { hasText: R }).click()]);
  const rows = page.locator("li.nt-row");
  const which = (await rows.allInnerTexts()).map((t: string) => t.replace(/\s+/g, " ").slice(0, 120));
  if (which.length === 0) return "none: someone has to mention her there first";
  const here = page.url();
  const read = await press("li.nt-row.unread form:has(input[name=action][value=read]) button");
  const unread = await page.locator("li.nt-row.unread").count();
  await page.goto(here.replace(/([?&])(view|tab)=[^&]*/g, "$1"));
  await go("/notifications");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator(".nt-nav a", { hasText: /^\s*All\s*$/ }).click()]);
  const mine = page.locator("li.nt-row", { hasText: R });
  const before = await mine.count();
  if (before === 0) return { which, read, unread, all: "a read one isn't under All" };
  const button = mine.first().locator("form:has(input[name=action][value=done]) button");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), button.click()]);
  return { which, read, unread, before, done: await flash(), after: await mine.count() };
});
await browser.close();
