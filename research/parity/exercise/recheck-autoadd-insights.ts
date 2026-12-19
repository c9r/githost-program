// P25 and P26 on the page (githost main b1efdd2404 or later), on the agent recheck Project (geo's, holding issues
// from the private geo/atlas): auto-add from geo/atlas with a label filter, and an issue that matches and one that
// doesn't; then Insights: a chart made, configured and saved, and read by pat given only Read here, who can't read
// geo/atlas. Nothing from those issues should reach pat, by title, repository or field value. Ends with auto-add
// off and pat's role removed.
import { readFileSync } from "node:fs";
import { api, gql, say, tmp, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const { browser, page, p, url, text, flash, step, frame } = await kit("agent");
const pat = readFileSync(`${tmp}/use/pat.txt`, "utf8").trim().replace(/^githost_session=/, "");
const titles = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:50){nodes{content{... on Issue{title} ... on PullRequest{title} ... on DraftIssue{title}}}}}}}`, { p: p.id })).data?.node?.items?.nodes ?? []).map((n: any) => n.content?.title);
const tag = `aa${Date.now() % 100000}`;

await step("P25: auto-add from geo/atlas, issues with one label", async () => {
  await page.goto(`${url}/workflows`); await page.fill("#pjw-new-repo", `${OWNER}/atlas`); await page.fill("#pjw-new-filter", `is:issue label:${tag}`);
  await Promise.all([page.waitForURL(/workflows/), page.locator("form:has(#pjw-new-repo) button[type=submit]").click()]); await page.waitForTimeout(4000);
  say("flash:", await flash(), "| section:", (await text("#auto-add")).slice(0, 300)); await frame("auto-add-on");
  say("label:", (await api("POST", `/api/v3/repos/${OWNER}/atlas/labels`, { name: tag, color: "0e8a16" })).status);
  const yes = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues`, { title: `Matches auto-add ${tag}`, labels: [tag] })).json as any;
  const no = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues`, { title: `Doesn't match auto-add ${tag}` })).json as any;
  say("issues:", yes.number, no.number); await page.waitForTimeout(15_000);
  const t = await titles(); say("matching one in the Project:", t.includes(`Matches auto-add ${tag}`), "| other one:", t.includes(`Doesn't match auto-add ${tag}`));
  const later = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues/${no.number}/labels`, { labels: [tag] })).status; await page.waitForTimeout(15_000);
  say(`labeled #${no.number} afterward (${later}); now in the Project:`, (await titles()).includes(`Doesn't match auto-add ${tag}`));
  await page.goto(`${url}/workflows`); const li = page.locator("#auto-add li.pjw-item, #auto-add [id^=auto-add-]").first(); await li.locator("input[name=enabled]").uncheck();
  await Promise.all([page.waitForURL(/workflows/), li.locator("button[type=submit]").last().click()]); await page.waitForTimeout(4000); say("turned off:", await flash());
});

let chartUrl = "";
await step("P26: a chart made, configured, saved, and still so on a fresh load", async () => {
  await page.goto(`${url}/insights`); say("insights:", (await text()).slice(0, 300));
  await Promise.all([page.waitForLoadState("load"), page.locator("form.pji-new button[type=submit]").click()]); await page.waitForTimeout(3000); chartUrl = page.url(); say("after New chart:", chartUrl.replace(B, ""), (await text()).slice(0, 300));
  await page.selectOption("#pji-layout", { index: 1 }).catch(() => {}); const g = await page.$$eval("#pji-group option", (o: any[]) => o.map((x) => x.textContent)); say("group by offers:", g);
  const y = await page.$$eval("#pji-y option", (o: any[]) => o.map((x) => x.textContent)); say("Y-axis offers:", y);
  if (y.length > 1) await page.selectOption("#pji-y", { index: 1 });
  await Promise.all([page.waitForLoadState("load"), page.locator(".pji-apply button").click()]); say("applied:", (await text(".pji-main")).slice(0, 400));
  const save = page.locator(".pji-save form button[type=submit]").first(); say("save offered:", await save.count());
  if (await save.count()) { await Promise.all([page.waitForLoadState("load"), save.click()]); await page.waitForTimeout(3000); say("saved:", await flash()); }
  chartUrl = page.url(); await page.goto(chartUrl.split("&")[0]); say("fresh load:", (await text(".pji-main")).slice(0, 400)); await frame("insights-chart");
});

const secret = (await titles()).filter((t: string) => t && !/draft/i.test(t));
await step("P26: read by pat, given Read here, who can't read geo/atlas", async () => {
  await page.goto(`${url}/settings/access`); await page.fill("#pja-login", "pat"); await page.selectOption("#pja-role", "read");
  await Promise.all([page.waitForURL(/access/), page.locator("form:has(#pja-login) button[type=submit]").click()]); await page.waitForTimeout(3000); say("pat given Read:", await flash());
  for (const [what, path] of [["saved chart", chartUrl.replace(B, "")], ["by repository", `${chartUrl.replace(B, "").split("?")[0]}?xField=${encodeURIComponent("Repository")}`], ["list", `/orgs/${OWNER}/projects/${p.number}/insights`]] as const) {
    const r = await fetch(B + path, { headers: { cookie: `githost_session=${pat}` }, redirect: "manual" }); const h = await r.text(); const body = h.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    say(`pat, ${what}: ${r.status} | private titles: ${secret.filter((s: string) => h.includes(s)).join(", ") || "none"} | geo/atlas named: ${/geo\/atlas|>atlas</.test(h)} | New chart offered: ${/New chart/.test(h)} | Save offered: ${/name="action" value="save"/.test(h)}`);
    say("   says:", (body.match(/[^.]{0,120}(not counted|can.t see|aren.t counted|isn.t counted|you can.t read)[^.]{0,120}/i)?.[0] ?? body.slice(body.indexOf("Insights"), body.indexOf("Insights") + 400)));
  }
  // The X-axis choices pat gets, to try the Repository field when it's offered by id.
  const h = await (await fetch(B + chartUrl.replace(B, "").split("?")[0], { headers: { cookie: `githost_session=${pat}` } })).text(); const repoId = h.match(/<option value="(\d+)"[^>]*>Repository</)?.[1];
  if (repoId) { const r = await fetch(`${B}${chartUrl.replace(B, "").split("?")[0]}?xField=${repoId}`, { headers: { cookie: `githost_session=${pat}` } }); const t = await r.text(); say(`pat, X-axis Repository: ${r.status} | geo/atlas named: ${/geo\/atlas|>atlas</.test(t)} | private titles: ${secret.filter((s: string) => t.includes(s)).join(", ") || "none"} |`, t.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").match(/X-axis.{0,500}/)?.[0]?.slice(0, 500)); }
  await page.goto(`${url}/settings/access`); await page.locator('a[aria-label="Remove pat"]').click(); await page.waitForLoadState("load");
  await Promise.all([page.waitForURL(/access/), page.locator("button", { hasText: "Yes, remove this role" }).click()]); await page.waitForTimeout(3000); say("pat's role removed:", await flash());
});
await browser.close();
