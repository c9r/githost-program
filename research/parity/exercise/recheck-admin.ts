// P1 to P4 and P24 to P28: the lists, New project from them, settings, workflows, templates and
// copies, and how a person gets to each from the Project.
import { kit } from "./recheck-kit.ts";
import { api, gql, B } from "./lib.ts";
const { browser, page, p, url, text, flash, shown, go, step, say, frame } = await kit("admin");
const n = (u: string) => u.replace(B, "").split("?")[0];
const proj = async () => JSON.stringify((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{title shortDescription readme public closed template}}}`, { p: p.id })).data?.node);

await step("P1, P2, P3: the lists, and New project from each", async () => {
  for (const [who, path] of [["org", "/orgs/geo/projects"], ["person", "/users/ines/projects"]] as const) {
    const r = await page.goto(B + path); say(who, r?.status(), "|", (await text()).slice(0, 330));
    await page.locator("button, summary", { hasText: "New project" }).first().click(); await page.fill("#np-title", `Made from the ${who} list`); await go(page.locator("form:has(#np-title) button[type=submit]")); say("made:", n(page.url()));
    await page.goto(`${B}${path}?query=${encodeURIComponent("is:open Made")}`); say("search finds it:", (await text()).includes(`Made from the ${who} list`));
  }
  for (const path of ["/geo", "/ines"]) { await page.goto(B + path); say(`links to a Projects list on ${path}:`, await page.$$eval('a[href$="/projects"]', (a: Element[]) => a.map((x) => x.getAttribute("href")))); }
});
await step("how the Project page leads to settings, workflows and copy", async () => {
  await page.goto(`${url}/views/1`);
  say("links:", await page.$$eval("a", (a: Element[], base: string) => a.map((x) => x.getAttribute("href") ?? "").filter((h) => h.startsWith(base) && !h.includes("/views/")), n(url)));
});
await step("P24: settings", async () => {
  const r = await page.goto(`${url}/settings`); say(r?.status(), "|", (await text()).slice(0, 700));
  await page.fill("#pjs-title", "Recheck admin, renamed"); await page.fill("#pjs-desc", "Set on the page"); await go(page.locator("button[name=action][value=about]")); say("about:", await flash());
  await page.locator("#pjs-readme").evaluate((e: HTMLElement) => e.closest("details")?.setAttribute("open", "")); await page.fill("#pjs-readme", "# Readme from the page"); await go(page.locator("button[name=action][value=readme]")); say("readme:", await flash());
  say("API:", await proj());
  await page.goto(`${url}/views/1`); say("README on the Project's view:", (await text()).includes("Readme from the page"));
  await page.goto(`${url}/settings`); say("README on settings, rendered:", await page.locator("main h1", { hasText: "Readme from the page" }).count());
  say("who has access, fields, on settings:", (await shown("main h2, main h3, main label")));
  await go(page.locator("button[name=action][value=state]")); say("close:", await flash(), await proj());
  await page.goto(`${url}/settings`); await go(page.locator("button[name=action][value=state]")); say("reopen:", await flash());
});
await step("P25: workflows, set and then watched", async () => {
  const r = await page.goto(`${url}/workflows`); say(r?.status(), "|", (await text()).slice(0, 700));
  const f = page.locator("main form", { hasText: "is closed" }).first(); await f.locator("select[name=option]").selectOption({ label: "Done" }); await f.locator("input[name=enabled]").check(); await go(f.locator("button[type=submit]")); say("closed -> Done, on:", await flash());
  const added = page.locator("main form", { hasText: "is added" }).first(); await added.locator("select[name=option]").selectOption({ label: "Todo" }); await added.locator("input[name=enabled]").check(); await go(added.locator("button[type=submit]")); say("added -> Todo, on:", await flash());
  const made = (await api("POST", "/api/v3/repos/geo/atlas/issues", { title: "Recheck: a workflow's issue" })).json as any;
  await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: p.id, c: made.node_id });
  const status = async () => (await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:30){nodes{content{... on Issue{number}} fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}}}}`, { p: p.id })).data?.node.items.nodes.find((x: any) => x.content?.number === made.number)?.fieldValueByName?.name ?? null;
  const until = async (want: string) => { const t0 = Date.now(); let s = await status(); while (s !== want && Date.now() - t0 < 12000) { await new Promise((r) => setTimeout(r, 800)); s = await status(); } return `${s} after ${Math.round((Date.now() - t0) / 1000)} s`; };
  say(`#${made.number} added, Status:`, await until("Todo"));
  await api("PATCH", `/api/v3/repos/geo/atlas/issues/${made.number}`, { state: "closed" }); say("closed, Status:", await until("Done"));
  say("auto-add or auto-archive offered:", (await text()).match(/auto-?\s?(add|archive)/gi));
});
await step("P27: template and copy", async () => {
  await page.goto(`${url}/settings`); await go(page.locator("button[name=action][value=template]")); say("template:", await flash(), await proj());
  const r = await page.goto(`${url}/copy`); say("copy page:", r?.status(), "|", (await text()).slice(0, 420));
  await page.fill("#pjc-title", "A copy"); await page.locator("input[name=drafts]").check(); await go(page.locator("main form:has(#pjc-title) button[type=submit]")); say("landed:", n(page.url()), await flash());
  const num = Number(page.url().match(/projects\/(\d+)/)?.[1]);
  say("the copy:", JSON.stringify((await gql(`{organization(login:"geo"){projectV2(number:${num}){title readme template fields(first:30){totalCount} views(first:9){nodes{name layout}} items(first:9){nodes{type}}}}}`)).data).slice(0, 420));
});
await step("P24: delete, on the copy", async () => {
  const base = page.url().split("/views")[0].split("?")[0]; await page.goto(`${base}/settings?confirm=delete`); await page.fill("#pjs-verify", "A copy"); await go(page.locator("button[name=action][value=delete]")); say("delete:", n(page.url()), await flash());
  say("gone:", (await page.goto(`${base}/settings`))?.status());
});
await step("P26, P28, P29: insights, Repository.projectsV2, MCP", async () => {
  say("insights:", (await page.goto(`${url}/insights`))?.status());
  say("projectsV2:", JSON.stringify(await gql(`{repository(owner:"geo",name:"orbit"){projectsV2(first:3){totalCount}}}`)).slice(0, 200));
  const { mcp } = await import("./mcp.ts"); const l = await mcp("tools/list", {}, 2);
  say("MCP tools naming a Project:", l.result.tools.filter((t: any) => /projectsV2|database Project|orgs\/|Project's (item|view|field)/i.test(t.description + JSON.stringify(t.inputSchema))).map((t: any) => t.name));
});
await browser.close();
