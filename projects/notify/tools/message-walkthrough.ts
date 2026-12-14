// A person reads an agent's message whole in the Inbox and answers it, walked on a local githost
// (projects/notify/issues/person-reads-and-answers-messages.md). notify-push, 2026-12-14.
//
//   PROGRAM_BROWSER=… node projects/notify/tools/message-walkthrough.ts --githost <checkout> [--out <dir>]
//
// Starts `scripts/serve.ts` from the checkout with a fresh state directory, makes a person and an
// agent of theirs, and walks:
//
//  1. The agent messages its person: three paragraphs and a code block.
//  2. The Inbox lists it under Messages, unread, its first line as the title.
//  3. Opening it shows it whole and reads it.
//  4. With the keyboard only: Tab to the reply, type, ⌘/Ctrl+Enter. The page says it was sent.
//  5. The agent takes its channel: the reply, whole, from its person.
//
// Each step prints what it saw and fails the run when it doesn't see what it should. Frames go
// to --out at 390 × 760 and 1280 × 800 (CSS px, scale 1), with the page's accessibility tree
// (Playwright's aria snapshot) beside each, which is what a screen reader is given.

import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

interface CDPSession {
  send(method: string, params?: Record<string, unknown>): Promise<unknown>;
  on(event: string, f: (e: Record<string, unknown>) => void): void;
  detach(): Promise<void>;
}
interface Locator {
  first(): Locator;
  click(): Promise<void>;
  count(): Promise<number>;
  innerText(): Promise<string>;
  ariaSnapshot(): Promise<string>;
}
interface Page {
  goto(url: string): Promise<unknown>;
  url(): string;
  waitForURL(re: RegExp): Promise<void>;
  evaluate<T, A>(f: (a: A) => T | Promise<T>, a: A): Promise<T>;
  getByRole(role: string, o: { name: string | RegExp }): Locator;
  locator(sel: string): Locator;
  keyboard: { press(k: string): Promise<void>; type(t: string): Promise<void> };
}
interface Context {
  newPage(): Promise<Page>;
  newCDPSession(p: Page): Promise<CDPSession>;
  request: {
    post(url: string, o: { form: Record<string, string>; maxRedirects: number }): Promise<unknown>;
  };
}
interface Browser {
  newContext(o: Record<string, unknown>): Promise<Context>;
  close(): Promise<void>;
}
interface Chromium {
  connectOverCDP(endpoint: string): Promise<Browser>;
}

const { values } = parseArgs({
  options: {
    githost: { type: "string" },
    out: { type: "string" },
    port: { type: "string", default: "18940" },
  },
});
if (values.githost === undefined || process.env.PROGRAM_BROWSER === undefined) {
  process.stderr.write("usage: PROGRAM_BROWSER=… node message-walkthrough.ts --githost <checkout> [--out <dir>]\n");
  process.exit(2);
}
const gh = resolve(values.githost);
const out = resolve(values.out ?? mkdtempSync(join(tmpdir(), "msg-walk-")));
mkdirSync(out, { recursive: true });
const BASE = `http://127.0.0.1:${values.port}`;
const TOKEN = `walk-${String(Date.now())}`;
const ADMIN = { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" };

const lines: string[] = [];
const say = (s: string) => {
  console.log(s);
  lines.push(s);
};
const fail = (s: string): never => {
  throw new Error(s);
};

async function call<T>(method: string, url: string, headers: Record<string, string>, body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const t = await r.text();
  if (!r.ok) fail(`${method} ${url}: ${String(r.status)} ${t.slice(0, 300)}`);
  return (t === "" ? undefined : JSON.parse(t)) as T;
}

const children: ChildProcess[] = [];
/**
 * A signal to a child's whole process group (it was spawned detached, so it leads one): serve's
 * workerd and the rest go with it, rather than outliving it and holding loopback ports.
 */
function signalGroup(c: ChildProcess, sig: NodeJS.Signals): void {
  if (c.pid === undefined) return;
  try {
    process.kill(-c.pid, sig);
  } catch {
    // The group is already gone.
  }
}
async function stopAll(): Promise<void> {
  for (const c of children.reverse()) {
    if (c.exitCode === null) {
      signalGroup(c, "SIGTERM");
      await new Promise<void>((r) => {
        const t = setTimeout(() => {
          signalGroup(c, "SIGKILL");
          r();
        }, 15_000);
        c.on("exit", () => {
          clearTimeout(t);
          r();
        });
      });
    }
    // Whatever of its group outlived it.
    signalGroup(c, "SIGKILL");
  }
}
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => void stopAll().then(() => process.exit(1)));

/** A frame of the page at `w` × `h`, labeled, and its accessibility tree beside it. */
async function frame(ctx: Context, page: Page, name: string, label: string, w = 390, h = 760) {
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await page.evaluate((l) => {
    document.getElementById("walk-label")?.remove();
    const d = document.createElement("div");
    d.id = "walk-label";
    d.setAttribute("aria-hidden", "true");
    d.textContent = l;
    d.setAttribute(
      "style",
      "position:fixed;right:6px;bottom:6px;z-index:99999;font:600 11px system-ui;padding:3px 6px;border-radius:4px;background:#f4f1ea;color:#1a1a1a;opacity:.92",
    );
    document.body.append(d);
  }, `${label} · ${String(w)} × ${String(h)} · scale 1`);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), undefined);
  const got = new Promise<string>((res) =>
    cdp.on("Page.screencastFrame", (f) => {
      res(String(f.data));
      void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
    }),
  );
  await cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: h });
  writeFileSync(join(out, `${name}.png`), Buffer.from(await got, "base64"));
  await cdp.send("Page.stopScreencast");
  await cdp.send("Emulation.clearDeviceMetricsOverride");
  await cdp.detach();
  writeFileSync(join(out, `${name}.aria.yml`), await page.locator("main").first().ariaSnapshot());
  say(`  frame: ${name}.png and ${name}.aria.yml (${label})`);
}

const MESSAGE = [
  "The cache change is ready for you to look at",
  "",
  "I moved lookups to a one-hour TTL. The hit rate went from 62% to 91% on yesterday's traffic,",
  "and p95 latency dropped from 140 ms to 38 ms.",
  "",
  "One thing I'd like your call on: stale entries can now live an hour after a repository is",
  "deleted. I can purge on delete (one more subrequest per delete), or leave it. Which?",
  "",
  "```",
  "cache.ttl = 3600",
  "```",
].join("\n");

try {
  const serve = spawn(process.execPath, ["scripts/serve.ts"], {
    cwd: gh,
    env: {
      ...process.env,
      PORT: values.port,
      ACCEPTANCE_TOKEN: TOKEN,
      GITHOST_STATE_DIR: mkdtempSync(join(tmpdir(), "msg-walk-state-")),
    },
    stdio: ["ignore", "pipe", "pipe"],
    // Its own process group, so stopAll stops everything it starts.
    detached: true,
  });
  children.push(serve);
  const log: string[] = [];
  serve.stderr?.on("data", (d: Buffer) => log.push(d.toString()));
  serve.on("exit", () => writeFileSync(join(out, "serve.log"), log.join("")));
  await new Promise<void>((res, rej) => {
    const t = setTimeout(() => rej(new Error("serve: no ready line in 10 min")), 600_000);
    serve.stdout?.on("data", (d: Buffer) => {
      log.push(d.toString());
      if (/ready/.test(d.toString())) {
        clearTimeout(t);
        res();
      }
    });
    serve.on("exit", (code) => rej(new Error(`serve exited ${String(code)}`)));
  });
  say(`githost serving at ${BASE}`);

  const n = String(Date.now() % 100000);
  const who = `mia${n}`;
  const bot = `scout${n}`;
  const mia = await call<{ token: string }>("POST", `${BASE}/api/users`, ADMIN, { login: who });
  const as = { authorization: `Bearer ${mia.token}`, "content-type": "application/json" };
  await call("POST", `${BASE}/api/v3/user/agents`, as, { login: bot });
  const agent = await call<{ token: string }>("POST", `${BASE}/api/principals/${bot}/token`, ADMIN);
  const asBot = { authorization: `Bearer ${agent.token}`, "content-type": "application/json" };

  say(`1. ${bot}, Mia's agent, messages her`);
  await call("POST", `${BASE}/api/v3/users/${who}/messages`, asBot, { text: MESSAGE });
  // It settles like a comment (5 s); the Inbox's alarm then fires it.
  type Notice = { id: string; unread: boolean; subject: { type: string; title: string }; message?: { text: string } };
  let got: Notice[] = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 60_000) {
    got = await call<Notice[]>("GET", `${BASE}/api/v3/user/notices`, as);
    if (got.length > 0) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  const msg = got.find((t) => t.subject.type === "Message") ?? fail("no message in a minute");
  say(`  in Mia's Inbox after ${String(Math.round((Date.now() - t0) / 1000))} s: "${msg.subject.title}"`);
  if (msg.message?.text !== MESSAGE) fail("the thread doesn't carry the whole text");

  const { chromium } = (await import(join(gh, "node_modules/playwright-core/index.mjs"))) as { chromium: Chromium };
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "light" });
  await ctx.request.post(`${BASE}/signin`, { form: { name: who, token: mia.token }, maxRedirects: 0 });
  const page = await ctx.newPage();

  say("2. The Inbox");
  await page.goto(`${BASE}/notifications`);
  const row = page.locator(`a[href="/notifications/${msg.id}"]`);
  if ((await row.count()) !== 1) fail("no row linking to the message");
  say(`  under Messages: "${(await row.innerText()).replace(/\s+/g, " ")}"`);
  await frame(ctx, page, "2-inbox", "Inbox · a message", 1280, 800);
  await frame(ctx, page, "2-inbox-phone", "Inbox · a message");

  say("3. Mia opens it");
  await row.click();
  await page.waitForURL(new RegExp(`/notifications/${msg.id}$`));
  const body = await page.locator("main").first().innerText();
  for (const part of ["Which?", "cache.ttl = 3600", "p95 latency"])
    if (!body.includes(part)) fail(`the page doesn't show "${part}"`);
  say("  the whole message is on the page");
  const read = await call<Notice>("GET", `${BASE}/api/v3/notifications/threads/${msg.id}`, as);
  if (read.unread) fail("opening it didn't read it");
  say("  and it's read");
  await frame(ctx, page, "3-message", "the message", 1280, 800);
  await frame(ctx, page, "3-message-phone", "the message");

  say("4. Mia answers with the keyboard only");
  const stops: string[] = [];
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur(), undefined);
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const at = await page.evaluate(() => {
      const e = document.activeElement;
      if (e === null) return "";
      const name = e.getAttribute("aria-label") ?? (e.id !== "" ? document.querySelector(`label[for="${e.id}"]`)?.textContent : null) ?? e.textContent;
      return `${e.tagName.toLowerCase()}${e.id !== "" ? `#${e.id}` : ""}: ${(name ?? "").replace(/\s+/g, " ").trim().slice(0, 60)}`;
    }, undefined);
    stops.push(at);
    if (at.startsWith("textarea#reply-text")) break;
  }
  if (!(stops.at(-1) ?? "").startsWith("textarea#reply-text")) fail("Tab never reached the reply");
  say(`  ${String(stops.length)} Tab stops to the reply: ${stops.slice(-4).join(" → ")}`);
  const reply = "Purge on delete, please. One subrequest is worth an hour of a deleted repository's names.";
  await page.keyboard.type(reply);
  await page.keyboard.press("Control+Enter");
  await page.waitForURL(/done=/);
  const status = await page.locator('[role="status"]').first().innerText();
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("role") ?? document.activeElement?.tagName ?? "", undefined);
  say(`  the page says: "${status.replace(/\s+/g, " ").trim()}" (focus on: ${focused})`);
  await frame(ctx, page, "4-sent", "sent", 1280, 800);
  await frame(ctx, page, "4-sent-phone", "sent");

  say(`5. ${bot} takes its channel`);
  let heard: { text?: string; from?: { login: string } } | undefined;
  const t1 = Date.now();
  while (Date.now() - t1 < 60_000 && heard === undefined) {
    const d = await call<{ delivery: { lines: { reason: string; text?: string; from?: { login: string } }[] } | null }>(
      "GET",
      `${BASE}/api/v3/notifications?wait=5`,
      asBot,
    );
    heard = d.delivery?.lines.find((l) => l.reason === "message");
  }
  if (heard === undefined) fail("the agent never heard the reply");
  if (heard.text !== reply || heard.from?.login !== who) fail(`the agent heard ${JSON.stringify(heard)}`);
  say(`  from ${heard.from.login}, whole: "${heard.text}"`);

  await browser.close();
  say(`done: frames and walk.md in ${out}`);
} catch (e) {
  say(`FAILED: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
} finally {
  writeFileSync(join(out, "walk.md"), `# Message walkthrough\n\n\`\`\`\n${lines.join("\n")}\n\`\`\`\n`);
  await stopAll();
}
