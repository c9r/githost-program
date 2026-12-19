import { open, say, api, B } from "./lib.ts";
const { browser, page } = await open();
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
await browser.close();
