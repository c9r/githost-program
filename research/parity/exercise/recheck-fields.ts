// P17's field pages (githost main 8ef88eaf5d or later), on the items recheck Project: New field from the table's
// field menu and from settings, each kind made and read back in GraphQL; one renamed and one deleted; an old tab
// saving an option another tab deleted; Status, whose name can't change but whose options can, with the default
// workflows still pointing at the renamed option. Then, in WebKit by taps (PROGRAM_WEBKIT, WEBKIT_CORE as in
// recheck-add-more.ts), a field made and deleted. Every field it makes is deleted, and Status's option renamed back.
import { gql, say, seed, B, OWNER } from "./lib.ts";
import { kit } from "./recheck-kit.ts";
const { browser, ctx, page, all, flash, step, frame, text } = await kit("items");
const it = all.items, url = `${B}/orgs/${OWNER}/projects/${it.number}`, tag = `fd${Date.now() % 100000}`;
const fields = async () => ((await gql(`query($p:ID!){node(id:$p){... on ProjectV2{fields(first:50){nodes{... on ProjectV2FieldCommon{id databaseId name dataType} ... on ProjectV2SingleSelectField{options{id name}} ... on ProjectV2IterationField{configuration{duration iterations{title startDate duration}}}}}}}}`, { p: it.id })).data?.node?.fields?.nodes ?? []) as any[];
const said = async (pg = page) => (await pg.$$eval(".flash, [role=alert]", (e: Element[]) => e.map((x) => (x as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean))).join(" | ").slice(0, 300);
const make = async (name: string, type: string, extra: (pg: any) => Promise<void> = async () => {}, pg = page) => {
  await pg.goto(`${url}/settings/fields/new`); await pg.fill("#pfn-name", name); await pg.check(`input[name=type][value=${type}]`); await extra(pg);
  await Promise.all([pg.waitForNavigation({ waitUntil: "load" }), pg.locator("button[type=submit]", { hasText: "Add field" }).click()]);
  return { at: pg.url().replace(B, ""), said: await said(pg) };
};
const remove = async (pg: any, at: string, tap = false) => {
  await pg.goto(`${B}${at.split("?")[0]}?confirm=delete#delete`); const yes = pg.locator("button", { hasText: "Yes, delete this field" }).first();
  await Promise.all([pg.waitForNavigation({ waitUntil: "load" }), tap ? yes.tap() : yes.click()]); return `${pg.url().replace(B, "")} | ${await said(pg)}`;
};
const made: string[] = [];

await step("P17: New field from the table, and every kind from settings", async () => {
  await page.goto(`${url}/views/1`);
  const link = page.locator("a.pj-fields-new").first(); say("the table's New field links to:", (await link.getAttribute("href").catch(() => null))?.replace(B, "") ?? "(not found)");
  for (const [kind, extra] of [
    ["TEXT", async () => {}], ["NUMBER", async () => {}], ["DATE", async () => {}],
    ["SINGLE_SELECT", async (pg: any) => pg.fill("#pfn-options", "Low\nMedium\nHigh")],
    ["ITERATION", async (pg: any) => { await pg.fill("#pfn-start", "2026-12-21"); await pg.fill("#pfn-days", "7"); }],
  ] as const) {
    const r = await make(`${kind.toLowerCase()} ${tag}`, kind, extra as any); made.push(r.at); say(`${kind}:`, r.at, "|", r.said);
  }
  await frame("fields-made");
  for (const f of (await fields()).filter((f) => f.name?.endsWith(tag))) say("  GraphQL:", f.name, f.dataType, f.options ? JSON.stringify(f.options.map((o: any) => o.name)) : "", f.configuration ? JSON.stringify(f.configuration) : "");
  // From the table's link: it comes back to the view, with the new column shown.
  await page.goto(`${url}/views/1`); await page.locator("a.pj-fields-new").first().evaluate((a: HTMLAnchorElement) => a.click()); await page.waitForLoadState("load");
  await page.fill("#pfn-name", `from table ${tag}`); await page.check("input[name=type][value=TEXT]");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator("button[type=submit]", { hasText: "Add field" }).click()]);
  say("from the table: back at", page.url().replace(B, "").slice(0, 160), "| column shown:", (await page.$$eval("main thead th", (t: Element[]) => t.map((x) => (x as HTMLElement).innerText.trim()))).includes(`from table ${tag}`), "|", await said());
  const ft = (await fields()).find((f) => f.name === `from table ${tag}`); if (ft) made.push(`/orgs/${OWNER}/projects/${it.number}/settings/fields/${ft.databaseId}`);
  say("a name already used:", JSON.stringify(await make("Status", "TEXT")));
});

await step("P17: a field renamed, and an option an old tab still shows", async () => {
  const sel = made.find((m) => m.includes("/settings/fields/") && !m.includes("new")) && (await fields()).find((f) => f.name === `single_select ${tag}`);
  const at = `/orgs/${OWNER}/projects/${it.number}/settings/fields/${sel.databaseId}`;
  await page.goto(B + at); await page.fill("#pfs-name", `renamed ${tag}`);
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator('button[name=op][value=rename]').click()]); say("renamed:", await said(), "| GraphQL:", (await fields()).some((f) => f.name === `renamed ${tag}`));
  const medium = (await fields()).find((f) => f.name === `renamed ${tag}`).options.find((o: any) => o.name === "Medium");
  const old = page; await old.goto(`${B}${at}?edit=${medium.id}#option-${medium.id}`); await old.fill("#pfs-opt-name", "Medium, edited in an old tab");
  const other = await ctx.newPage(); await other.goto(`${B}${at}?confirm=part&id=${medium.id}`);
  const del = other.locator('button[name=op][value=option-delete]').first(); say("the other tab offers:", await other.$$eval("main button", (b: Element[]) => b.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean)).then((x: string[]) => x.slice(0, 12)));
  await Promise.all([other.waitForNavigation({ waitUntil: "load" }), del.click()]); say("the other tab deleted Medium:", await said(other)); await other.close();
  await Promise.all([old.waitForNavigation({ waitUntil: "load" }), old.locator('button[name=op][value=option-save]').click()]);
  say("the old tab saves it:", await said(old), "| options now:", JSON.stringify((await fields()).find((f) => f.name === `renamed ${tag}`)?.options?.map((o: any) => o.name)));
  await frame("fields-old-tab");
});

await step("P17: Status keeps its name; its options rename, and the workflows follow", async () => {
  const st = (await fields()).find((f) => f.name === "Status"); const at = `/orgs/${OWNER}/projects/${it.number}/settings/fields/${st.databaseId}`;
  await page.goto(B + at); say("Status's page offers a name box:", await page.locator("#pfs-name").count(), "| sections:", await page.$$eval("main h2", (h: Element[]) => h.map((x) => (x as HTMLElement).innerText.trim())));
  const done = st.options.find((o: any) => o.name === "Done");
  await page.goto(`${url}/workflows`); const before = (await text("main")).match(/Done/g)?.length ?? 0;
  await page.goto(`${B}${at}?edit=${done.id}#option-${done.id}`); await page.fill("#pfs-opt-name", `Done ${tag}`);
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator('button[name=op][value=option-save]').click()]); say("Done renamed:", await said());
  await page.goto(`${url}/workflows`); const w = await text("main");
  say(`workflows: "Done" before ${before}, "Done ${tag}" now ${w.split(`Done ${tag}`).length - 1}`, "|", w.slice(0, 400));
  await frame("fields-status-workflows");
  await page.goto(`${B}${at}?edit=${done.id}#option-${done.id}`); await page.fill("#pfs-opt-name", "Done");
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.locator('button[name=op][value=option-save]').click()]); say("renamed back:", await said(), "| GraphQL:", JSON.stringify((await fields()).find((f) => f.name === "Status")?.options?.map((o: any) => o.name)));
});

await step("put back: the fields made here deleted", async () => {
  for (const f of (await fields()).filter((f) => f.name?.endsWith(tag))) say(f.name, "→", await remove(page, `/orgs/${OWNER}/projects/${it.number}/settings/fields/${f.databaseId}`));
  say("left:", (await fields()).filter((f) => f.name?.endsWith(tag)).map((f) => f.name));
});
await browser.close();

if (process.env.PROGRAM_WEBKIT) {
  const { webkit } = await import(process.env.WEBKIT_CORE!);
  // Taps, not clicks: headless WebKit on macOS sends a mouse click far from where it's aimed. The endpoint's address
  // holds a credential, so an error from it isn't passed on.
  const wk = await webkit.connect(process.env.PROGRAM_WEBKIT, { timeout: 120_000 }).catch(() => { throw new Error("the WebKit endpoint refused or didn't answer"); });
  const c = await wk.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true }); await c.addCookies([{ name: "githost_session", value: seed.session, url: B }]);
  const pg = await c.newPage(); pg.setDefaultTimeout(60_000);
  say(`\n== P17 in WebKit ${wk.version()}, by taps`);
  try {
    await pg.goto(`${url}/settings/fields/new`); await pg.fill("#pfn-name", `webkit ${tag}`); await pg.locator("input[name=type][value=SINGLE_SELECT]").tap();
    say("options box shown for Single select:", await pg.locator("#pfn-options").isVisible()); await pg.fill("#pfn-options", "One\nTwo");
    await Promise.all([pg.waitForNavigation({ waitUntil: "load" }), pg.locator("button[type=submit]", { hasText: "Add field" }).tap()]);
    const at = pg.url().replace(B, ""); say("made:", at, "|", await said(pg), "| GraphQL:", JSON.stringify((await fields()).find((f) => f.name === `webkit ${tag}`)?.options?.map((o: any) => o.name)));
    await pg.screenshot({ path: `${process.env.TMPDIR}/frames/fields-webkit.png` });
    say("deleted:", await remove(pg, at, true), "| left:", (await fields()).some((f) => f.name === `webkit ${tag}`));
  } catch (e) { say("FAILED:", String(e).split("\n").slice(0, 3).join(" ").slice(0, 300)); }
  await wk.close();
}
