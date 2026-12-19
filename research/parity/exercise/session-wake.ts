import { open, say, B, seed } from "./lib.ts";
import { take, ack, report, R } from "./runner.ts";
import { call } from "./mcp.ts";
const A = "ines/pr-budget";
const { browser, page } = await open();
const P = B + "/agents/" + A;
const flash = async () => (await page.$$eval(".flash", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 300);
const rec = async () => { const r = await call("agent", { agent: A }); const j = JSON.parse(r.result.content[0].text); return `${j.state} ${(j.sessions ?? []).map((s: any) => s.id.slice(0, 6) + ":" + s.state).join(",")}`; };
await call("start_agent", { agent: A, goal: { repo: "geo/atlas", number: 6 }, runner: seed.runners.runner });
let job = await take(); const live = job.session;
await ack(job.id, { ok: true, native_id: "n5", ...(job.kind === "resume" ? { resumed: true } : {}) });
await report([{ session: live, agent: A, state: "running", native_id: "n5" }]);
await R("POST", `/sessions/${live}/state`, { state: "asleep" });
await report([{ session: live, agent: A, state: "asleep", native_id: "n5" }]);
say("record:", await rec());
for (const u of [P, P + "?tab=sessions", `${P}/sessions/${live}`]) {
  await page.goto(u);
  say(u.replace(P, "~"), "| says:", (await page.innerText("main")).replace(/\s+/g, " ").slice(0, 260));
  say("  controls:", await page.$$eval("main button, main a", (b) => b.map((x) => (x as HTMLElement).innerText.trim()).filter((t) => t && t.length < 30 && !/^(Overview|Repositories|Activity|Sessions)$/.test(t))).then((x) => [...new Set(x)].join(" · ")));
}
// try waking from wherever it is
await page.goto(`${P}/sessions/${live}`);
let wake = page.locator('button:has-text("Wake"), a:has-text("Wake")').first();
if (!(await wake.count())) { await page.goto(P); const more = page.locator('button[popovertarget^="pop"]').first(); await more.click(); wake = page.locator('[popover]:popover-open button:has-text("Wake"), [popover]:popover-open a:has-text("Wake")').first(); say("in More:", await page.locator("[popover]:popover-open").innerText().then((t) => t.replace(/\s+/g, " ")).catch(() => "")); }
if (await wake.count()) {
  await Promise.all([page.waitForLoadState("load"), wake.click()]);
  say("wake said:", await flash());
  job = await take();
  if (job?.kind === "wake") { await ack(job.id, { ok: true, native_id: "n5" }); await report([{ session: live, agent: A, state: "running", native_id: "n5" }]); }
  say("record:", await rec());
} else say("no Wake control anywhere checked");
// End session from the More menu
await page.goto(P);
await page.locator('button[popovertarget^="pop"]').first().click();
const end = page.locator('[popover]:popover-open button:has-text("End session")').first();
say("End session in More:", await end.count());
if (await end.count()) {
  await Promise.all([page.waitForLoadState("load"), end.click()]);
  say("end said:", await flash());
  say("record:", await rec());
  job = await take();
  if (job?.kind === "stop") { await ack(job.id, { ok: true, kept: [{ repo: "geo/atlas", result: "nothing" }] }); await report([{ session: live, agent: A, state: "ended", native_id: "n5", why: "stopped" }]); }
  say("record after runner:", await rec());
}
await browser.close();
