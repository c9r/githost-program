// P20 (githost main 198c9a9953 or later): an issue's description in a Project's side panel is formatted as on its own
// page, and a script in it doesn't run. On the agent recheck Project, with an issue it files in geo/atlas.
import { api, gql, say, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const { browser, page, p, url, step, frame } = await kit("agent");
let ran = false; page.on("dialog", async (d: any) => { ran = true; await d.dismiss(); });
await step("P20: an issue's description, formatted in the side panel", async () => {
  const body = "## Steps\n\n- one **bold** step\n- a [link](https://example.com)\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```\ncode here\n```\n\n<script>alert(1)</script><img src=x onerror=alert(2)>";
  let i = ((await api("GET", `/api/v3/repos/${OWNER}/atlas/issues?state=open&per_page=100`)).json as any[]).find((x) => x.title === "Formatted in the panel");
  if (!i) { i = (await api("POST", `/api/v3/repos/${OWNER}/atlas/issues`, { title: "Formatted in the panel", body })).json; const add = await gql(`mutation($p:ID!,$c:ID!){addProjectV2ItemById(input:{projectId:$p,contentId:$c}){item{id}}}`, { p: p.id, c: i.node_id }); say("added:", !!add.data?.addProjectV2ItemById); }
  say("issue:", i.number);
  // On the board, a card opens the side panel; in the table, an issue's title goes to its own page.
  await page.goto(`${url}/views/1?layout=board`); await page.locator('main a[href*="pane=issue"]', { hasText: "Formatted in the panel" }).first().click(); await page.waitForTimeout(8000);
  say("address:", page.url().split("?")[1]);
  const pane = page.locator("#pj-pane");
  const html = await pane.innerHTML().catch(() => ""); const words = (await pane.innerText().catch(() => "")).replace(/\s+/g, " ");
  say("heading:", /<h2/.test(html), "| list:", /<li/.test(html), "| bold:", /<strong/.test(html), "| link:", /href="https:\/\/example.com"/.test(html), "| table:", /<table/.test(html), "| code:", /<pre|<code/.test(html), "| raw ** shown:", words.includes("**"), "| a script ran:", ran);
  say("panel says:", words.slice(0, 300)); await frame("panel-formatted");
});
await browser.close();
