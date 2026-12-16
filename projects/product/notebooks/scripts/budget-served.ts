#!/usr/bin/env node
// A budget stopping a runner's session on a served githost, then raised: githost, githostd, its plugin
// and Claude Code are all real, and only the model is a stand-in (back-budget, 2026-12-15).
//   GITHOST=<githost checkout> node budget-served.ts
// It serves the system that's deployed (`serve:system`), not the old gateway (`acceptance:serve`), which
// the first two runs tested by mistake.
// Claude Code runs in `-p` behind claude-bg-adapter.ts, since an agent's sandbox can't reach the
// daemon `--bg` uses. Prints what happened, with times; exits 1 if a check fails.
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  createWriteStream,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import { createServer as createHttp } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = process.env.GITHOST ?? "";
const claude = process.env.CLAUDE_CODE_EXECPATH ?? "";
if (root === "" || claude === "") throw new Error("GITHOST and CLAUDE_CODE_EXECPATH");
const ADMIN = randomBytes(16).toString("hex");
const CLAIM = randomBytes(16).toString("hex");
const tag = Date.now().toString(36);
const tmp = mkdtempSync(join(tmpdir(), "served-"));
const home = join(tmp, "h");
const t0 = Date.now();
const say = (text: string): void =>
  console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(7)} s  ${text}`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (ok: boolean, what: string): void => {
  if (!ok) failed++;
  say(`${ok ? "ok  " : "FAIL"} ${what}`);
};

const freePort = (): Promise<number> =>
  new Promise((resolve) => {
    const s = createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address() as AddressInfo;
      s.close(() => resolve(port));
    });
  });
const PORT = await freePort();
const BASE = `http://127.0.0.1:${PORT}`;

// ---- the stand-in model: every answer costs 20 cents; one agent works alone, one has 40 helpers

/** Output tokens an answer reports: 20 cents at the $20 a million githost has for Opus 5.5. */
const ANSWER_TOKENS = 10_000;
const WORD = "PELICAN";
const seen = { alone: 0, crowd: 0, helpers: 0, warned: 0, remembered: 0 };
let last = Date.now();

type Message = { content: unknown };
const model = createHttp((req, res) => {
  let raw = "";
  req.on("data", (c: Buffer) => (raw += c.toString()));
  req.on("end", () => {
    if (!(req.url ?? "").startsWith("/v1/messages") || (req.url ?? "").includes("count_tokens")) {
      res.writeHead(404).end("{}");
      return;
    }
    const body = JSON.parse(raw) as {
      model: string;
      stream?: boolean;
      messages: Message[];
      tools?: { name: string }[];
    };
    const all = JSON.stringify(body.messages);
    const helper = /HELPER-(\d+)/.exec(JSON.stringify(body.messages[0]))?.[1];
    const real = (body.tools ?? []).length > 0;
    const crowd = all.includes(`crowd-${tag}`) || helper !== undefined;
    const calls = (all.match(/"type":"tool_use"/g) ?? []).length;
    let blocks: object[] = [{ type: "text", text: "ok" }];
    if (real) {
      last = Date.now();
      if (helper !== undefined) seen.helpers++;
      else if (crowd) seen.crowd++;
      else {
        seen.alone++;
        seen.remembered = all.includes(WORD) ? seen.remembered + 1 : 0;
        seen.warned += all.includes("githost budget: about") && seen.warned === 0 ? seen.alone : 0;
      }
      const login = `${crowd ? "crowd" : "alone"}-${tag}`;
      if (crowd && helper === undefined)
        blocks =
          calls === 0
            ? Array.from({ length: 40 }, (_, i) => ({
                type: "tool_use",
                id: `toolu_${tag}_${i}`,
                name: "Agent",
                input: { description: "h", prompt: `HELPER-${i + 1}`, subagent_type: "general-purpose", run_in_background: false },
              }))
            : [{ type: "text", text: "All helpers are done." }];
      else if (helper !== undefined && calls >= 6) blocks = [{ type: "text", text: "done" }];
      else
        blocks = [
          {
            type: "tool_use",
            id: `toolu_${randomBytes(6).toString("hex")}`,
            name: "Write",
            input: {
              file_path: join(folders.get(login) ?? home, `step-${helper ?? "main"}-${Date.now()}.txt`),
              content: "a step\n",
            },
          },
        ];
    }
    const usage = {
      input_tokens: 10,
      output_tokens: real ? ANSWER_TOKENS : 1,
      cache_read_input_tokens: 0,
      cache_creation_input_tokens: 0,
    };
    const stop_reason = blocks.some((b) => Reflect.get(b, "type") === "tool_use") ? "tool_use" : "end_turn";
    const msg = {
      id: "msg_" + randomBytes(8).toString("hex"),
      type: "message",
      role: "assistant",
      model: body.model,
      stop_sequence: null,
    };
    setTimeout(
      () => {
        if (body.stream !== true) {
          res
            .writeHead(200, { "content-type": "application/json" })
            .end(JSON.stringify({ ...msg, content: blocks, stop_reason, usage }));
          return;
        }
        res.writeHead(200, { "content-type": "text/event-stream" });
        const ev = (type: string, data: object): void =>
          void res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
        ev("message_start", {
          message: { ...msg, content: [], stop_reason: null, usage: { ...usage, output_tokens: 1 } },
        });
        blocks.forEach((b, index) => {
          const tool = Reflect.get(b, "type") === "tool_use";
          ev("content_block_start", {
            index,
            content_block: tool ? { ...b, input: {} } : { type: "text", text: "" },
          });
          ev("content_block_delta", {
            index,
            delta: tool
              ? { type: "input_json_delta", partial_json: JSON.stringify(Reflect.get(b, "input")) }
              : { type: "text_delta", text: Reflect.get(b, "text") },
          });
          ev("content_block_stop", { index });
        });
        ev("message_delta", { delta: { stop_reason, stop_sequence: null }, usage });
        ev("message_stop", {});
        res.end();
      },
      real ? 400 : 0,
    );
  });
});
await new Promise<void>((r) => model.listen(0, "127.0.0.1", r));
const folders = new Map<string, string>();

// ---- githost

async function call<T>(method: string, path: string, token: string, body?: unknown): Promise<T> {
  const r = await fetch(BASE + path, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${text.slice(0, 300)}`);
  return (text === "" ? {} : JSON.parse(text)) as T;
}

async function until<T>(what: string, secs: number, f: () => Promise<T | undefined> | T | undefined) {
  for (const end = Date.now() + secs * 1000; Date.now() < end; await sleep(250)) {
    const v = await f();
    if (v !== undefined) return v;
  }
  throw new Error(`waited ${secs} s for ${what}`);
}

const children: ChildProcess[] = [];
function stopAll(): void {
  const rows = join(home, "claude", "adapter");
  try {
    for (const f of readdirSync(rows).filter((n) => n.endsWith(".json"))) {
      const { pid } = JSON.parse(readFileSync(join(rows, f), "utf8")) as { pid: number };
      if (pid > 0) process.kill(pid, "SIGTERM");
    }
  } catch {
    // None started, or gone.
  }
  for (const c of children)
    try {
      if (c.pid !== undefined) process.kill(-c.pid, "SIGTERM");
    } catch {
      // Gone.
    }
}
for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
  process.once(sig, () => {
    stopAll();
    process.exit(130);
  });

interface Sessions {
  state: string;
  sessions: { id: string; state: string }[];
}
interface BudgetView {
  budget_usd: number;
  spent_usd: number;
  headroom_usd: number;
}

async function run(): Promise<void> {
  const log = createWriteStream(join(tmp, "serve.log"));
  // As tests/system signs in: an identity provider of the test's own, and the first administrator.
  const { claimFirstAdmin, claimIdp } = (await import(join(root, "tests/signin/claim.ts"))) as {
    claimIdp: (base: string, logins: string[]) => Promise<{ env: Record<string, string> }>;
    claimFirstAdmin: (base: string, claim: string, login: string) => Promise<string>;
  };
  const idp = await claimIdp(BASE, ["ines"]);
  const served = spawn(process.execPath, ["scripts/serve-system.ts"], {
    cwd: root,
    env: { ...process.env, PORT: String(PORT), ACCEPTANCE_TOKEN: ADMIN, ADMIN_CLAIM: CLAIM, ...idp.env },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  children.push(served);
  served.stderr.pipe(log);
  await new Promise<void>((resolve, reject) => {
    createInterface({ input: served.stdout }).on("line", (l) => {
      log.write(l + "\n");
      if (l.includes("ready")) resolve();
    });
    served.on("exit", (c) => reject(new Error(`serve exited ${c}: ${join(tmp, "serve.log")}`)));
  });
  say(`githost (serve:system) is serving on ${BASE}`);
  execFileSync("cargo", ["build", "--offline", "-q", "-p", "githostd"], { cwd: root, stdio: "inherit" });
  const githostd = join(root, "target", "debug", "githostd");

  const person = { token: await claimFirstAdmin(BASE, CLAIM, "ines") };
  const repo = await call<{ full_name: string }>("POST", "/api/v3/user/repos", person.token, {
    name: `work-${tag}`,
  });
  const make = async (name: string, budget: number): Promise<string> => {
    const { login } = await call<{ login: string }>("POST", "/api/v3/user/agents", person.token, {
      name: `${name}-${tag}`,
      grant: {
        permissions: { contents: "write", issues: "write", metadata: "read" },
        repositories: [repo.full_name],
        budget_usd: budget,
      },
    });
    await call("PUT", `/api/v3/repos/${repo.full_name}/collaborators/${encodeURIComponent(login)}`, person.token, {
      permission: "push",
    });
    folders.set(`${name}-${tag}`, join(home, "agents", login));
    return login;
  };
  const alone = await make("alone", 2);
  const crowd = await make("crowd", 5);

  const config = join(home, "claude");
  mkdirSync(config, { recursive: true });
  writeFileSync(join(config, ".claude.json"), '{"numStartups": 1}');
  writeFileSync(
    join(config, "adapter.json"),
    JSON.stringify({
      claude,
      env: {
        ANTHROPIC_BASE_URL: `http://127.0.0.1:${(model.address() as AddressInfo).port}`,
        ANTHROPIC_API_KEY: "fake-key-for-loopback",
        ANTHROPIC_MODEL: "claude-opus-5-5",
        CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
        NO_PROXY: "127.0.0.1,localhost",
        no_proxy: "127.0.0.1,localhost",
      },
    }),
  );
  execFileSync(
    githostd,
    ["register", "--home", home, "--host", BASE, "--name", `test-${tag}`, "--capacity", "3"],
    { env: { ...process.env, GITHOST_TOKEN: person.token, CLAUDE_CONFIG_DIR: config }, stdio: "ignore" },
  );
  const cfgPath = join(home, "config.json");
  writeFileSync(
    cfgPath,
    JSON.stringify({
      ...(JSON.parse(readFileSync(cfgPath, "utf8")) as object),
      claude: join(here, "claude-bg-adapter.ts"),
      helper: "tcp:127.0.0.1:0",
      tick_secs: 1,
      report_secs: 5,
      min_free_bytes: 0,
      idle_sleep_secs: 45,
      permission_mode: "bypassPermissions",
      plugin_dir: join(root, "plugins", "githost"),
    }),
  );
  const runnerLog = createWriteStream(join(tmp, "githostd.log"));
  const runner = spawn(githostd, ["run", "--home", home], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: config },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  children.push(runner);
  runner.stdout.pipe(runnerLog);
  runner.stderr.pipe(runnerLog);
  const { runners } = await call<{ runners: { id: string }[] }>("GET", "/api/v3/user/runners", person.token);

  const start = (login: string, message: string) =>
    call(`POST`, `/api/v3/users/${encodeURIComponent(login)}/sessions`, person.token, {
      runner: runners[0]?.id,
      message,
    });
  const budget = (login: string) => call<BudgetView>("GET", `/api/v3/users/${encodeURIComponent(login)}/budget`, person.token);
  const state = async (login: string) =>
    (await call<Sessions>("GET", `/api/v3/users/${encodeURIComponent(login)}/sessions`, person.token)).sessions[0]?.state;
  /** Nothing has reached the model for `ms`, after something did. */
  const quiet = (since: () => number, from: number, ms: number) =>
    until("the session to stop", 120, () => (since() > from && Date.now() - last > ms ? true : undefined));
  const money = (b: BudgetView): string => `$${b.spent_usd.toFixed(2)} of $${b.budget_usd.toFixed(2)}`;
  const count = (): number => seen.alone;

  // 1. Its budget runs out.
  await start(alone, `Remember the word ${WORD}. Keep working until you're stopped.`);
  await quiet(count, 0, 8_000);
  let b = await budget(alone);
  check(b.headroom_usd <= 0 && b.spent_usd <= b.budget_usd + 0.21, `alone: stopped at ${money(b)} after ${count()} requests, warned in request ${seen.warned}`);
  say(`     githost says its session is ${await state(alone)}`);

  // 2. Raised while the session is still open.
  let before = count();
  check((await state(alone)) === "running", "the session is still open");
  await call("POST", `/api/v3/users/${encodeURIComponent(alone)}/budget`, person.token, { amount_usd: 1 });
  const raised = Date.now();
  await until("a request after the raise", 60, () => (count() > before ? true : undefined));
  say(`     raised by $1: it went on by itself after ${((Date.now() - raised) / 1000).toFixed(1)} s`);
  const wakes = readFileSync(join(home, "records.jsonl"), "utf8").split('"kind":"wake"').length - 1;
  check(wakes === 0, "it went on in the session that was still open, not by a wake");
  await quiet(count, before, 8_000);
  b = await budget(alone);
  check(b.headroom_usd <= 0 && b.spent_usd <= b.budget_usd + 0.21, `stopped again at ${money(b)}`);
  check(seen.remembered >= count(), "every request still had the first message in it");

  // 3. Left alone, it's put to sleep; raised, it wakes.
  const stopped = Date.now();
  await until("it to be put to sleep", 120, async () => ((await state(alone)) === "asleep" ? true : undefined));
  check(true, `githostd put it to sleep ${((Date.now() - stopped) / 1000).toFixed(0)} s later (idle_sleep_secs is 45 here, 300 by default)`);
  before = count();
  await call("POST", `/api/v3/users/${encodeURIComponent(alone)}/budget`, person.token, { amount_usd: 1 });
  const again = Date.now();
  await until("a request after it woke", 120, () => (count() > before ? true : undefined));
  say(`     raised by $1: it woke and went on after ${((Date.now() - again) / 1000).toFixed(1)} s`);
  await quiet(count, before, 8_000);
  b = await budget(alone);
  check(b.headroom_usd <= 0 && b.spent_usd <= b.budget_usd + 0.21, `stopped again at ${money(b)}`);
  check(seen.remembered >= count(), "it remembered, after sleeping");
  check(Math.abs(b.spent_usd - count() * 0.2) < 0.05, `githost counted what was used: ${count()} requests at $0.20`);

  // 4. Forty helpers at once.
  await start(crowd, `You are crowd-${tag}. Start forty helpers at once.`);
  await quiet(() => seen.crowd, 0, 12_000);
  await sleep(3_000);
  b = await budget(crowd);
  const used = (seen.crowd + seen.helpers) * 0.2;
  check(used <= b.budget_usd, `40 helpers: $${used.toFixed(2)} used of $${b.budget_usd.toFixed(2)}, ${seen.helpers} helper requests; githost counted ${money(b)}`);
}

try {
  await run();
} catch (error) {
  failed++;
  say(`FAIL ${String(error)}`);
  say(JSON.stringify(seen));
} finally {
  stopAll();
  say(`logs: ${tmp}`);
}
await sleep(3_000);
process.exit(failed === 0 ? 0 : 1);
