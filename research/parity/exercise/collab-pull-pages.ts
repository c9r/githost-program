// The pull request pages in a browser, as ines: collab.md's Pull requests rows. Prints evidence. It reviews
// as ines what ines opened, so approving is expected to be refused or left out; run the approval with
// PULL=<owner/repo#n>, a pull request someone else opened that asks for her review.
import { browser, branch, controls, frame, go, must, page, press, R, repo, row, V } from "./collab-pages.ts";
await repo();
const tag = Date.now().toString(36);
const T = `t-${tag}`;
await branch(T, `notes-${tag}.md`, "one\ntwo\nthree\nfour\n");
let at = "";
const n = () => at.split("/")[4];
const pull = () => must("GET", `${V}/pulls/${n()}`);

await row("Recently pushed, and opening from compare", async () => {
  await go(`/${R}/pulls`);
  const offered = await controls(/compare/i);
  await go(`/${R}/compare/main...${T}`);
  const form = await controls(/pull request|title|draft/i);
  await page.fill("input[name=title]", `Pages check ${tag}`);
  await press('main form button[type=submit]:has-text("Create pull request")');
  at = new URL(page.url()).pathname;
  return { offered, form, at };
});
await row("Conversation: next line, reviewers, merge box", async () => { await go(at); await frame("collab-pull"); return (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 1200); });
await row("Request a reviewer", async () => { await go(at); return await controls(/request|withdraw|reviewer/i); });
await row("Single line comment, then a pending review", async () => {
  await go(`${at}/files`);
  const lines = await page.$$eval('a[href*="line="]', (a: Element[]) => a.map((x) => x.getAttribute("href")).slice(0, 4));
  if (lines[0] == null) return "no line links";
  await page.goto(new URL(lines[0], page.url()).href);
  await page.fill(".line-form textarea[name=body]", "Single.");
  const single = await press('.line-form button[name=mode][value=single]');
  await page.goto(new URL(lines[1] ?? lines[0], page.url()).href);
  await page.fill(".line-form textarea[name=body]", "Pending.\n\n```suggestion\nTWO\n```");
  const pending = await press('.line-form button[name=mode][value=review]');
  const before = (await must("GET", `${V}/pulls/${n()}/comments`)).length;
  await go(at);
  if (!(await page.locator(".rf-form").first().isVisible())) await page.locator("summary.rf-again-s").first().click();
  await page.locator(".rf-form input[name=event][value=COMMENT]").check({ force: true });
  const sent = await press(".rf-form .rf-send");
  return { single, pending, before, sent, after: (await must("GET", `${V}/pulls/${n()}/comments`)).length };
});
await row("Threads: reply, resolve, apply a suggestion", async () => { await go(at); return await controls(/reply|resolve|apply|suggestion/i); });
await row("Apply the suggestion", async () => { const was = (await pull()).head.sha; const said = await press('form:has(input[name=action][value=apply]) button[type=submit]'); return { said, moved: was !== (await pull()).head.sha }; });
await row("Draft and back", async () => {
  await go(at);
  const draft = await press('form:has(input[name=action][value=draft]) button');
  const was = (await pull()).draft;
  const ready = await press('form:has(input[name=action][value=ready]) button');
  return { draft, was, ready, now: (await pull()).draft };
});
await row("Conflict after the base moves, and Update branch", async () => {
  const other = `u-${tag}`;
  await branch(other, `notes-${tag}.md`, "ONE\nnot two\nthree\n");
  const p = await must("POST", `${V}/pulls`, { title: `Base mover ${tag}`, head: other, base: "main" });
  await must("PUT", `${V}/pulls/${p.number}/merge`, { merge_method: "merge" });
  // GitHub works mergeability out after the base moves, so ask until it's known, for a minute at most.
  let m: any;
  for (let i = 0; i < 20; i++) { m = await pull(); if (m.mergeable === false) break; await page.waitForTimeout(3000); }
  await go(at);
  return { mergeable: m.mergeable, state: m.mergeable_state, box: await controls(/update|rebase|resolve|merge/i), says: (await page.innerText("main")).match(/[^.\n]*conflict[^.\n]*/i)?.[0] };
});
await row("Merge from the page", async () => {
  const b = `m-${tag}`;
  await branch(b, `merge-${tag}.md`, "ready\n");
  const p = await must("POST", `${V}/pulls`, { title: `Merges ${tag}`, head: b, base: "main" });
  await go(`/${R}/pull/${p.number}`);
  const methods = await page.$$eval("input[name=method]", (e: Element[]) => e.map((x) => (x as HTMLInputElement).value));
  const said = await press('form:has(input[name=action][value=merge]) button[type=submit], form:has(input[name=action][value=enqueue]) button[type=submit]');
  return { methods, said, merged: (await must("GET", `${V}/pulls/${p.number}`)).merged };
});
if (process.env.PULL !== undefined) {
  const [where, num] = process.env.PULL.split("#");
  await row("Approve someone else's pull request", async () => {
    await go(`/${where}/pull/${num}`);
    await page.locator(".rf-form input[name=event][value=APPROVE]").check({ force: true });
    const said = await press(".rf-form .rf-send");
    return { said, reviews: (await must("GET", `/api/v3/repos/${where}/pulls/${num}/reviews`)).map((r: any) => `${r.user.login} ${r.state}`) };
  });
}
await browser.close();
