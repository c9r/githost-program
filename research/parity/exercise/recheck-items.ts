// P17 to P22: cells edited in place, Add item by reference, the item panel, converting a draft,
// archiving, and order. Each write is read back through the API or a fresh load.
import { kit } from "./recheck-kit.ts";
import { gql, REPO } from "./lib.ts";
const { browser, page, p, url, text, flash, shown, pop, go, step, say, frame } = await kit("items");
const F = p.fields;
const all = `${url}/views/1`;
const values = async (title: string) => {
  const r = await gql(`query($p:ID!){node(id:$p){... on ProjectV2{items(first:30){nodes{type content{... on Issue{title number} ... on PullRequest{title number} ... on DraftIssue{title body}} fieldValues(first:20){nodes{... on ProjectV2ItemFieldSingleSelectValue{name field{... on ProjectV2FieldCommon{name}}} ... on ProjectV2ItemFieldDateValue{date field{... on ProjectV2FieldCommon{name}}} ... on ProjectV2ItemFieldNumberValue{number field{... on ProjectV2FieldCommon{name}}} ... on ProjectV2ItemFieldTextValue{text field{... on ProjectV2FieldCommon{name}}} ... on ProjectV2ItemFieldIterationValue{title field{... on ProjectV2FieldCommon{name}}}}}}}}}}`, { p: p.id });
  const n = r.data?.node.items.nodes.find((x: any) => x.content?.title === title);
  return n === undefined ? `no item titled ${title}` : `${n.type} ${n.content.number ?? ""} body=${JSON.stringify(n.content.body ?? "")} ` + n.fieldValues.nodes.filter((v: any) => v.field && v.field.name !== "Title").map((v: any) => `${v.field.name}=${v.name ?? v.date ?? v.number ?? v.text ?? v.title}`).join(", ");
};
const show = async (names: string[]) => {
  await page.goto(all);
  for (const n of names) { await pop("pj-fields"); await go(page.locator("#pj-fields a", { hasText: n }).first()); }
  await go(page.locator('form:has(input[name=op][value=view-save]) button:visible').first());
};

await step("P18: every kind of field, set in its cell", async () => {
  await show(["Priority", "Sprint", "Start", "Estimate", "Notes"]);
  const title = p.second.title;
  const cell = (f: string) => page.locator(`[name="value:${F[f]}"][aria-label*="${title}"]`).first();
  const wait = () => page.waitForResponse((r: any) => r.request().method() === "POST", { timeout: 45_000 }).then((r: any) => r.status()).catch(() => "no post");
  for (const [f, act] of [
    ["Priority", () => cell("Priority").selectOption({ label: "P0" })],
    ["Sprint", () => cell("Sprint").selectOption({ index: 1 })],
    ["Estimate", async () => { await cell("Estimate").fill("8"); await cell("Estimate").press("Tab"); }],
    ["Notes", async () => { await cell("Notes").fill("typed in the cell"); await cell("Notes").press("Tab"); }],
    ["Start", async () => { await cell("Start").fill("2026-12-16"); await cell("Start").press("Tab"); }],
  ] as [string, () => Promise<unknown>][]) { const posted = wait(); await act(); say(f, "posted:", await posted); await page.waitForTimeout(2000); }
  await page.goto(all);
  say("cells on a fresh load:", await Promise.all(["Estimate", "Notes", "Start"].map((f) => cell(f).inputValue())));
  say("API:", await values(title));
  await frame("recheck-table");
});
await step("P19: Add item by owner/repo#12, by an address, and a title", async () => {
  for (const [what, v] of [["reference", `${REPO}#${p.byRef}`], ["address", `${new URL(url).origin}/${REPO}/issues/${p.byAddress}`], ["draft title", "Typed as a title"], ["one that isn't there", `${REPO}#9999`]] as const) {
    await page.goto(all); await page.locator("summary", { hasText: "Add item" }).first().click();
    const i = page.locator("details[open] input[name=title]").first(); await i.fill(v); await i.press("Enter"); await page.waitForTimeout(8000);
    const said = await flash(); await page.goto(all); say(what, v, "| said:", said, "| items:", await shown(".pj-shown"));
  }
  const t = await text(); say("by reference listed:", t.includes("Recheck by reference"), "by address listed:", t.includes("Recheck by address"), "title listed:", t.includes("Typed as a title"));
  say("a # picker or bulk add:", (await shown("button, a, summary")).filter((x: string) => /bulk|from repository|picker/i.test(x)));
});
await step("P20: open a draft, edit it, convert it", async () => {
  await page.goto(all); await go(page.locator("main a", { hasText: "A draft to open" }).first());
  say("panel:", page.url().split("?")[1], "|", (await text("#pj-pane")).slice(0, 160));
  await page.fill("#pj-pane-title", "A draft, edited"); await page.fill("#pj-pane-body", "Edited **body**."); await go(page.locator("#pj-pane form", { has: page.locator("#pj-pane-title") }).locator("button[type=submit]"));
  say("save said:", await flash(), "| API:", await values("A draft, edited"));
  await page.fill("#pj-pane-repo", REPO); await go(page.locator("#pj-pane button", { hasText: "Convert to issue" }));
  say("convert said:", await flash(), "| API:", await values("A draft, edited"));
  await frame("recheck-pane");
});
await step("P21: archive, delete, archived items", async () => {
  await page.goto(all); const b = page.locator('button[aria-label^="Move “"]').first(); await b.click();
  say("item menu:", await shown(`#${await b.getAttribute("popovertarget")} button, #${await b.getAttribute("popovertarget")} a`));
  await page.goto(all); await go(page.locator("main a", { hasText: "A draft, edited" }).first()).catch(() => undefined);
  say("panel offers:", await shown("#pj-pane button, #pj-pane a"));
  say("anything named archive or delete on the view:", (await shown("main button, main a, main summary")).filter((x: string) => /archiv|delete|remove/i.test(x)));
});
await step("P22: Move to bottom", async () => {
  const order = async () => (await page.$$eval("main tbody tr", (r: Element[]) => r.map((x) => x.querySelector("a")?.textContent?.trim()).filter(Boolean))).slice(0, 8);
  await page.goto(all); say("before:", await order());
  const b = page.locator('button[aria-label^="Move “"]').first(); await b.click();
  await page.locator(`#${await b.getAttribute("popovertarget")} button`, { hasText: "Move to bottom" }).click(); await page.waitForTimeout(8000);
  await page.goto(all); say("after:", await order());
});
await browser.close();
