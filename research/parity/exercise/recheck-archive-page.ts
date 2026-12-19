// P21 on the page (githost main ed410c53bd or later): archive one item from its ⋯ menu, several at once from the
// table's checkboxes with Undo, find them under Archived items, search there and restore one. Then, with the
// Project public, the archive as someone who can't read the private repository's items (AS_OUTSIDER, a token)
// and signed out: those show only as "Redacted item". The same through GraphQL. Ends with every item back and
// the Project private.
import { gql, B } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const { browser, page, p, url, text, flash, step, say, frame } = await kit("agent");
const outsider = process.env.AS_OUTSIDER!;
const list = async (states: string) => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:50,archivedStates:[${states}]){totalCount nodes{id isArchived content{... on Issue{title} ... on PullRequest{title} ... on DraftIssue{title}}}}}}}`, { p: p.id })).data?.node?.items ?? { totalCount: -1, nodes: [] });
const titles = (l: any) => l.nodes.map((n: any) => n.content?.title ?? "(none)");
const rows = async () => page.$$eval("main tbody tr", (r: Element[]) => r.map((x) => (x as HTMLElement).innerText.split("\n").map((s) => s.trim()).filter(Boolean)[0]));
const archive = `${url}/archive`;

const before = await list("NOT_ARCHIVED"); say("not archived before:", before.totalCount, titles(before)); say("archived before:", titles(await list("ARCHIVED")));

await step("archive one from its ⋯ menu", async () => {
  await page.goto(`${url}/views/1`); const b = page.locator('button[aria-label^="Move “"]').first(); const which = await b.getAttribute("aria-label");
  await b.click(); await page.locator(`#${await b.getAttribute("popovertarget")} button`, { hasText: "Archive" }).click(); await page.waitForTimeout(10_000);
  say(which, "| flash:", await flash(), "| rows now:", await rows()); say("archived (GraphQL):", titles(await list("ARCHIVED")));
});

await step("archive two at once, then Undo, then archive them again", async () => {
  await page.goto(`${url}/views/1`); const picks = page.locator("main [data-pick]"); say("checkboxes:", await picks.count());
  await picks.nth(0).check(); await picks.nth(1).check(); await frame("archive-picked");
  say("bar:", (await page.locator(".pick-bar:visible").innerText()).replace(/\s+/g, " "));
  await page.locator(".pick-bar:visible button[type=submit]").click(); await page.waitForTimeout(10_000);
  say("flash:", await flash(), "| rows now:", await rows()); say("archived:", titles(await list("ARCHIVED")));
  const undo = page.locator(".flash button", { hasText: "Undo" }).first(); say("Undo offered:", await undo.count());
  if (await undo.count()) { await undo.click(); await page.waitForTimeout(10_000); say("after Undo flash:", await flash(), "| rows:", await rows()); say("archived after Undo:", titles(await list("ARCHIVED"))); }
  await page.goto(`${url}/views/1`); await page.locator("main [data-pick]").nth(0).check(); await page.locator("main [data-pick]").nth(1).check();
  await page.locator(".pick-bar:visible button[type=submit]").click(); await page.waitForTimeout(10_000); say("archived again:", titles(await list("ARCHIVED")));
});

await step("Archived items: reached from the Project's menu, listed, searched, one restored", async () => {
  await page.goto(`${url}/views/1`); const m = page.locator('main a[href$="/archive"], [popover] a[href$="/archive"]');
  say("links to the archive on the page:", await m.count(), await m.evaluateAll((a: Element[]) => a.map((x) => (x as HTMLElement).innerText.trim())));
  await page.goto(archive); say("archive:", (await text()).slice(0, 500)); await frame("archive-list");
  const first = titles(await list("ARCHIVED"))[0] as string; const word = first.split(" ").slice(-1)[0];
  await page.fill("#pja-query", word); await page.press("#pja-query", "Enter"); await page.waitForLoadState("load"); say(`searched "${word}":`, (await text()).slice(0, 400));
  await page.goto(archive); const r = page.locator("main form.pja-one button").first(); const label = (await r.innerText()).replace(/\s+/g, " ");
  await r.click(); await page.waitForTimeout(10_000); say("restored", label, "| flash:", await flash(), "| archive now:", (await text()).slice(0, 300));
  say("archived (GraphQL):", titles(await list("ARCHIVED")));
});

const ask = async (who: string, path: string, init: RequestInit = {}) => {
  const h = who === "signed out" ? {} : path.startsWith("/api") ? { authorization: `Bearer ${outsider}` } : { cookie: `githost_session=${outsider}` };
  const r = await fetch(B + path, { ...init, redirect: "manual", headers: { ...h, ...(init.headers as object) }, signal: AbortSignal.timeout(90_000) }); return { status: r.status, at: r.headers.get("location"), t: await r.text() };
};
const secret = (await list("ARCHIVED")).nodes.filter((n: any) => n.content?.title && !/draft/i.test(n.content.title)).map((n: any) => n.content.title);
await step("the archive as an outsider and signed out, with the Project public", async () => {
  say("public:", JSON.stringify(await gql(`mutation($p:ID!){updateProjectV2(input:{projectId:$p,public:true}){projectV2{public}}}`, { p: p.id })));
  for (const who of ["outsider", "signed out"]) {
    const a = await ask(who, `/orgs/geo/projects/${p.number}/archive`); const body = a.t.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    say(`${who} page: ${a.status}${a.at ? " -> " + a.at : ""} | private titles found: ${secret.filter((s: string) => a.t.includes(s)).join(", ") || "none"} | "Redacted item" ×${(a.t.match(/Redacted item/g) ?? []).length} | count: ${body.match(/\d+ archived items?/)?.[0]} | restore offered: ${/pja-one|name="only"/.test(a.t)}`);
    const g = await ask(who, "/api/graphql", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: `{organization(login:"geo"){projectV2(number:${p.number}){items(first:50,archivedStates:[ARCHIVED]){totalCount nodes{type content{... on Issue{title} ... on DraftIssue{title}}}}}}}` }) });
    say(`${who} GraphQL archived: ${g.status} | private titles found: ${secret.filter((s: string) => g.t.includes(s)).join(", ") || "none"} |`, g.t.slice(0, 400));
    const w = await ask(who, `/orgs/geo/projects/${p.number}/archive`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", origin: B }, body: new URLSearchParams({ op: "restore", only: "1" }).toString() });
    say(`${who} restore posted: ${w.status}${w.at ? " -> " + w.at : ""}`);
  }
});

await step("put back: every item restored, the Project private", async () => {
  for (const n of (await list("ARCHIVED")).nodes) await gql(`mutation($p:ID!,$i:ID!){unarchiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{id}}}`, { p: p.id, i: n.id });
  say(await gql(`mutation($p:ID!){updateProjectV2(input:{projectId:$p,public:false}){projectV2{public}}}`, { p: p.id })); const after = await list("NOT_ARCHIVED"); say("not archived after:", after.totalCount, "(was", before.totalCount + ")");
});
await browser.close();
