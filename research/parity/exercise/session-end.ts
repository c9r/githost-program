import { open, say, B } from "./lib.ts";
import { take, ack, report } from "./runner.ts";
import { call } from "./mcp.ts";
const A = "ines/pr-budget";
const { browser, page } = await open();
const P = B + "/agents/" + A;
const flash = async () => (await page.$$eval(".flash", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 300);
const rec = async () => { const r = await call("agent", { agent: A }); const j = JSON.parse(r.result.content[0].text); return `${j.state} ${(j.sessions ?? []).slice(0, 2).map((s: any) => s.id.slice(0, 6) + ":" + s.state).join(",")}`; };
const r0 = JSON.parse((await call("agent", { agent: A })).result.content[0].text); const live = r0.session;
await page.goto(P);
const end = page.locator('button[name=action][value=stop]').first();
const pop = await end.evaluate((e) => e.closest("[popover]")?.id ?? null);
say("End session lives in popover:", pop);
if (pop) await page.locator(`button[popovertarget="${pop}"]`).first().click();
await Promise.all([page.waitForLoadState("load"), end.click()]);
say("end said:", await flash(), "| url:", page.url());
let confirm = page.locator('main form button[type=submit]:has-text("End")');
if (await confirm.count()) { say("confirm asked:", await confirm.first().innerText()); await Promise.all([page.waitForLoadState("load"), confirm.first().click()]); say("then said:", await flash()); }
say("record:", await rec());
const job = await take();
if (job?.kind === "stop") { await ack(job.id, { ok: true, kept: [{ repo: "geo/atlas", result: "nothing" }] }); await report([{ session: live, agent: A, state: "ended", native_id: "n5", why: "stopped" }]); }
say("record after runner:", await rec());
await page.goto(P);
say("page after:", (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 160));
await browser.close();
