// A budgeted session's life on the seeded studio runner: goal (MCP and page), renew (page and MCP),
// sleep and wake (page), end session (page) and cancel_session (MCP). The runner side is played as the
// seed plays it; each step says what githost answered and what the agent's record says after.
import { open, say, B, seed } from "./lib.ts";
import { take, ack, report, R } from "./runner.ts";
import { call } from "./mcp.ts";

const A = "ines/pr-budget";
const { browser, page } = await open();
const P = B + "/agents/" + A;
const flash = async () => (await page.$$eval(".flash, [role=status], [role=alert]", (e) => e.map((x) => (x as HTMLElement).innerText.trim()).filter(Boolean))).join(" | ").slice(0, 300);
const rec = async () => {
  const r = await call("agent", { agent: A });
  const j = JSON.parse(r.result.content[0].text);
  return { state: j.state, session: j.session, goal: j.sessions?.[0]?.goal, sessions: j.sessions?.map((s: any) => `${s.id.slice(0, 6)}:${s.state}${s.why ? "(" + s.why + ")" : ""}`) };
};
const step = async (n: string, f: () => Promise<void>) => { say(`\n== ${n}`); try { await f(); } catch (e) { say("FAILED:", String(e).slice(0, 300)); } };
let live = (await rec()).session as string;
let native = "pr-budget-native-1";

await step("set_goal over MCP", async () => {
  await call("set_goal", { agent: A, goal: { repo: "geo/atlas", number: 7, text: "Parity probe: goal set over MCP" }, message: "New goal from MCP." });
  say("record:", await rec());
  const job = await take(); if (job) say("(a job came with it:", job.kind, ")");
});

await step("Change goal on the page", async () => {
  await page.goto(P + "?tab=sessions&goal=1");
  await page.fill("input[name=goal]", "geo/atlas#8: Parity probe: goal set on the page");
  await Promise.all([page.waitForLoadState("load"), page.click('button:has-text("Set goal")')]);
  say("page said:", await flash());
  say("record:", await rec());
  const job = await take(); if (job) say("(a job came with it:", job.kind, ")");
});

await step("Renew on the page", async () => {
  await page.goto(P + "?tab=sessions&confirm=renew");
  await Promise.all([page.waitForLoadState("load"), page.click('button:has-text("Renew")')]);
  say("page said:", await flash());
  say("record:", await rec());
  const job = await take();
  if (job?.kind === "fresh") {
    native = "pr-budget-native-2";
    await ack(job.id, { ok: true, native_id: native });
    live = job.session;
    await report([{ session: live, agent: A, state: "running", native_id: native }]);
  }
  say("record after the runner answered:", await rec());
});

await step("renew_agent over MCP", async () => {
  await call("renew_agent", { agent: A, message: "Renewed over MCP." });
  const job = await take();
  if (job?.kind === "fresh") {
    native = "pr-budget-native-3";
    await ack(job.id, { ok: true, native_id: native });
    live = job.session;
    await report([{ session: live, agent: A, state: "running", native_id: native }]);
  }
  say("record:", await rec());
});

await step("asleep, then Wake on the page", async () => {
  const st = await R("POST", `/sessions/${live}/state`, { state: "asleep" });
  say("runner says asleep ->", st.status, JSON.stringify(st.j));
  await report([{ session: live, agent: A, state: "asleep", native_id: native }]);
  say("record:", await rec());
  await page.goto(P);
  const wake = page.locator('button:has-text("Wake"), a:has-text("Wake")').first();
  say("wake control:", await wake.count(), await page.$$eval("main button, main a", (b) => b.map((x) => (x as HTMLElement).innerText.trim()).filter((t) => /wake|asleep|keep going/i.test(t))));
  if (await wake.count()) {
    await Promise.all([page.waitForLoadState("load"), wake.click()]);
    say("page said:", await flash());
    const job = await take();
    if (job?.kind === "wake") { await ack(job.id, { ok: true, native_id: native }); await report([{ session: live, agent: A, state: "running", native_id: native }]); }
    say("record:", await rec());
  }
});

await step("End session on the page", async () => {
  await page.goto(P + "?tab=sessions");
  await page.click('button:has-text("End session")');
  const confirm = page.locator('dialog[open] button[type=submit], [popover]:popover-open button[type=submit], form button:has-text("End")').last();
  say("confirm:", await confirm.count(), await confirm.innerText().catch(() => ""));
  await Promise.all([page.waitForLoadState("load"), confirm.click()]);
  say("page said:", await flash());
  say("record:", await rec());
  const job = await take();
  if (job?.kind === "stop") {
    await ack(job.id, { ok: true, kept: [{ repo: "geo/atlas", result: "nothing" }] });
    await report([{ session: live, agent: A, state: "ended", native_id: native, why: "stopped by ines" }]);
  }
  say("record after the runner answered:", await rec());
});

await step("start again over MCP, then cancel_session over MCP", async () => {
  await call("start_agent", { agent: A, goal: { repo: "geo/atlas", number: 6 }, runner: seed.runners.runner });
  let job = await take();
  if (job?.kind === "start" || job?.kind === "resume") {
    native = "pr-budget-native-4"; live = job.session;
    await ack(job.id, { ok: true, native_id: native, ...(job.kind === "resume" ? { resumed: true } : {}) });
    await report([{ session: live, agent: A, state: "running", native_id: native }]);
  }
  say("record:", await rec());
  await call("cancel_session", { agent: A });
  job = await take();
  if (job?.kind === "stop") {
    await ack(job.id, { ok: true, kept: [{ repo: "geo/atlas", result: "nothing" }] });
    await report([{ session: live, agent: A, state: "ended", native_id: native, why: "stopped" }]);
  }
  say("record:", await rec());
});

await browser.close();
