// P15, P25, P27: a table's fields shown, hidden and kept; the workflows for reopened and merged, in a
// repository of their own; and a new Project started from a template.
import { kit } from "./recheck-kit.ts";
import { api, gql, B, OWNER } from "./lib.ts";
const { browser, page, p, url, text, flash, shown, pop, go, step, say, frame } = await kit("admin");

await step("P15: show a field, hide one, save both", async () => {
  const heads = () => shown("main thead th"); const at = `${url}/views/1`;
  await page.goto(at); say("before:", await heads()); await pop("pj-fields"); say("offered:", await shown("#pj-fields a"));
  await go(page.locator("#pj-fields a", { hasText: "Estimate" }).first()); await pop("pj-fields"); await go(page.locator("#pj-fields a", { hasText: "Assignees" }).first());
  say("after:", await heads()); await go(page.locator("form:has(input[name=op][value=view-save]) button:visible").first());
  await page.goto(at); say("saved, fresh load:", await heads());
});
const repo = `${OWNER}/recheck-flows`, R = `/api/v3/repos/${repo}`;
const ok = (what: string, r: any) => { if (r.status >= 300) throw new Error(`${what}: ${r.status} ${JSON.stringify(r.json).slice(0, 250)}`); return r.json as any; };
const put = (path: string, branch: string, words: string) => api("PUT", `${R}/contents/${path}`, { message: `Add ${path}`, branch, content: Buffer.from(words).toString("base64") });
await step("P25: reopened and merged, each turned on and watched", async () => {
  ok("repo", await api("POST", `/api/v3/orgs/${OWNER}/repos`, { name: "recheck-flows", private: true, auto_init: true }));
  const main = ok("ref", await api("GET", `${R}/git/ref/heads/main`)).object.sha;
  ok("branch", await api("POST", `${R}/git/refs`, { ref: "refs/heads/flow", sha: main })); ok("file", await put("flow.md", "flow", "A change to merge.\n"));
  const pr = ok("pull", await api("POST", `${R}/pulls`, { title: "Recheck: merged", head: "flow", base: "main" })), issue = ok("issue", await api("POST", `${R}/issues`, { title: "Recheck: reopened" }));
  for (const [when, to] of [["is reopened", "In Progress"], ["is merged", "Done"]] as const) {
    await page.goto(`${url}/workflows`); const f = page.locator("main form", { hasText: when }).first();
    await f.locator("select[name=option]").selectOption({ label: to }); await f.locator("input[name=enabled]").check(); await go(f.locator("button[type=submit]")); say(when, "->", to, "on:", await flash());
  }
  await page.goto(`${url}/workflows`); say("page:", (await text()).slice(0, 900)); await frame("recheck-workflows");
  for (const c of [pr, issue]) await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: p.id, c: c.node_id });
  const status = async (n: number) => (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:50){nodes{content{... on Issue{number repository{nameWithOwner}} ... on PullRequest{number repository{nameWithOwner}}} fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}}}}`, { p: p.id })).data?.node.items.nodes.find((x: any) => x.content?.number === n && x.content.repository.nameWithOwner === repo)?.fieldValueByName?.name ?? null;
  const until = async (n: number, want: string) => { const t0 = Date.now(); let s = await status(n); while (s !== want && Date.now() - t0 < 60_000) { await new Promise((r) => setTimeout(r, 1500)); s = await status(n); } return `${s} after ${Math.round((Date.now() - t0) / 1000)} s`; };
  await api("PATCH", `${R}/issues/${issue.number}`, { state: "closed" }); say("issue closed (that workflow should say Done if it is on):", await until(issue.number, "Done"));
  await api("PATCH", `${R}/issues/${issue.number}`, { state: "open" }); say("issue reopened:", await until(issue.number, "In Progress"));
  const m = await api("PUT", `${R}/pulls/${pr.number}/merge`, {}); say("merge:", m.status, (m.json as any).message, "| Status:", await until(pr.number, "Done"));
});
await step("P27: is a template offered where a Project is made?", async () => {
  const t = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{template}}}`, { p: p.id }); say("this Project is a template:", t.data?.node.template);
  await page.goto(`${B}/orgs/${OWNER}/projects`); say("the list marks it:", /template/i.test(await text()));
  await page.locator("button:visible, summary:visible", { hasText: "New project" }).first().click(); say("New project offers:", await page.locator("form:has(#np-title)").first().innerText().then((x: string) => x.replace(/\s+/g, " ").slice(0, 500)));
  await frame("recheck-new-project");
  await page.goto(`${url}/views/1`); say("on the template's own page:", await shown("main header a, main header button, main [popover] a, main [popover] button").then((x: string[]) => x.filter((w) => /template|copy/i.test(w))));
});
await step("P23: the Date fields menu, a start and then a target, as a person picks them", async () => {
  await page.goto(`${url}/views/1`); await pop("vt-new"); await go(page.locator("#vt-new button[name=layout][value=roadmap]"));
  const menu = () => page.locator("details", { has: page.locator("summary", { hasText: "Date fields" }) }).first();
  const state = async () => ({ address: page.url().split("?")[1] ?? "", menu: (await menu().locator("a").evaluateAll((a: Element[]) => a.map((x) => (x as HTMLElement).textContent!.replace(/\s+/g, " ").trim() + (x.getAttribute("aria-current") ?? x.getAttribute("aria-checked") ?? "" )))), bars: await page.locator(".rm-bar").count() });
  say("new roadmap:", await state());
  for (const [i, f] of [[0, "Start"], [1, "Target"]] as const) {
    await menu().locator("summary").click(); await frame(`recheck-dates-${i}`);
    const l = menu().locator("a", { hasText: f }); const c = await l.count(); await go(l.nth(c > 1 ? i : 0)); say(`picked ${f}:`, await state());
  }
});
await step("P23: an undated item's dates, in its Dates form", async () => {
  const d = page.locator("button.rm-datesbtn").nth(2); say("form of:", await d.getAttribute("aria-label")); const id = await d.getAttribute("popovertarget"); const was = await page.locator(".rm-bar").count();
  await d.hover(); await d.click(); const i = page.locator(`#${id} input[type=date]`); await i.nth(0).fill("2026-12-21"); await i.nth(1).fill("2026-12-24"); await frame("recheck-dates-form");
  await page.locator(`#${id} button[type=submit]`).first().click(); await page.waitForTimeout(8000); await page.reload(); say("bars before and after:", was, await page.locator(".rm-bar").count(), "|", await page.locator("a.rm-bar").evaluateAll((a: Element[]) => a.map((x) => x.getAttribute("aria-label"))));
});
await browser.close();
