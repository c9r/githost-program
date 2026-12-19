// Who woke a session, and whom a comment wakes, in a browser (branches.md row 36; reach-review's e727c8ac0c, 2333b48f66,
// ff8bacdfbc). The shared server has no runner, so this script is one: ines registers a machine, starts her agent
// (reach-walk.ts made it, with push on ines/reach-check) on it, and the script answers the runner protocol
// (docs/api/runners.md) so the agent runs and goes to sleep. Then, as ines in Chrome:
//   1. the review note's reach line for an asleep agent;
//   2. a comment on the pull request that mentions it wakes it, and says so ("asked … to look now");
//   3. the session page says "Woken by ines …, from a comment on ‹title›";
//   4. asleep again, a reply in a line thread wakes it and says so.
// Then the session is stopped and the machine removed.
//
//   PLAYWRIGHT_CORE=… SEEDS=$TMPDIR BASE=http://127.0.0.1:8811 NAME=reach-check PULL=2 node <this file>
import { readFileSync, writeFileSync } from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core");

const base = process.env.BASE ?? "http://127.0.0.1:8811";
const ines = JSON.parse(readFileSync(`${process.env.SEEDS}/seed-ines.json`, "utf8"));
const name = process.env.NAME ?? "reach-check";
const R = `ines/${name}`;
const BOT = `ines/${name}-bot`;
const PULL = Number(process.env.PULL ?? 2);
const call = async (method: string, path: string, body: unknown, token: string): Promise<any> => {
  const r = await fetch(base + path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 300)}`);
  return t === "" ? null : JSON.parse(t);
};
const rest = (method: string, path: string, body?: unknown) => call(method, path, body, ines.token);

let failed = 0;
const check = (what: string, ok: boolean, saw?: unknown) => {
  if (!ok) failed++;
  console.log(ok ? "ok  " : "FAIL", what, saw === undefined ? "" : JSON.stringify(saw));
};
const words = (t: string) => t.replace(/\s+/g, " ").trim();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// The machine, and the runner's side of the protocol.
const machine = await rest("POST", "/api/v3/user/runners", { name: `${name} walk`, capacity: 2 });
const run = (method: string, path: string, body?: unknown) => call(method, `/api/runner${path}`, body, machine.token);
const native = `walk-${Date.now().toString(36)}`;
let session = "";
const report = (state: string, extra: object = {}) =>
  run("POST", "/report", { sessions: [{ session, agent: BOT, state, native_id: native, ...extra }], folders: [], disk_free: 100_000_000_000 });
/** Takes the next job of a kind, answering any other in its way. */
async function job(kind: string): Promise<any> {
  for (let i = 0; i < Number(process.env.TAKES ?? 6); i++) {
    const j = (await run("POST", "/jobs/take", { wait: 5 }))?.job ?? null;
    if (j === null) continue;
    console.log("job:", j.kind);
    if (j.kind === kind) return j;
    await run("POST", `/jobs/${j.id}/ack`, { ok: true, native_id: native });
  }
  throw new Error(`no ${kind} job came`);
}
async function asleep() {
  await run("POST", `/sessions/${session}/state`, { state: "asleep" });
  await report("asleep");
}
const reachRead = async () =>
  (await fetch(`${base}/-/read/reach?agent=${encodeURIComponent(BOT)}&repo=${encodeURIComponent(R)}`, { headers: { cookie: `githost_session=${ines.session}` } })).json();

const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 120_000 }).catch(() => {
  throw new Error("the browser didn't start");
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addCookies([{ name: "githost_session", value: ines.session, url: base }]);
const page = await context.newPage();
page.setDefaultTimeout(30_000);
page.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
const frame = async (file: string) => {
  const cdp = await context.newCDPSession(page);
  const data = await new Promise<string>((done) => { cdp.once("Page.screencastFrame", (f: { data: string }) => done(f.data)); void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1440, maxHeight: 1000 }); });
  await cdp.detach();
  writeFileSync(`${process.env.TMPDIR}/frames/wake-${file}.png`, Buffer.from(data, "base64"));
};
const part = async (what: string, go: () => Promise<void>) => {
  try { await go(); } catch (e) { check(`${what}: stopped`, false, e instanceof Error ? e.message.slice(0, 300) : "no reason given"); }
};

try {
  // Started on the machine with a goal in the repository, running, then asleep.
  const issue = await rest("POST", `/api/v3/repos/${R}/issues`, { title: "Tidy the notes" });
  const started = await rest("POST", `/api/v3/users/${BOT}/sessions`, { runner: machine.id, goal: { repo: R, number: issue.number } });
  session = started.id;
  const start = await job("start");
  await run("POST", `/jobs/${start.id}/ack`, { ok: true, native_id: native });
  await report("running");
  // The session listens once, as githost's plugin does: only an agent that has listened is woken.
  console.log("start job carries:", Object.keys(start).join(","));
  const token = (await run("POST", `/sessions/${session}/token`))?.token;
  if (typeof token === "string") {
    const heard = await fetch(`${base}/api/v3/notifications?wait=1`, { headers: { authorization: `Bearer ${token}` } });
    const got = await heard.json().catch(() => null);
    console.log("the session listened:", heard.status, "lines:", got?.lines?.length ?? 0);
    // It acknowledges what it was handed, as the plugin does once the session has it: an unacknowledged line
    // would wake it again the moment it sleeps, naming that line (reach-review, on the first run's PR 6).
    if (typeof got?.id === "string") {
      const ack = await fetch(`${base}/api/v3/notifications/deliveries/${got.id}/ack`, { method: "POST", headers: { authorization: `Bearer ${token}` } });
      console.log("acknowledged:", ack.status);
    }
  } else console.log("no session token in the start job");
  await asleep();
  const r0 = await reachRead();
  check("the agent reads as asleep", r0.state === "asleep", r0);

  await part("asleep, in the review note", async () => {
    await page.goto(`${base}/${R}/pull/${PULL}`);
    const box = page.locator(".rf-form textarea[name=body]").first();
    await box.click();
    await page.keyboard.type(`@${BOT} please look`, { delay: 15 });
    await page.keyboard.press("Tab"); // leaving the name finishes it, whichever rule the build has
    const row = page.locator(".rf-form .reach-row").first();
    await row.waitFor({ timeout: 15_000 });
    const said = words(await row.innerText());
    check("asleep: it starts on its runner and reads this first", said === `${BOT} is asleep. It starts on its runner and reads this first.`, said);
    await frame("asleep-note");
  });

  await part("a comment wakes it", async () => {
    await page.goto(`${base}/${R}/pull/${PULL}`);
    await page.locator("#comment-body").fill(`@${BOT} could you tidy the notes here?`);
    await Promise.all([page.waitForLoadState("load"), page.locator(".composer button[type=submit]").filter({ hasText: /^Comment$/ }).first().click()]);
    const said = await rest("GET", `/api/v3/repos/${R}/issues/${PULL}/comments`);
    console.log("the comment, as read:", JSON.stringify(said.at(-1)?.reach ?? null), "| session:", (await rest("GET", `/api/v3/users/${BOT}/sessions/${session}`)).state);
    const wake = await job("wake");
    await run("POST", `/jobs/${wake.id}/ack`, { ok: true, native_id: native });
    await report("running");
    await page.reload();
    const asked = (await page.locator("main").innerText()).split("\n").map(words).filter((l: string) => /to look now/.test(l));
    check("the comment says it asked the agent to look now", asked.some((l: string) => l.includes(`asked ${BOT} to look now`)), asked);
    await frame("comment-woke");
    await page.goto(`${base}/agents/${BOT}/sessions/${session}`);
    const line = words(await page.locator("main").innerText()).match(/Woken by [^·]{0,160}/)?.[0] ?? "";
    check("the session says who woke it, and from which comment", /^Woken by ines .*from a (line )?comment on Add notes/.test(line), line);
    const link = await page.locator("main a", { hasText: "Add notes" }).first().getAttribute("href").catch(() => null);
    check("the comment's link goes to the pull request", (link ?? "").includes(`/${R}/pull/${PULL}`), link);
    await frame("session-woken");
  });

  await part("a reply wakes it", async () => {
    await asleep();
    await page.goto(`${base}/${R}/pull/${PULL}/files`);
    await page.locator("details.thread-reply summary").first().click();
    await page.locator("details.thread-reply textarea").first().fill(`@${BOT} and this line too, please.`);
    await Promise.all([page.waitForLoadState("load"), page.locator("details.thread-reply button[type=submit]").first().click()]);
    const wake = await job("wake");
    await run("POST", `/jobs/${wake.id}/ack`, { ok: true, native_id: native });
    await report("running");
    await page.goto(`${base}/${R}/pull/${PULL}/files`);
    const asked = (await page.locator("main").innerText()).split("\n").map(words).filter((l: string) => /to look now/.test(l));
    check("the reply says ines asked the agent to look now", asked.some((l: string) => l.startsWith(`asked ${BOT} to look now`) && l.includes("just now")) /* the author's name is on the line before */, asked);
    await frame("reply-woke");
  });
} finally {
  // Stop the session and remove the machine, whatever happened.
  if (session !== "") {
    await rest("POST", `/api/v3/users/${BOT}/sessions/${session}/cancel`).catch((e) => console.log("cancel:", String(e).slice(0, 200)));
    const stop = await job("stop").catch(() => null);
    if (stop !== null) await run("POST", `/jobs/${stop.id}/ack`, { ok: true, kept: [] });
    await report("ended", { why: "stopped" }).catch(() => undefined);
    const s = await rest("GET", `/api/v3/users/${BOT}/sessions/${session}`).catch(() => null);
    console.log("session at the end:", s?.state, s?.ended_why ?? "");
  }
  await rest("DELETE", `/api/v3/user/runners/${machine.id}`).catch((e) => console.log("remove machine:", String(e).slice(0, 200)));
  console.log(failed === 0 ? "all passed" : `${failed} failed`);
  await browser.close();
}
