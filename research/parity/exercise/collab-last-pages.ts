// The last of collab.md's page rows: subscribe and mute, the list's filters, participants and linked pull
// requests, parent, cross-references, overlaps on the merge box, and asking for changes. As ines, in the
// throwaway repository, after the other collab-*-pages.ts scripts; OTHER is an open pull request there
// that someone else opened. Prints evidence.
import { branch, browser, flash, go, must, page, press, R, repo, row, V } from "./collab-pages.ts";
await repo();
const tag = Date.now().toString(36);
const words = async (sel = "main") => (await page.innerText(sel)).replace(/\s+/g, " ");
const a = await must("POST", `${V}/issues`, { title: `Last check ${tag}`, labels: ["bug"] });
const b = await must("POST", `${V}/issues`, { title: `Its parent ${tag}`, body: `See #${a.number}` });
const bell = () => page.locator("main button", { hasText: /subscribe/i });

await row("Unsubscribe and subscribe", async () => {
  await go(`/${R}/issues/${a.number}`);
  const before = await bell().allInnerTexts();
  const off = await press('main button:has-text("Unsubscribe")');
  const between = await bell().allInnerTexts();
  const on = await press('main button:has-text("Subscribe")');
  return { before, off, between, on, after: await bell().allInnerTexts() };
});
await row("Cross-reference on the timeline", async () => (await words()).match(/.{0,80}mentioned this.{0,120}/i)?.[0] ?? "none");
await row("Parent, from the sidebar", async () => {
  const edit = page.locator("details", { has: page.locator("summary", { hasText: "Edit parent" }) }).last();
  await edit.locator("summary").first().click();
  const offers = (await edit.innerText()).replace(/\s+/g, " ").slice(0, 300);
  const field = edit.locator("input:not([type=hidden]):visible").first();
  const type = await field.getAttribute("type");
  if (type === "radio" || type === "checkbox") await edit.locator("label", { hasText: `Its parent ${tag}` }).first().click();
  else await field.fill(`#${b.number}`);
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), edit.locator("button[type=submit]").last().click()]);
  const said = await flash();
  await go(`/${R}/issues/${b.number}`);
  return { offers, said, parentSays: (await words()).match(/.{0,40}sub-issues? done.{0,80}/i)?.[0] ?? (await words()).match(/Sub-issues.{0,120}/i)?.[0] };
});
await row("Issues list: tabs and filters", async () => {
  const shows = async (q: string) => { await go(`/${R}/issues${q}`); return (await words()).includes(`Last check ${tag}`); };
  const open = await shows("");
  const links = await page.locator("main a[href*='label=']").evaluateAll((l: Element[]) => l.map((e) => e.getAttribute("href")).slice(0, 4));
  return { open, closed: await shows("?state=closed"), bug: await shows("?label=bug"), later: await shows("?label=later"), me: await shows("?author=ines"), rhea: await shows("?author=rhea"), links };
});
await row("Linked pull request, and participants", async () => {
  await branch(`l-${tag}`, "README.md", "# one way\n");
  const p = await must("POST", `${V}/pulls`, { title: `Links ${tag}`, head: `l-${tag}`, base: "main", body: `Fixes #${a.number}` });
  await go(`/${R}/issues/${a.number}`);
  return { pull: p.number, says: (await words()).match(/Development.{0,260}/)?.[0] };
});
await row("Overlaps on the merge box", async () => {
  await branch(`o-${tag}`, "README.md", "# another way\n");
  const p = await must("POST", `${V}/pulls`, { title: `Second way ${tag}`, head: `o-${tag}`, base: "main" });
  for (let i = 0; i < 6; i++) {
    await go(`/${R}/pull/${p.number}`);
    const says = (await words()).match(/.{0,40}(Other branches|overlap).{0,200}/i)?.[0];
    if (says !== undefined) return says;
    await page.waitForTimeout(5000);
  }
  return "nothing about overlaps";
});
await row("Mute a notification", async () => {
  // Mute is on rows with nothing to do, such as a comment that doesn't name her: RHEA is a token that writes one.
  if (process.env.RHEA !== undefined) {
    await fetch(`${process.env.BASE}${V}/issues/${a.number}/comments`, { method: "POST", headers: { authorization: `Bearer ${process.env.RHEA}`, "content-type": "application/json" }, body: JSON.stringify({ body: "Noted." }) });
    await page.waitForTimeout(5000);
  }
  await go("/notifications");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator(".nt-nav a", { hasText: /^\s*All\s*$/ }).click()]);
  const mine = page.locator("li.nt-row", { hasText: R });
  const mute = mine.locator("form:has(input[name=action][value=mute]) button").first();
  if ((await mute.count()) === 0) return { mute: "not offered", rows: (await mine.allInnerTexts()).map((t: string) => t.replace(/\s+/g, " ").slice(0, 120)) };
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), mute.click()]);
  return await flash();
});
if (process.env.OTHER !== undefined)
  await row("Request changes on someone else's, when asked for a review", async () => {
    await go(`/${R}/pull/${process.env.OTHER}`);
    await page.locator(".rf-form input[name=event][value=REQUEST_CHANGES]").first().check({ force: true });
    await page.locator(".rf-form textarea[name=body]").first().fill("Say where the notes come from.");
    const said = await press(".rf-form .rf-send");
    return { said, next: (await words()).match(/NEXT.{0,100}/)?.[0], reviews: (await must("GET", `${V}/pulls/${process.env.OTHER}/reviews`)).map((r: any) => `${r.user.login} ${r.state}`) };
  });
await browser.close();
