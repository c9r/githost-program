// P24 on the page (githost main b1efdd2404 or later): Manage access and the README, as a person does them, on a
// private Project of its own in ORG (default um-check, whose members include rhea and pat). Each change is then
// read as the people it's about: pat given a role and then not, an agent given one, the organization's base
// role for its members. Tokens for rhea and pat are in $TMPDIR/use/<name>.txt. The Project is left private.
import { readFileSync } from "node:fs";
import { open, gql, say, tmp, B } from "./lib.ts";
const ORG = process.env.ORG ?? "um-check";
const tok = (who: string) => readFileSync(`${tmp}/use/${who}.txt`, "utf8").trim().replace(/^githost_session=/, "");
const { browser, page, frame } = await open(); page.setDefaultTimeout(60_000);
const flash = async () => (await page.$$eval(".flash", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 300);
const step = async (what: string, f: () => Promise<void>) => { say(`\n== ${what}`); try { await f(); } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); } };

const org = (await gql(`{organization(login:"${ORG}"){id}}`)).data.organization.id;
const p = (await gql(`mutation($o:ID!){createProjectV2(input:{ownerId:$o,title:"Access check"}){projectV2{id number}}}`, { o: org })).data.createProjectV2.projectV2;
await gql(`mutation($p:ID!){addProjectV2DraftIssue(input:{projectId:$p,title:"Only for those given access"}){projectItem{id}}}`, { p: p.id });
const url = `${B}/orgs/${ORG}/projects/${p.number}`, access = `${url}/settings/access`;
say("Project:", ORG, p.number);

// What someone sees: the page's status, the draft's title or not, GraphQL's answer, and whether a write is let through.
const as = async (who: string, write = false) => {
  const pg = await fetch(`${url}/views/1`, { headers: { cookie: `githost_session=${tok(who)}` }, redirect: "manual" });
  const t = await pg.text();
  const g = await (await fetch(`${B}/api/graphql`, { method: "POST", headers: { authorization: `Bearer ${tok(who)}`, "content-type": "application/json" }, body: JSON.stringify({ query: `{organization(login:"${ORG}"){projectV2(number:${p.number}){title items(first:5){nodes{content{... on DraftIssue{title}}}}}}}` }) })).json() as any;
  let w = "";
  if (write) { const r = await (await fetch(`${B}/api/graphql`, { method: "POST", headers: { authorization: `Bearer ${tok(who)}`, "content-type": "application/json" }, body: JSON.stringify({ query: `mutation{addProjectV2DraftIssue(input:{projectId:"${p.id}",title:"Added by ${who}"}){projectItem{id}}}` }) })).json() as any; w = r.errors ? `write refused: ${r.errors[0].message}` : "write let through"; }
  say(`  ${who}: page ${pg.status}${pg.headers.get("location") ? " -> " + pg.headers.get("location") : ""}, draft ${t.includes("Only for those given access") ? "shown" : "not shown"} | GraphQL ${g.data?.organization?.projectV2 ? "reads it: " + JSON.stringify(g.data.organization.projectV2.items.nodes.map((n: any) => n.content?.title)) : "nothing: " + (g.errors?.[0]?.message ?? "null")}${w ? " | " + w : ""}`);
};
const base = async (role: string) => { await page.goto(access); await page.selectOption("#pja-base", role); await Promise.all([page.waitForURL(/access/), page.locator("form:has(#pja-base) button[type=submit]").click()]); await page.waitForTimeout(4000); say(`base role ${role}:`, await flash()); };
const add = async (login: string, role: string) => { await page.goto(access); await page.fill("#pja-login", login); await page.selectOption("#pja-role", role); await Promise.all([page.waitForURL(/access/), page.locator("form:has(#pja-login) button[type=submit]").click()]); await page.waitForTimeout(4000); say(`add ${login} as ${role}:`, await flash()); };
const listed = async () => { await page.goto(access); return (await page.innerText("main")).replace(/\s+/g, " "); };

await step("before: a new private Project, as its members and an outsider", async () => {
  await page.goto(access); say("access page:", (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 600)); await frame("access-before");
  say("base role now:", await page.$eval("#pja-base", (s: any) => s.value)); for (const who of ["rhea", "pat", "reviewer-sam"]) await as(who);
});
await step("base role: No access, then pat given Read", async () => {
  await base("none"); for (const who of ["rhea", "pat"]) await as(who);
  await add("pat", "read"); say("listed:", (await listed()).match(/People and agents.{0,300}/)?.[0] ?? (await listed()).slice(0, 400)); await as("pat", true); await as("rhea");
});
await step("pat's role raised to Write, from the row", async () => {
  await page.goto(access); await page.selectOption('select[aria-label="pat\'s role"]', "write");
  await Promise.all([page.waitForURL(/access/), page.locator('button[aria-label="Save pat\'s role"]').click()]); await page.waitForTimeout(4000); say("flash:", await flash()); await as("pat", true);
});
await step("an agent given a role", async () => { await add("ines/builder-7", "read"); const t = await listed(); say("builder-7 listed:", /builder-7/.test(t), t.match(/.{0,80}builder-7.{0,80}/)?.[0]); await frame("access-with-agent"); });
await step("pat removed: the access goes with the role", async () => {
  await page.goto(access); await page.locator('a[aria-label="Remove pat"]').click(); await page.waitForLoadState("load"); await frame("access-remove-confirm");
  await Promise.all([page.waitForURL(/access/), page.locator("button", { hasText: "Yes, remove this role" }).click()]); await page.waitForTimeout(4000); say("flash:", await flash()); await as("pat", true);
});
await step("base role Read, then Write, then No access, for every member", async () => {
  await base("read"); await as("rhea", true); await base("write"); await as("rhea", true); await base("none"); await as("rhea"); await as("reviewer-sam");
});
await step("README: written in settings, shown on the Project's page", async () => {
  await page.goto(`${url}/settings`); await page.fill("#pjs-readme", "# Access check\n\nWho can use this Project is set in **Manage access**.");
  await Promise.all([page.waitForURL(/settings/), page.locator('section[aria-labelledby="pjs-readme-h"] button[type=submit]').first().click()]); await page.waitForTimeout(4000); say("flash:", await flash());
  await page.goto(`${url}/views/1`); const d = page.locator("details.pj-readme"); say("README on the page:", await d.count()); if (await d.count()) { await d.locator("summary").click(); say("  its text:", (await d.innerText()).replace(/\s+/g, " "), "| bold:", await d.locator("strong").count(), "| heading:", await d.locator("h1, h2, h3").count()); await frame("readme-shown"); }
});
await browser.close();
