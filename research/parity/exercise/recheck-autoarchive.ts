// P25's auto-archive after githost main 92000db791 (its switch, e3043e216a), where it looks within a minute of any change: on the agent
// recheck Project, turned on with `is:closed`, what's closed already goes at once; then an issue added and closed
// should leave the views within about a minute, while one left open stays. Ends with auto-archive off and every
// item restored.
import { api, gql, say, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const { browser, page, all, flash, step, frame } = await kit("agent");
const p = all.agent, url = `${B}/orgs/${OWNER}/projects/${p.number}`, tag = `aa${Date.now() % 100000}`;
const archived = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:50,archivedStates:[ARCHIVED]){nodes{id content{... on Issue{title number state}}}}}}}`, { p: p.id })).data?.node?.items?.nodes ?? []) as any[];
const add = async (title: string) => { const i = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues`, { title })).json as any; await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: p.id, c: i.node_id }); return i.number as number; };
const set = async (on: boolean) => {
  await page.goto(`${url}/workflows`);
  // Its switch saves as it's turned (main e3043e216a), with the filter typed beside it.
  if (on) await page.fill("#pjw-archive", "is:closed");
  const sw = page.locator("#auto-archive [data-pjw-switch]").first();
  if ((await sw.isChecked()) !== on) await Promise.all([page.waitForNavigation({ waitUntil: "load" }), sw.click()]);
  else if (on) await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator("#auto-archive button[type=submit]").first().click()]); await page.waitForTimeout(2000); say(on ? "turned on:" : "turned off:", await flash());
};

await step("P25: auto-archive with is:closed, an issue closed, archived within a minute", async () => {
  say("archived before:", (await archived()).map((n) => n.content?.title));
  const shut = await add(`Closed after it's on ${tag}`), open = await add(`Left open ${tag}`);
  await set(true); const on = Date.now();
  for (let s = 0; s <= 90; s += 10) { const a = await archived(); if (a.length) { say(`at once (${Math.round((Date.now() - on) / 1000)} s):`, a.map((n) => `${n.content?.title} (${n.content?.state})`)); break; } await page.waitForTimeout(10_000); }
  say("closed:", (await api("PATCH", `/api/v3/repos/${OWNER}/atlas/issues/${shut}`, { state: "closed" })).status); const at = Date.now();
  let gone = false;
  while (Date.now() - at < 180_000) { const a = await archived(); if (a.some((n) => n.content?.number === shut)) { gone = true; break; } await page.waitForTimeout(10_000); }
  const a = await archived();
  say(`closed issue archived: ${gone} after ${Math.round((Date.now() - at) / 1000)} s | the open one archived: ${a.some((n) => n.content?.number === open)}`);
  await page.goto(`${url}/archive`); say("Archived items page:", (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 300)); await frame("autoarchive-fix");
  const m = await api("GET", `/api/v3/orgs/${OWNER}/projectsV2/${p.number}/items?q=${encodeURIComponent("is:archived")}`); say("REST is:archived:", m.status, Array.isArray(m.json) ? (m.json as any[]).map((x) => x.content?.title) : "");
});

await step("put back: auto-archive off, every item restored", async () => {
  await set(false);
  for (const n of await archived()) await gql(`mutation($p:ID!,$i:ID!){unarchiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{id}}}`, { p: p.id, i: n.id });
  say("archived now:", (await archived()).length);
});
await browser.close();
