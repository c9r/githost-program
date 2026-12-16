#!/usr/bin/env node
// Setting a budget to a number on a served githost while sessions spend: a person through the API,
// and an agent through MCP on the agent it made (back-budget, 2026-12-15). githost, githostd, its
// plugin and Claude Code are real; only the model is a stand-in, at 20 cents a request.
//   GITHOST=<githost checkout> CLAUDE_CODE_EXECPATH=<claude> node budget-set-served.ts
// Prints what happened, with times; exits 1 if a check fails.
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
const tmp = mkdtempSync(join(tmpdir(), "served-set-"));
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

// ---- the stand-in model: every answer with tools costs 20 cents

/** Output tokens an answer reports: 20 cents at the $20 a million githost has for Opus 5.5. */
const ANSWER_TOKENS = 10_000;
type Who = "solo" | "worker" | "boss";
/** Requests each agent made, and when its requests first carried what githost told it. */
const seen = {
  solo: 0,
  worker: 0,
  boss: 0,
  /** The text of the first request that held each news, by agent and phrase. */
  heard: new Map<string, { at: number; text: string }>(),
};
const lastAt: Record<Who, number> = { solo: 0, worker: 0, boss: 0 };
/** What the boss is to do in its next turn. */
const boss: { lowerTo?: number; worker?: string; was?: number; set: number } = { set: 0 };
/** githost's notice, and the plugin's own warning when someone lowered it. */
const PHRASES = ["Budget: lowered to", "lowered your budget to"];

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
    const first = JSON.stringify(body.messages[0]);
    const tools = (body.tools ?? []).map((t) => t.name);
    const real = tools.length > 0;
    const who: Who | undefined = first.includes(`You are BOSS-${tag}`)
      ? "boss"
      : first.includes(`You are WORKER-${tag}`)
        ? "worker"
        : first.includes(`You are SOLO-${tag}`)
          ? "solo"
          : undefined;
    let blocks: object[] = [{ type: "text", text: "ok" }];
    if (real && who !== undefined) {
      seen[who]++;
      lastAt[who] = Date.now();
      for (const p of PHRASES) {
        const i = all.lastIndexOf(p);
        const key = `${who}:${p}:${all.split(p).length - 1}`;
        if (i >= 0 && !seen.heard.has(key))
          seen.heard.set(key, { at: Date.now(), text: all.slice(Math.max(0, i - 400), i + 300) });
      }
      const tool = (name: string, input: object): object => ({
        type: "tool_use",
        id: `toolu_${randomBytes(6).toString("hex")}`,
        name,
        input,
      });
      if (who !== "boss")
        blocks = [
          tool("Write", {
            file_path: join(folders.get(who) ?? home, `step-${Date.now()}.txt`),
            content: "a step\n",
          }),
        ];
      else if (!tools.includes("mcp__githost__set_budget") && !all.includes("ToolSearch"))
        blocks = [tool("ToolSearch", { query: "select:mcp__githost__start_agent,mcp__githost__set_budget" })];
      else if (!all.includes('"name":"mcp__githost__start_agent"'))
        blocks = [
          tool("mcp__githost__start_agent", {
            agent: `worker-${tag}`,
            grant: {
              permissions: { contents: "write", metadata: "read" },
              repositories: [repoName],
              budget_usd: 3,
            },
            message: `You are WORKER-${tag}. Keep working until you're stopped.`,
          }),
        ];
      else if (boss.lowerTo !== undefined && boss.worker !== undefined) {
        blocks = [
          tool("mcp__githost__set_budget", {
            agent: boss.worker,
            budget_usd: boss.lowerTo,
            was_usd: boss.was ?? 3,
          }),
        ];
        boss.lowerTo = undefined;
        boss.set++;
      } else blocks = [{ type: "text", text: "Done for now." }];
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
          const isTool = Reflect.get(b, "type") === "tool_use";
          ev("content_block_start", {
            index,
            content_block: isTool ? { ...b, input: {} } : { type: "text", text: "" },
          });
          ev("content_block_delta", {
            index,
            delta: isTool
              ? { type: "input_json_delta", partial_json: JSON.stringify(Reflect.get(b, "input")) }
              : { type: "text_delta", text: Reflect.get(b, "text") },
          });
          ev("content_block_stop", { index });
        });
        ev("message_delta", { delta: { stop_reason, stop_sequence: null }, usage });
        ev("message_stop", {});
        res.end();
      },
      // Slow enough that a lowering lands while it's spending.
      real && who !== "boss" ? 1500 : real ? 300 : 0,
    );
  });
});
await new Promise<void>((r) => model.listen(0, "127.0.0.1", r));
const folders = new Map<string, string>();
let repoName = "";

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
  allotted_usd: number;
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
  repoName = repo.full_name;
  const make = async (name: string, budget: number, more: Record<string, string>): Promise<string> => {
    const { login } = await call<{ login: string }>("POST", "/api/v3/user/agents", person.token, {
      name: `${name}-${tag}`,
      grant: {
        permissions: { contents: "write", issues: "write", metadata: "read", ...more },
        repositories: [repo.full_name],
        budget_usd: budget,
      },
    });
    await call("PUT", `/api/v3/repos/${repo.full_name}/collaborators/${encodeURIComponent(login)}`, person.token, {
      permission: "push",
    });
    return login;
  };
  const solo = await make("solo", 3, {});
  const bossLogin = await make("boss", 6, { agents: "write" });
  folders.set("solo", join(home, "agents", solo));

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
      idle_sleep_secs: 600,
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

  const at = (login: string) => `/api/v3/users/${encodeURIComponent(login)}`;
  const start = (login: string, message: string) =>
    call("POST", `${at(login)}/sessions`, person.token, { runner: runners[0]?.id, message });
  const budget = (login: string) => call<BudgetView>("GET", `${at(login)}/budget`, person.token);
  const set = async (login: string, usd: number, was: number | null) => {
    const r = await fetch(`${BASE}${at(login)}/budget`, {
      method: "PUT",
      headers: { authorization: `Bearer ${person.token}`, "content-type": "application/json" },
      body: JSON.stringify({ budget_usd: usd, was_usd: was }),
    });
    return { status: r.status, body: (await r.json().catch(() => ({}))) as BudgetView };
  };
  /** Nothing from `who` has reached the model for `ms`, after it made more than `from` requests. */
  const quiet = (who: Who, from: number, ms: number) =>
    until(`${who} to stop`, 180, () =>
      seen[who] > from && Date.now() - lastAt[who] > ms ? true : undefined,
    );
  /** The first request that held either way of hearing it the `n`th time, and which. */
  const heard = (who: Who, n: number) => {
    const all = PHRASES.map((p) => ({ p, h: seen.heard.get(`${who}:${p}:${n}`) })).filter((x) => x.h !== undefined);
    all.sort((a, b) => (a.h?.at ?? 0) - (b.h?.at ?? 0));
    const first = all[0];
    return first?.h === undefined ? undefined : { ...first.h, how: first.p === PHRASES[0] ? "githost's notice" : "its plugin's warning" };
  };
  const money = (b: BudgetView): string =>
    `$${b.spent_usd.toFixed(2)} spent of $${b.budget_usd.toFixed(2)}, $${b.headroom_usd.toFixed(2)} left`;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const show = (text: string) =>
    say(`     what it saw: …${text.replace(/\\n/g, " ").replace(/\\"/g, '"').slice(250, 560)}…`);
  const spends = (who: Who, login: string, usd: number) =>
    until(`${who} to spend $${usd}`, 180, async () => {
      const v = await budget(login);
      return v.spent_usd >= usd ? v : undefined;
    });

  // 1. A person lowers it while it spends.
  await start(solo, `You are SOLO-${tag}. Keep working until you're stopped.`);
  let b = await spends("solo", solo, 1);
  const first = r2(b.spent_usd + 1.0);
  const lowered = Date.now();
  let put = await set(solo, first, 3);
  check(put.status === 200 && put.body.budget_usd === first, `a person set it from $3.00 to $${first.toFixed(2)}, with $${b.spent_usd.toFixed(2)} spent: ${put.status}`);
  let h = await until("solo to hear it", 60, () => heard("solo", 1));
  say(`     it heard, by ${h.how}, ${((h.at - lowered) / 1000).toFixed(1)} s later`);
  show(h.text);
  check(/ines/.test(h.text), "it heard who lowered it");
  await quiet("solo", 0, 10_000);
  b = await budget(solo);
  check(b.budget_usd === first && b.spent_usd <= first + 0.001, `it stopped under the new number: ${money(b)}, ${seen.solo} requests`);

  // 2. A number set on a stale reading is refused.
  put = await set(solo, 5, 3);
  check(put.status === 409, `set with was_usd $3.00 after it changed: ${put.status}, and its budget is still $${(await budget(solo)).budget_usd.toFixed(2)}`);

  // 3. Set up to a number: it goes on by itself.
  let before = seen.solo;
  const second = r2(first + 1.2);
  put = await set(solo, second, first);
  const raised = Date.now();
  check(put.status === 200, `set up to $${second.toFixed(2)}: ${put.status}`);
  await until("solo to go on", 120, () => (seen.solo > before ? true : undefined));
  say(`     it went on ${((Date.now() - raised) / 1000).toFixed(1)} s later`);

  // 4. Lowered below what it has spent, while spending: set to what it spent, and it stops.
  b = await spends("solo", solo, first + 0.4);
  put = await set(solo, 0, second);
  const zeroed = Date.now();
  check(put.status === 200 && put.body.headroom_usd <= 0, `set to $0 with $${b.spent_usd.toFixed(2)} spent: set to $${put.body.budget_usd?.toFixed(2)}`);
  // Nothing more reaches the model, so what it's told is in its transcript, for whoever reads it.
  const said = await until("its transcript to say who lowered it", 60, () => {
    const dir = join(home, "claude", "projects");
    for (const p of readdirSync(dir).filter((n) => n.includes("solo")))
      for (const f of readdirSync(join(dir, p)).filter((n) => n.endsWith(".jsonl"))) {
        const text = readFileSync(join(dir, p, f), "utf8");
        const i = text.lastIndexOf(
          `lowered this agent's budget to $${(put.body.budget_usd ?? 0).toFixed(2)}`,
        );
        if (i >= 0) return text.slice(Math.max(0, i - 10), i + 120);
      }
    return undefined;
  });
  say(`     ${((Date.now() - zeroed) / 1000).toFixed(1)} s later its transcript says: …${said.replace(/\\n/g, " ")}…`);
  check(/ines/.test(said), "it says who lowered it");
  before = seen.solo;
  await sleep(10_000);
  b = await budget(solo);
  check(seen.solo - before <= 1 && b.spent_usd <= b.budget_usd + 0.21, `it stopped: ${money(b)}; ${seen.solo - before} requests after it heard`);
  check(Math.abs(b.spent_usd - seen.solo * 0.2) < 0.05, `githost counted what was used: ${seen.solo} requests at $0.20 is $${(seen.solo * 0.2).toFixed(2)}`);

  // 5. An agent makes one with $3, and lowers it through MCP while it spends.
  await start(bossLogin, `You are BOSS-${tag}. Start your worker.`);
  const worker = await until("the worker to be made", 90, async () =>
    (
      await call<{ login: string }[]>("GET", "/api/v3/user/agents?per_page=100", person.token)
    ).find((a) => a.login.includes(`worker-${tag}`))?.login,
  );
  folders.set("worker", join(home, "agents", worker));
  let w = await spends("worker", worker, 0.8);
  const to = r2(w.spent_usd + 1);
  Object.assign(boss, { worker, was: 3, lowerTo: to });
  // A person's message to it, as MCP's send does: it wakes or interrupts it. (A goal PATCH with no
  // goal reached nothing in the first runs.)
  await call("POST", `${at(bossLogin)}/messages`, person.token, {
    text: `Lower your worker's budget to $${to}.`,
  });
  const asked = Date.now();
  await until("the maker to set it", 90, () => (boss.set > 0 ? true : undefined));
  say(`     the maker called set_budget ${((Date.now() - asked) / 1000).toFixed(1)} s after being asked, $3.00 to $${to.toFixed(2)}`);
  const set5 = Date.now();
  h = await until("the worker to hear it", 60, () => heard("worker", 1));
  say(`     the worker heard, by ${h.how}, ${((h.at - set5) / 1000).toFixed(1)} s later`);
  show(h.text);
  check(h.text.includes(`boss-${tag}`), "it heard its maker lowered it");
  await quiet("worker", 0, 10_000);
  w = await budget(worker);
  check(w.spent_usd <= w.budget_usd + 0.001, `the worker stopped under: ${money(w)}, ${seen.worker} requests`);
  const own = () => seen.boss * 0.2;
  let m = await until("the maker to get its money back", 60, async () => {
    const v = await budget(bossLogin);
    return Math.abs(v.allotted_usd - w.budget_usd) < 0.005 ? v : undefined;
  });
  check(
    Math.abs(m.headroom_usd + m.spent_usd + m.allotted_usd - 6) < 0.005 && Math.abs(m.spent_usd - own()) < 0.05,
    `the maker: ${money(m)}, $${m.allotted_usd.toFixed(2)} handed on; its own ${seen.boss} requests were $${own().toFixed(2)}`,
  );

  // 6. Retired, what the worker didn't spend goes back to its maker.
  await call("POST", `${at(worker)}/retire`, person.token);
  m = await until("the maker to get the rest back", 90, async () => {
    const v = await budget(bossLogin);
    return Math.abs(v.headroom_usd - (6 - own() - w.spent_usd)) < 0.005 ? v : undefined;
  });
  check(true, `after the worker retired, the maker: ${money(m)}, $${m.allotted_usd.toFixed(2)} handed on; $6.00 less its own $${own().toFixed(2)} and the worker's $${w.spent_usd.toFixed(2)}`);
}

try {
  await run();
} catch (error) {
  failed++;
  say(`FAIL ${String(error)}`);
  say(JSON.stringify({ ...seen, heard: [...seen.heard.keys()] }));
} finally {
  stopAll();
  say(`logs: ${tmp}`);
}
await sleep(3_000);
process.exit(failed === 0 ? 0 : 1);
