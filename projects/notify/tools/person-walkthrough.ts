// A person's side of notifications, walked on a local githost, for lead to see and to rerun
// (projects/notify/issues/lead-sees-it-work.md). notify-push, 2026-12-13.
//
//   node projects/notify/tools/person-walkthrough.ts --githost <githost checkout> [--out <dir>]
//
// Needs $PROGRAM_BROWSER (a DevTools endpoint) and a githost checkout with `pnpm install` done.
// It starts the push stand-in (tests/push/service.ts) and `scripts/serve.ts` from that checkout,
// with a fresh state directory and the real settle values, walks the flow below, writes frames
// (Page.startScreencast, at 390 × 760 CSS px, scale 1) and walk.md to --out, and stops what it
// started. Each step prints what it saw; a step that doesn't see what it should fails the run.
//
//  1. The app: the manifest says standalone; /sw.js is served; Settings › Notifications.
//  2. A device: Mia's phone, subscribed at the push stand-in (headless Chrome's own push
//     service is Google's, which a local run can't reach), shown on the settings page.
//  3. An agent assigns Mia an issue and comments three times, in a few seconds.
//  4. After it settles: one push reaches the phone, decrypted by the stand-in, and the
//     service worker shows it as a notification.
//  5. The Inbox: one thread, unread.
//  6. Mia opens it; back in the Inbox, nothing is unread.
//  7. A board card (an issue file) dragged to the top of its column and back by real pushes:
//     nothing arrives. Left at the top: one push, "you're next".

import { spawn, spawnSync, type ChildProcess } from "node:child_process";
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
}
interface Page {
  goto(url: string): Promise<unknown>;
  reload(): Promise<unknown>;
  waitForTimeout(ms: number): Promise<void>;
  waitForLoadState(): Promise<void>;
  evaluate<T, A>(f: (a: A) => T | Promise<T>, a: A): Promise<T>;
  getByRole(role: string, o: { name: string | RegExp }): Locator;
  locator(sel: string): Locator;
}
interface Context {
  newPage(): Promise<Page>;
  newCDPSession(p: Page): Promise<CDPSession>;
  grantPermissions(p: string[], o: { origin: string }): Promise<void>;
  request: {
    post(
      url: string,
      o: { form: Record<string, string>; maxRedirects: number },
    ): Promise<unknown>;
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
    port: { type: "string", default: "18930" },
    // Walk and check everything, widths included, without capturing frames (when the browser
    // endpoint delivers no screencast frames).
    "no-frames": { type: "boolean", default: false },
  },
});
if (values.githost === undefined || process.env.PROGRAM_BROWSER === undefined) {
  process.stderr.write(
    "usage: PROGRAM_BROWSER=… node person-walkthrough.ts --githost <checkout> [--out <dir>] [--port 18930]\n",
  );
  process.exit(2);
}
const gh = resolve(values.githost);
const out = resolve(values.out ?? mkdtempSync(join(tmpdir(), "walk-")));
mkdirSync(out, { recursive: true });
const PORT = Number(values.port);
const BASE = `http://127.0.0.1:${String(PORT)}`;
const PUSH = `http://127.0.0.1:${String(PORT + 1)}`;
const TOKEN = `walk-${String(Date.now())}`;
const ADMIN = { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" };

/** Safari on iOS 18's user agent. */
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

const lines: string[] = [];
const say = (s: string) => {
  console.log(s);
  lines.push(s);
};
const fail = (s: string): never => {
  throw new Error(s);
};

async function call<T>(
  method: string,
  url: string,
  headers: Record<string, string>,
  body?: unknown,
): Promise<T> {
  const r = await fetch(url, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const t = await r.text();
  if (!r.ok) fail(`${method} ${url}: ${String(r.status)} ${t.slice(0, 300)}`);
  return (t === "" ? undefined : JSON.parse(t)) as T;
}

const children: ChildProcess[] = [];
function start(cmd: string[], env: Record<string, string>, log: string): ChildProcess {
  const c = spawn(process.execPath, cmd, {
    cwd: gh,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    // Its own process group, so stopAll stops everything it starts.
    detached: true,
  });
  const chunks: string[] = [];
  c.stdout?.on("data", (d: Buffer) => chunks.push(d.toString()));
  c.stderr?.on("data", (d: Buffer) => chunks.push(d.toString()));
  c.on("exit", () => writeFileSync(join(out, log), chunks.join("")));
  children.push(c);
  return c;
}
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
for (const s of ["SIGINT", "SIGTERM"] as const)
  process.on(s, () => void stopAll().then(() => process.exit(1)));

async function frame(ctx: Context, page: Page, name: string, label: string) {
  await page.evaluate((l) => {
    document.getElementById("walk-label")?.remove();
    const d = document.createElement("div");
    d.id = "walk-label";
    d.textContent = l;
    d.setAttribute(
      "style",
      "position:fixed;right:6px;bottom:6px;z-index:99999;font:600 11px system-ui;padding:3px 6px;border-radius:4px;background:#f4f1ea;color:#1a1a1a;opacity:.92",
    );
    document.body.append(d);
  }, label);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 760,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    undefined,
  );
  // The page as laid out at 390: wider content than the screen would show as a sideways scroll.
  const width = await page.evaluate(
    () => [document.documentElement.scrollWidth, window.innerWidth],
    undefined,
  );
  if ((width[0] ?? 0) > (width[1] ?? 0)) fail(`${name}: the page is ${String(width[0])} px wide in a ${String(width[1])} px screen`);
  if (values["no-frames"] === true) {
    await cdp.detach();
    say(`  frame skipped: ${name} (${label}; the page ${String(width[0])} px wide)`);
    return;
  }
  // Only a frame painted at 390 × 760 counts: the first can come at the headless window's own
  // size, scaled down (the page then looks narrower than the picture). Repaint until one does.
  const sizes: string[] = [];
  const got = new Promise<string>((res) =>
    cdp.on("Page.screencastFrame", (f) => {
      const m = f.metadata as { deviceWidth?: number; deviceHeight?: number };
      sizes.push(`${String(m.deviceWidth)}×${String(m.deviceHeight)}`);
      void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
      if (Math.round(m.deviceWidth ?? 0) === 390 && Math.round(m.deviceHeight ?? 0) === 760) res(String(f.data));
    }),
  );
  await cdp.send("Page.startScreencast", { format: "png", maxWidth: 390, maxHeight: 760 });
  let painted: string | undefined;
  for (let i = 0; i < 20 && painted === undefined; i++) {
    painted = await Promise.race([got, new Promise<undefined>((r) => setTimeout(() => r(undefined), 250))]);
    if (painted === undefined)
      await page.evaluate(() => {
        const l = document.getElementById("walk-label");
        if (l !== null) l.style.opacity = l.style.opacity === "0.92" ? "0.93" : "0.92";
      }, undefined);
  }
  if (painted === undefined) fail(`${name}: no frame at 390 × 760 (frames came at ${sizes.join(", ") || "none"})`);
  writeFileSync(join(out, `${name}.png`), Buffer.from(painted ?? "", "base64"));
  await cdp.send("Page.stopScreencast");
  say(`  frame: ${name}.png (${label}; the page ${String(width[0])} px wide)`);
}

try {
  start(["tests/push/service.ts", "--port", String(PORT + 1)], {}, "push-service.log");
  const serve = start(
    ["scripts/serve.ts"],
    {
      PORT: String(PORT),
      ACCEPTANCE_TOKEN: TOKEN,
      GITHOST_PUSH_ORIGINS: PUSH,
      GITHOST_STATE_DIR: mkdtempSync(join(tmpdir(), "walk-state-")),
    },
    "serve.log",
  );
  await new Promise<void>((res, rej) => {
    const t = setTimeout(() => rej(new Error("serve: no ready line in 10 min")), 600_000);
    serve.stdout?.on("data", (d: Buffer) => {
      if (/ready/.test(d.toString())) {
        clearTimeout(t);
        res();
      }
    });
    serve.on("exit", (code) => rej(new Error(`serve exited ${String(code)}`)));
  });
  say(`githost serving at ${BASE}; push stand-in at ${PUSH}`);

  const n = String(Date.now() % 100000);
  const who = `mia${n}`;
  const bot = `scout${n}`;
  const repo = `atlas${n}`;
  const mia = await call<{ token: string }>("POST", `${BASE}/api/principals`, ADMIN, {
    name: who,
    kind: "user",
  });
  const agent = await call<{ token: string }>("POST", `${BASE}/acceptance/agents`, ADMIN, {
    name: bot,
  });
  await call("POST", `${BASE}/acceptance/repos`, ADMIN, {
    name: repo,
    writers: [bot],
    readers: [who],
  });
  const as = { authorization: `Bearer ${mia.token}`, "content-type": "application/json" };
  const asBot = { authorization: `Bearer ${agent.token}`, "content-type": "application/json" };

  // 1. The app.
  say("1. The app");
  const manifest = await call<{ display: string; name: string }>(
    "GET",
    `${BASE}/manifest.webmanifest`,
    {},
  );
  if (manifest.display !== "standalone") fail(`manifest display ${manifest.display}`);
  const sw = await fetch(`${BASE}/sw.js`);
  if (!sw.ok || !(await sw.text()).includes("showNotification")) fail("no service worker");
  say(`  manifest: "${manifest.name}", display standalone; /sw.js served`);
  const { chromium } = (await import(
    join(gh, "node_modules/playwright-core/index.mjs")
  )) as { chromium: Chromium };
  const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
  // Mia's phone: an iPhone's Safari, as the device a person would turn notifications on from.
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 760 },
    userAgent: IPHONE,
    isMobile: true,
    hasTouch: true,
    colorScheme: "light",
  });
  await ctx.grantPermissions(["notifications"], { origin: BASE });
  await ctx.request.post(`${BASE}/signin`, {
    form: { name: who, token: mia.token },
    maxRedirects: 0,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/settings/notifications`);
  await frame(ctx, page, "1-settings", "Settings › Notifications · day · 390 × 760 · scale 1");

  // 2. A device.
  say("2. A device");
  const info = await call<{ application_server_key: string }>(
    "GET",
    `${BASE}/api/v3/user/push`,
    as,
  );
  const sub = await call<{ endpoint: string; keys: { p256dh: string; auth: string } }>(
    "POST",
    `${PUSH}/subscribe`,
    { "content-type": "application/json" },
    { applicationServerKey: info.application_server_key },
  );
  await call("POST", `${BASE}/api/v3/user/push/devices`, as, {
    subscription: sub,
    name: "Mia's phone",
  });
  await page.reload();
  if ((await page.getByRole("button", { name: /Send a test to Mia's phone/ }).count()) === 0)
    fail("the device isn't on the settings page");
  say("  Mia's phone is on the settings page");
  await frame(ctx, page, "2-device", "a device · day · 390 × 760 · scale 1");

  // 3. An agent assigns Mia an issue and comments three times.
  say("3. scout assigns Mia an issue and comments three times");
  const issue = await call<{ number: number }>(
    "POST",
    `${BASE}/api/v3/repos/acceptance/${repo}/issues`,
    asBot,
    { title: "Cache lookups for an hour", body: "The TTL is too short." },
  );
  await call("POST", `${BASE}/api/v3/repos/acceptance/${repo}/issues/${String(issue.number)}/assignees`, asBot, {
    assignees: [who],
  });
  for (const c of ["Trying 3600 s.", "Hit rate is up to 91%.", "Ready for you to look."])
    await call(
      "POST",
      `${BASE}/api/v3/repos/acceptance/${repo}/issues/${String(issue.number)}/comments`,
      asBot,
      { body: c },
    );
  const t0 = Date.now();

  // 4. One push, after it settles.
  say("4. After it settles: one push");
  const id = sub.endpoint.split("/").pop() ?? "";
  type Msg = { payload: { title: string; body: string; url: string; tag: string } };
  let msgs: Msg[] = [];
  while (Date.now() - t0 < 120_000) {
    msgs = await call<Msg[]>("GET", `${PUSH}/messages/${id}`, {});
    if (msgs.length > 0) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  if (msgs.length === 0) fail("no push within 2 min");
  // Anything else meant for that subject would come within the settle window; wait it out.
  await new Promise((r) => setTimeout(r, 10_000));
  msgs = await call<Msg[]>("GET", `${PUSH}/messages/${id}`, {});
  const first = msgs[0] ?? fail("no push");
  say(
    `  ${String(msgs.length)} push in ${String(Math.round((Date.now() - t0) / 1000))} s: "${first.payload.title}" / "${first.payload.body}"`,
  );
  if (msgs.length !== 1) fail(`${String(msgs.length)} pushes, not one`);
  const cdp = await ctx.newCDPSession(page);
  const regs: { registrationId: string; scopeURL: string }[] = [];
  cdp.on("ServiceWorker.workerRegistrationUpdated", (e) => {
    regs.push(...(e.registrations as typeof regs));
  });
  await cdp.send("ServiceWorker.enable");
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
  }, undefined);
  await page.waitForTimeout(500);
  const reg = regs.find((r) => r.scopeURL.startsWith(BASE)) ?? fail("no service worker registration");
  await cdp.send("ServiceWorker.deliverPushMessage", {
    origin: BASE,
    registrationId: reg.registrationId,
    data: JSON.stringify(first.payload),
  });
  await page.waitForTimeout(800);
  const shown = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    return (await r.getNotifications()).map((x) => `${x.title} — ${x.body}`);
  }, undefined);
  if (shown.length !== 1) fail(`the service worker shows ${String(shown.length)} notifications`);
  say(`  the phone shows: ${shown[0] ?? ""}`);

  // 5. The Inbox.
  say("5. The Inbox");
  type Thread = { id: string; unread: boolean; subject: { title: string } };
  const threads = await call<Thread[]>("GET", `${BASE}/api/v3/notifications`, as);
  if (threads.length !== 1) fail(`${String(threads.length)} unread threads, not one`);
  say(`  one unread thread: "${threads[0]?.subject.title ?? ""}"`);
  await page.goto(`${BASE}/notifications`);
  await frame(ctx, page, "5-inbox", "Inbox · day · 390 × 760 · scale 1");

  // 6. Reading it clears it.
  say("6. Mia opens it");
  await page.locator(`a[href*="/issues/${String(issue.number)}"]`).first().click();
  await page.waitForLoadState();
  await frame(ctx, page, "6-issue", "the issue · day · 390 × 760 · scale 1");
  const after = await call<Thread[]>("GET", `${BASE}/api/v3/notifications`, as);
  if (after.length !== 0) fail(`${String(after.length)} unread after reading it`);
  await page.goto(`${BASE}/notifications`);
  say("  nothing unread");
  await frame(ctx, page, "6-inbox-read", "Inbox after reading · day · 390 × 760 · scale 1");

  // 7. A card dragged and dragged back: real pushes to issue files on a board, at real settle times.
  say("7. A board card to the top and back: nothing arrives; left at the top, one push");
  const work = mkdtempSync(join(tmpdir(), "walk-board-"));
  const remote = `http://${bot}:${encodeURIComponent(agent.token)}@127.0.0.1:${String(PORT)}/acceptance/${repo}.git`;
  const git = (...args: string[]) => {
    const r = spawnSync("git", args, { cwd: work, encoding: "utf8", env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
    if (r.status !== 0) fail(`git ${args.join(" ")}: ${r.stderr}`);
  };
  const put = (p: string, s: string) => {
    mkdirSync(join(work, p, ".."), { recursive: true });
    writeFileSync(join(work, p), s);
  };
  const push = (m: string) => {
    git("add", ".");
    git("commit", "-qm", m);
    git("push", "-q", remote, "HEAD:main");
  };
  const card = (title: string, rank: number, who: string) =>
    `---\nstate: todo\nrank: ${String(rank)}\nassignees: [${who}]\n---\n# ${title}\n`;
  // The stand-in keeps one undelivered message per Topic (RFC 8030), as a phone that was off
  // would get only the latest: a later push for the same subject replaces the earlier one. So
  // what the phone holds is compared whole, not counted.
  const held = async () => await call<Msg[]>("GET", `${PUSH}/messages/${id}`, {});
  const pushes = async () => JSON.stringify(await held());
  const unread = async () => (await call<Thread[]>("GET", `${BASE}/api/v3/notifications`, as)).length;
  git("clone", "-q", remote, ".");
  git("config", "user.email", `${bot}@agents.invalid`);
  git("config", "user.name", bot);
  put(".githost/config", "status: STATUS.md\nissues: issues/\nboard:\n  column: state\n  order: rank\n  columns: [todo, doing, done]\n");
  put("STATUS.md", "# Atlas\n");
  push("Board");
  // The record's first build tells no one; the cards come after it.
  const built = Date.now();
  for (;;) {
    const r = await fetch(`${BASE}/api/repos/${encodeURIComponent(`acceptance/${repo}`)}/record`, { headers: ADMIN });
    const j = (await r.json()) as { pending?: boolean; built_from?: string | null };
    if (r.status === 200 && j.pending !== true && j.built_from !== undefined) break;
    if (Date.now() - built > 60_000) fail("the record never built");
    await new Promise((r2) => setTimeout(r2, 500));
  }
  put("issues/cache-flag.md", card("Rename the cache flag", 1, bot));
  put("issues/purge-on-delete.md", card("Purge on delete", 2, who));
  push("Two cards");
  // Mia hears of her card once (assigned, 30 s); she reads it, and starts clean.
  const t1 = Date.now();
  const forCard = async () => (await held()).filter((m) => m.payload.title.includes("Purge on delete"));
  while ((await forCard()).length === 0 && Date.now() - t1 < 120_000) await new Promise((r) => setTimeout(r, 1000));
  if ((await forCard()).length !== 1) fail("no push for Mia's new card");
  await call("PUT", `${BASE}/api/v3/notifications`, as, {});
  say(`  Mia's card is second in todo; she heard of it once and read it`);
  const base = await pushes();
  put("issues/purge-on-delete.md", card("Purge on delete", 0, who));
  push("Purge on delete to the top");
  put("issues/purge-on-delete.md", card("Purge on delete", 2, who));
  push("Purge on delete back");
  say("  scout drags it to the top and, a few seconds later, back");
  // The board's wait is a minute; past it, with room for the record pass.
  await new Promise((r) => setTimeout(r, 75_000));
  if ((await pushes()) !== base) fail(`a push after the drag and back: ${JSON.stringify((await forCard()).map((m) => m.payload.body))}`);
  if ((await unread()) !== 0) fail("an unread thread after the drag and back");
  say("  75 s later: no push, nothing unread");
  await page.goto(`${BASE}/notifications`);
  await frame(ctx, page, "7-inbox-after-drag", "Inbox after a drag and back · day · 390 × 760 · scale 1");
  put("issues/purge-on-delete.md", card("Purge on delete", 0, who));
  push("Purge on delete to the top, to stay");
  const t2 = Date.now();
  while ((await pushes()) === base && Date.now() - t2 < 120_000) await new Promise((r) => setTimeout(r, 1000));
  await new Promise((r) => setTimeout(r, 10_000));
  const next = (await forCard()).filter((m) => m.payload.body.startsWith("You're next"));
  if (next.length !== 1) {
    type All = { reason: string; unread: boolean; updated_at: string; subject: { title: string; type: string }; summary?: string | null };
    const all = await call<All[]>("GET", `${BASE}/api/v3/notifications?all=true`, as);
    say(`  Mia's threads: ${JSON.stringify(all.map((t) => [t.subject.type, t.subject.title, t.reason, t.unread, t.summary, t.updated_at]))}`);
    fail(`${String(next.length)} pushes for the card left at the top, not one`);
  }
  say(`  left at the top: one push in ${String(Math.round((Date.now() - t2) / 1000) - 10)} s: "${next[0]?.payload.title ?? ""}" / "${next[0]?.payload.body ?? ""}"`);
  await page.goto(`${BASE}/notifications`);
  await frame(ctx, page, "7-inbox-next", "Inbox: you're next · day · 390 × 760 · scale 1");

  await browser.close();
  say(`done: frames and walk.md in ${out}`);
} catch (e) {
  say(`FAILED: ${e instanceof Error ? e.message : String(e)}`);
  process.exitCode = 1;
} finally {
  writeFileSync(join(out, "walk.md"), `# Person walkthrough\n\n\`\`\`\n${lines.join("\n")}\n\`\`\`\n`);
  await stopAll();
}
