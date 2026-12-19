// P17: the first date field, made from an empty roadmap on a Project that has none (`PROJECT`, its
// number), and what the roadmap offers after that.
import { open, gql, say, B, OWNER } from "./lib.ts";
const { browser, page, frame } = await open(); const n = Number(process.env.PROJECT), at = `${B}/orgs/${OWNER}/projects/${n}/views/1?layout=roadmap`;
const fields = async () => (await gql(`{organization(login:"${OWNER}"){projectV2(number:${n}){fields(first:40){nodes{... on ProjectV2FieldCommon{name dataType}}}}}}`)).data?.organization.projectV2.fields.nodes.filter((f: any) => ["DATE", "ITERATION"].includes(f.dataType));
const words = async () => (await page.innerText("main")).replace(/\s+/g, " ").slice(-420);
await page.goto(at); say("date fields before:", await fields(), "| page:", await words()); await frame("first-date");
const add = page.locator("main button", { hasText: "Add date field" }).first(); say("Add date field offered:", await add.count());
if (await add.count()) {
  const name = page.locator("main form", { has: page.locator("button", { hasText: "Add date field" }) }).locator("input:not([type=hidden])").first(); say("name box holds:", await name.inputValue());
  await name.fill("Ship by"); await add.click(); await page.waitForTimeout(12_000); say("after:", page.url().replace(B, ""), await fields(), "| page:", await words());
  await page.goto(at); say("a second one offered:", await page.locator("main button", { hasText: "Add date field" }).count(), "| page:", await words());
}
await browser.close();
