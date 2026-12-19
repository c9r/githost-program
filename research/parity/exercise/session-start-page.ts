import { open, say, B, seed } from "./lib.ts";
import { take, ack, report } from "./runner.ts";
import { call } from "./mcp.ts";
const A = "ines/pr-budget";
const { browser, page } = await open();
const P = B + "/agents/" + A;
const flash = async () => (await page.$$eval(".flash", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 300);
const rec = async () => { const r = await call("agent", { agent: A }); const j = JSON.parse(r.result.content[0].text); return `${j.state} ${(j.sessions ?? []).slice(0, 2).map((s: any) => s.id.slice(0, 6) + ":" + s.state + (s.why ? "(" + s.why + ")" : "")).join(",")}`; };
await page.goto(P + "?tab=sessions&start=1");
const wheres = await page.$$eval("input[name=where]", (i) => i.map((x) => `${(x as HTMLInputElement).value}${(x as HTMLInputElement).checked ? "*" : ""}`));
say("where options:", wheres, "| page:", (await page.innerText("main")).replace(/\s+/g, " ").match(/Start.{0,300}/)?.[0]);
if (await page.locator("#start-goal").isVisible()) await page.fill("#start-goal", "geo/atlas#6");
await page.fill("#start-message", "Parity probe: a budgeted start from the page.");
const studio = page.locator(`input[name=where][value="${seed.runners.runner}"]`);
if (await studio.count()) await studio.check();
const amt = page.locator("#start-amount");
if (await amt.count()) say("amount shown:", await amt.inputValue());
await Promise.all([page.waitForLoadState("load"), page.click('button[name=action][value=start]')]);
say("page said:", await flash());
say("record:", await rec());
const job = await take();
if (job?.agent?.login === A) { await ack(job.id, { ok: true, native_id: "n6", ...(job.kind === "resume" ? { resumed: true } : {}) }); await report([{ session: job.session, agent: A, state: "running", native_id: "n6" }]); say("record after runner:", await rec()); }
// leave it ended, so the story stays as it was
await call("cancel_session", { agent: A });
const j2 = await take(); if (j2?.kind === "stop") { await ack(j2.id, { ok: true, kept: [{ repo: "geo/atlas", result: "nothing" }] }); await report([{ session: j2.session, agent: A, state: "ended", native_id: "n6", why: "stopped" }]); }
say("final:", await rec());
await browser.close();
