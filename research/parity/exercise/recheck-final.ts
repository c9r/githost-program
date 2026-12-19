// P25's auto-archive (githost main e686acca1d or later), P21's archived items over MCP and REST (a09742f2f1 or
// later), and a cell's save after someone else changed it, on the agent recheck Project and the items one. Auto-
// archive is turned on with `is:closed`, an issue of geo/atlas on the Project is closed, and it should leave the
// views for Archived items; pat, given Read, should see it there only as "Redacted item". Ends with auto-archive
// off, every item restored, and pat's role removed.
import { readFileSync } from "node:fs";
import { api, gql, say, tmp, B, OWNER, TOKEN } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
import { call } from "./mcp.ts";
const { browser, page, all, flash, step, frame } = await kit("agent");
const p = all.agent, url = `${B}/orgs/${OWNER}/projects/${p.number}`;
const pat = readFileSync(`${tmp}/use/pat.txt`, "utf8").trim().replace(/^githost_session=/, "");
const archived = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:50,archivedStates:[ARCHIVED]){nodes{id content{... on Issue{title number state} ... on DraftIssue{title}}}}}}}`, { p: p.id })).data?.node?.items?.nodes ?? []);
const tag = `fin${Date.now() % 100000}`;

let num = 0;
await step("P25: auto-archive with is:closed, and an issue closed", async () => {
  const i = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues`, { title: `Closed and archived ${tag}` })).json as any; num = i.number;
  say("added:", !!(await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: p.id, c: i.node_id })).data?.addProjectV2ItemById);
  await page.goto(`${url}/workflows`); say("auto-archive sheet:", (await page.innerText("#auto-archive")).replace(/\s+/g, " ").slice(0, 300));
  await page.fill("#pjw-archive", "is:closed"); await page.locator("#auto-archive input[name=enabled]").check();
  await Promise.all([page.waitForURL(/workflows/), page.locator("#auto-archive button[type=submit]").first().click()]); await page.waitForTimeout(4000); say("turned on:", await flash());
  say("archived at once:", (await archived()).map((n: any) => `${n.content?.title} (${n.content?.state ?? "draft"})`));
  say("closed:", (await api("PATCH", `/api/v3/repos/${OWNER}/atlas/issues/${num}`, { state: "closed" })).status); await page.waitForTimeout(20_000);
  const a = await archived(); say("archived after closing:", a.map((n: any) => n.content?.title), "| ours there:", a.some((n: any) => n.content?.number === num));
  await page.goto(`${url}/archive`); say("Archived items page:", (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 400)); await frame("auto-archived");
});

await step("P21: archived items over MCP and REST", async () => {
  await call("project_archived", { owner: OWNER, number: p.number });
  await call("project_archived", { owner: OWNER, number: p.number, query: "Closed" });
  const r = await api("GET", `/api/v3/orgs/${OWNER}/projectsV2/${p.number}/items?q=${encodeURIComponent("is:archived")}`); say("REST is:archived:", r.status, Array.isArray(r.json) ? (r.json as any[]).map((x) => `${x.content?.title} archived_at=${x.archived_at}`) : JSON.stringify(r.json).slice(0, 200));
  const n = await api("GET", `/api/v3/orgs/${OWNER}/projectsV2/${p.number}/items`); say("REST without it:", n.status, Array.isArray(n.json) ? `${(n.json as any[]).length} items, archived among them: ${(n.json as any[]).filter((x) => x.archived_at).length}` : "");
});

await step("P25 and P21: what pat, given Read, gets of the archive", async () => {
  await page.goto(`${url}/settings/access`); await page.fill("#pja-login", "pat"); await page.selectOption("#pja-role", "read");
  await Promise.all([page.waitForURL(/access/), page.locator("form:has(#pja-login) button[type=submit]").click()]); await page.waitForTimeout(3000);
  const h = await (await fetch(`${url}/archive`, { headers: { cookie: `githost_session=${pat}` } })).text();
  say(`pat's archive page: our title shown ${h.includes(`Closed and archived ${tag}`)} | "Redacted item" ×${(h.match(/Redacted item/g) ?? []).length} | Restore offered ${/>Restore</.test(h)}`);
  const m = await fetch(`${B}/mcp`, { method: "POST", headers: { authorization: `Bearer ${pat}`, "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "project_archived", arguments: { owner: OWNER, number: p.number } } }) });
  const t = await m.text(); say(`pat over MCP: ${m.status} | our title shown ${t.includes(`Closed and archived ${tag}`)} | geo/atlas named ${t.includes("geo/atlas")} |`, t.replace(/\s+/g, " ").slice(0, 400));
  await page.goto(`${url}/settings/access`); await page.locator('a[aria-label="Remove pat"]').click(); await page.waitForLoadState("load");
  await Promise.all([page.waitForURL(/access/), page.locator("button", { hasText: "Yes, remove this role" }).click()]); await page.waitForTimeout(3000); say("pat's role removed:", await flash());
});

await step("put back: auto-archive off, every item restored", async () => {
  await page.goto(`${url}/workflows`); await page.locator("#auto-archive input[name=enabled]").uncheck();
  await Promise.all([page.waitForURL(/workflows/), page.locator("#auto-archive button[type=submit]").first().click()]); await page.waitForTimeout(3000); say("turned off:", await flash());
  for (const n of await archived()) await gql(`mutation($p:ID!,$i:ID!){unarchiveProjectV2Item(input:{projectId:$p,itemId:$i}){item{id}}}`, { p: p.id, i: n.id });
  say("archived now:", (await archived()).length);
});

const it = all.items;
await step("Saves: a cell changed after someone else changed it", async () => {
  const notes = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{fields(first:40){nodes{... on ProjectV2FieldCommon{id name}}}}}}`, { p: it.id })).data.node.fields.nodes).find((x: any) => x.name === "Notes").id;
  await page.goto(`${B}/orgs/${OWNER}/projects/${it.number}/views/1`); const row = page.locator("main tbody tr").first(); const title = (await row.innerText()).split("\n").map((s) => s.trim()).filter(Boolean)[0];
  const cell = page.locator(`[name="value:${it.fields.Notes}"][aria-label*="${title}"]`).first(); say("item:", title, "| the page shows:", await cell.inputValue());
  const item = ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:20){nodes{id content{... on Issue{title} ... on DraftIssue{title}}}}}}}`, { p: it.id })).data.node.items.nodes).find((n: any) => n.content?.title === title);
  say("someone else sets it:", JSON.stringify((await gql(`mutation($p:ID!,$i:ID!,$f:ID!){updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,value:{text:"${tag}: set behind the page"}}){projectV2Item{id}}}`, { p: it.id, i: item.id, f: notes })).errors ?? "ok"));
  await cell.fill(`${tag}: typed on the page`); await cell.press("Tab"); await page.waitForTimeout(8000);
  say("page says:", (await page.$$eval(".flash, [role=alert]", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 400));
  say("offers:", await page.$$eval(".flash button, .flash a, [role=alert] button, [role=alert] a", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)), "| the cell holds:", await cell.inputValue().catch(() => "?"));
  const v = await gql(`query($i:ID!){node(id:$i){... on ProjectV2Item{fieldValueByName(name:"Notes"){... on ProjectV2ItemFieldTextValue{text}}}}}`, { i: item.id }); say("stored now:", JSON.stringify(v.data?.node?.fieldValueByName ?? v.errors));
  await frame("final-conflict");
});
await browser.close();
void TOKEN;
