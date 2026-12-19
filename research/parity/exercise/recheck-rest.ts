// P4, P8, P17: a Project linked from the repository's Projects tab; a view's changes saved as a new
// view; and what makes, changes or refuses a custom field, over GraphQL and on the pages.
import { kit } from "./recheck-kit.ts";
import { gql, B, REPO } from "./lib.ts";
const { browser, page, p, url, text, flash, tabs, shown, pop, go, step, say, frame } = await kit("items");
await step("P4: link a Project from the repository's Projects tab", async () => {
  await page.goto(`${B}/${REPO}/projects`); say("before:", (await text()).slice(0, 400));
  await page.locator(".rp-link summary, .rp-link button").first().click(); await frame("recheck-link");
  await go(page.locator(".rp-link button.menu-item", { hasText: "Recheck items" }).first()); say("said:", await flash()); await page.goto(`${B}/${REPO}/projects`); say("listed:", (await text()).includes("Recheck items"));
});
await step("P8: Save changes to new view", async () => {
  await page.goto(`${url}/views/1`); await pop("vt-menu"); await pop("vt-group"); await go(page.locator("#vt-group a", { hasText: "Status" }).first());
  await pop("vt-menu"); await pop("vt-save-new"); await page.fill("#vt-save-new-name", "By status"); await go(page.locator("#vt-save-new button[type=submit]"));
  say("said:", await flash(), await tabs(), "| grouped:", /In Progress 1/.test(await text()), "| unsaved:", (await text()).includes("Unsaved changes"));
  await page.goto(`${url}/views/1`); say("the first view is as it was:", !/In Progress 1 Recheck/.test(await text()));
});
await step("P17: custom fields", async () => {
  const add = (name: string, rest: string) => gql(`mutation($p:ID!){createProjectV2Field(input:{projectId:$p,name:"${name}",${rest}}){projectV2Field{... on ProjectV2FieldCommon{id name dataType}}}}`, { p: p.id });
  say("multi-select:", await add("Areas", `dataType:MULTI_SELECT`)); const t = await add("Scratch", "dataType:TEXT"); say("text:", t);
  const id = t.data?.createProjectV2Field.projectV2Field.id;
  say("rename:", await gql(`mutation($f:ID!){updateProjectV2Field(input:{fieldId:$f,name:"Scratch, renamed"}){projectV2Field{... on ProjectV2FieldCommon{name}}}}`, { f: id })); say("delete:", await gql(`mutation($f:ID!){deleteProjectV2Field(input:{fieldId:$f}){projectV2Field{... on ProjectV2FieldCommon{name}}}}`, { f: id }));
  await page.goto(`${url}/views/1`); await pop("pj-fields"); say("the + menu offers a new field:", (await shown("#pj-fields a, #pj-fields button")).filter((x: string) => /new|add|create/i.test(x)));
  await page.goto(`${url}/settings`); say("settings name fields:", (await shown("main h2, main h3, main a, main button")).filter((x: string) => /field/i.test(x)));
});
await browser.close();
