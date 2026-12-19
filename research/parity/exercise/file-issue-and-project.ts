import { open, say, api, gql, B } from "./lib.ts";
const { browser, page, frame } = await open();
const R = B + "/geo/orbit";
const flash = async () => (await page.$$eval(".flash", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 250);
const step = async (n: string, f: () => Promise<void>) => { say(`\n== ${n}`); try { await f(); } catch (e) { say("FAILED:", String(e).slice(0, 300)); } };
await step("new issue as a file", async () => {
  await page.goto(R + "/issues/new");
  await page.fill("input[name=title]", "Parity probe issue");
  await page.selectOption("select[name=project]", { label: "projects/billing" }).catch(async () => say("options:", await page.$$eval("select[name=project] option", (o) => o.map((x) => x.textContent))));
  await page.fill("textarea[name=body]", "Filed from the page, without a checkout.");
  await Promise.all([page.waitForLoadState("load"), page.locator('main form button[type=submit]').last().click()]);
  await page.waitForTimeout(1500);
  say("landed:", page.url(), "| flash:", await flash());
  const r = await api("GET", "/api/v3/repos/geo/orbit/contents/projects/billing/issues");
  say("billing issues folder:", Array.isArray(r.json) ? (r.json as any[]).map((f) => f.name) : r.status);
});
await step("file board sums", async () => {
  await page.goto(R + "/projects/projects/geocoding?group=none");
  const t = (await page.innerText("main")).replace(/\s+/g, " ");
  say("estimate/sum mentions:", (t.match(/.{0,40}(estimate|Estimate|Σ|sum).{0,40}/g) ?? []).slice(0, 4));
});
await step("start a project", async () => {
  await page.goto(R + "/projects/board");
  await page.click('button:has-text("Project:")');
  await page.locator('button:has-text("Start a project")').click();
  const form = page.locator('form:has(input[name=op][value=start])');
  say("form fields:", await form.locator("input,textarea,select").evaluateAll((i) => i.map((x) => `${(x as HTMLInputElement).name}:${(x as HTMLInputElement).type}`)));
  await form.locator("input[name=name]").fill("Parity probe project");
  await Promise.all([page.waitForLoadState("load"), form.locator("button[type=submit]").last().click()]);
  await page.waitForTimeout(1500);
  say("landed:", page.url(), "| flash:", await flash());
  const r = await api("GET", "/api/repos/geo/orbit/projects");
  say("projects:", ((r.json as any).projects ?? []).map((p: any) => p.path));
});
await step("DB roadmap: drag #8's bar a week later", async () => {
  await page.goto(B + "/orgs/geo/projects/1/views/3?start=14&target=15");
  const bar = page.locator("text=Document the reverse endpoint").nth(1);
  const bb = await bar.boundingBox();
  say("bar:", bb);
  const before = await gql(`{organization(login:"geo"){projectV2(number:1){items(first:20){nodes{content{... on Issue{number}} fieldValues(first:20){nodes{... on ProjectV2ItemFieldDateValue{date field{... on ProjectV2FieldCommon{name}}}}}}}}}}`);
  const dates = (d: any) => d.data.organization.projectV2.items.nodes.filter((n: any) => n.content?.number === 8).map((n: any) => n.fieldValues.nodes.filter((v: any) => v.date).map((v: any) => `${v.field.name}=${v.date}`).join(","));
  say("before:", dates(before));
  if (bb) {
    await page.mouse.move(bb.x + 20, bb.y + bb.height / 2); await page.mouse.down();
    await page.mouse.move(bb.x + 40, bb.y + bb.height / 2, { steps: 4 });
    await page.mouse.move(bb.x + 220, bb.y + bb.height / 2, { steps: 12 }); await page.mouse.up();
    await page.waitForTimeout(2500);
    say("flash:", await flash());
  }
  const after = await gql(`{organization(login:"geo"){projectV2(number:1){items(first:20){nodes{content{... on Issue{number}} fieldValues(first:20){nodes{... on ProjectV2ItemFieldDateValue{date field{... on ProjectV2FieldCommon{name}}}}}}}}}}`);
  say("after:", dates(after));
  await page.reload();
  say("no-dates items' controls:", await page.$$eval('button[aria-label*="dates" i]', (b) => b.map((x) => x.getAttribute("aria-label")).slice(0, 6)));
  await frame("db-roadmap-after-drag");
});
await step("DB: Move to top", async () => {
  await page.goto(B + "/orgs/geo/projects/1/views/1");
  const order = async () => (await page.$$eval("main tbody tr", (r) => r.map((x) => (x as HTMLElement).innerText.split("\n").map((s) => s.trim()).filter(Boolean)[0]))).join(" / ");
  say("before:", await order());
  const m = page.locator('button[aria-label^="Move “Radius search"]').first();
  await m.click();
  await Promise.all([page.waitForLoadState("load"), page.locator(`#${await m.getAttribute("popovertarget")} button:has-text("Move to top")`).click()]);
  await page.waitForTimeout(1000); await page.reload();
  say("after:", await order());
});
await browser.close();
