// The issues list's assignee and milestone filters, and merging from the page through a merge queue. As ines,
// in the throwaway repository; the ruleset that asks for a queue is removed at the end. Prints evidence.
import { branch, browser, flash, go, must, page, R, repo, row, V } from "./collab-pages.ts";
await repo();
const tag = Date.now().toString(36);
const words = async () => (await page.innerText("main")).replace(/\s+/g, " ");
await row("Issues list: assignee and milestone filters, from its menus", async () => {
  const ms = await must("GET", `${V}/milestones`);
  const first = ms.find((m: any) => m.title === "First") ?? (await must("POST", `${V}/milestones`, { title: "First" }));
  await must("POST", `${V}/issues`, { title: `Filter yes ${tag}`, assignees: ["ines"], milestone: first.number });
  await must("POST", `${V}/issues`, { title: `Filter no ${tag}` });
  const out: Record<string, unknown> = {};
  for (const [menu, choice] of [["Assignee", "ines"], ["Milestone", "First"]] as const) {
    await go(`/${R}/issues`);
    const open = page.locator("main summary, main button", { hasText: new RegExp(`^\\s*${menu}`) }).first();
    await open.click();
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator(`main a:visible[href*="${menu.toLowerCase()}="]`, { hasText: choice }).first().click()]);
    const says = await words();
    out[menu] = { at: page.url().split("/issues")[1], yes: says.includes(`Filter yes ${tag}`), no: says.includes(`Filter no ${tag}`) };
  }
  return out;
});
await row("Merge from the page, through a queue", async () => {
  await branch(`q-${tag}`, `queue-${tag}.md`, "queued\n");
  const p = await must("POST", `${V}/pulls`, { title: `Queued ${tag}`, head: `q-${tag}`, base: "main" });
  const rule = await must("POST", `${V}/rulesets`, {
    name: `queue ${tag}`, target: "branch", enforcement: "active",
    conditions: { ref_name: { include: ["refs/heads/main"], exclude: [] } },
    rules: [{ type: "merge_queue", parameters: { check_response_timeout_minutes: 10, grouping_strategy: "ALLGREEN", max_entries_to_build: 5, max_entries_to_merge: 5, merge_method: "MERGE", min_entries_to_merge: 1, min_entries_to_merge_wait_minutes: 0 } }],
  });
  try {
    await go(`/${R}/pull/${p.number}`);
    const button = page.locator("form:has(input[name=action][value=enqueue]) button[type=submit]").first();
    const offered = await button.allInnerTexts();
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), button.click()]);
    const said = await flash();
    const t = Date.now();
    let merged = false;
    while (!merged && Date.now() - t < 120_000) { await page.waitForTimeout(4000); merged = (await must("GET", `${V}/pulls/${p.number}`)).merged; }
    await page.reload();
    return { offered, said, merged, seconds: Math.round((Date.now() - t) / 1000), page: (await words()).match(/(Merged|Open|Queued).{0,100}/)?.[0] };
  } finally {
    await must("DELETE", `${V}/rulesets/${rule.id}`);
  }
});
await browser.close();
