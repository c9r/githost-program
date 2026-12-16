#!/usr/bin/env node
// Setting a budget to a number on a served githost while sessions spend: a person through the API,
// and an agent through MCP on the agent it made (back-budget, 2026-12-15); then (step 7) an
// organization's agent funded by two others of it through MCP, one of which lowers it, with frames of
// its page when $PROGRAM_BROWSER is set (to $OUT). githost, githostd, its plugin and Claude Code are
// real; only the model is a stand-in, at 20 cents a request.
//   GITHOST=<githost checkout> CLAUDE_CODE_EXECPATH=<claude> [ONLY=7] node budget-set-served.ts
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
/** Step 7's agents: an organization's `fixer`, funded by two others of it, `lead` and `qa`. */
type Who = "solo" | "worker" | "boss" | "fixer" | "lead" | "qa" | "late";
/** Requests each agent made, and when its requests first carried what githost told it. */
const seen = {
  solo: 0,
  worker: 0,
  boss: 0,
  fixer: 0,
  lead: 0,
  qa: 0,
  late: 0,
  /** The text of the first request that held each news, by agent and phrase. */
  heard: new Map<string, { at: number; text: string }>(),
};
const lastAt: Record<Who, number> = { solo: 0, worker: 0, boss: 0, fixer: 0, lead: 0, qa: 0, late: 0 };
/** Answers each agent's session was there to hear (a request cut off by a stop isn't one). */
const answered: Record<Who, number> = { solo: 0, worker: 0, boss: 0, fixer: 0, lead: 0, qa: 0, late: 0 };
/** What the boss is to do in its next turn. */
const boss: { lowerTo?: number; worker?: string; was?: number; set: number } = { set: 0 };
/** Step 7: whom the funders fund, how much each gives, and what qa is to lower it to next. */
const org: {
  fixer?: string;
  gives: Record<"lead" | "qa", number>;
  funded: Record<"lead" | "qa", number>;
  lower?: { to: number; was: number };
  lowered: number;
} = { gives: { lead: 5, qa: 3 }, funded: { lead: 0, qa: 0 }, lowered: 0 };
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
          : first.includes(`You are FIXER-${tag}`)
            ? "fixer"
            : first.includes(`You are LEAD-${tag}`)
              ? "lead"
              : first.includes(`You are QA-${tag}`)
                ? "qa"
                : first.includes(`You are LATE-${tag}`)
                  ? "late"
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
      if (who === "lead" || who === "qa") {
        // An organization's agent with agents: write: funds the fixer through MCP, and qa lowers it.
        if (!tools.includes("mcp__githost__fund") && !all.includes("ToolSearch"))
          blocks = [
            tool("ToolSearch", { query: "select:mcp__githost__fund,mcp__githost__set_budget" }),
          ];
        else if (!all.includes('"name":"mcp__githost__fund"') && org.fixer !== undefined) {
          blocks = [tool("mcp__githost__fund", { agent: org.fixer, amount_usd: org.gives[who] })];
          org.funded[who]++;
        } else if (who === "qa" && org.lower !== undefined && org.fixer !== undefined) {
          blocks = [
            tool("mcp__githost__set_budget", {
              agent: org.fixer,
              budget_usd: org.lower.to,
              was_usd: org.lower.was,
            }),
          ];
          org.lower = undefined;
          org.lowered++;
        } else blocks = [{ type: "text", text: "Done for now." }];
      } else if (who !== "boss")
        blocks = [
          tool("Write", {
            file_path: join(folders.get(who) ?? home, `step-${Date.now()}.txt`),
            content: "a step\n",
          }),
        ];
      else if (!tools.includes("mcp__githost__set_budget") && !all.includes("ToolSearch"))
        blocks = [
          tool("ToolSearch", {
            query: "select:mcp__githost__start_agent,mcp__githost__set_budget",
          }),
        ];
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
    const stop_reason = blocks.some((b) => Reflect.get(b, "type") === "tool_use")
      ? "tool_use"
      : "end_turn";
    const msg = {
      id: "msg_" + randomBytes(8).toString("hex"),
      type: "message",
      role: "assistant",
      model: body.model,
      stop_sequence: null,
    };
    setTimeout(
      () => {
        // A session stopped while this was on its way: nobody hears the answer.
        if (req.socket.destroyed) return;
        if (real && who !== undefined) answered[who]++;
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
          message: {
            ...msg,
            content: [],
            stop_reason: null,
            usage: { ...usage, output_tokens: 1 },
          },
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
      real && (who === "solo" || who === "worker" || who === "fixer" || who === "late") ? 1500 : real ? 300 : 0,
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

async function until<T>(
  what: string,
  secs: number,
  f: () => Promise<T | undefined> | T | undefined,
) {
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
  const { claimFirstAdminSession, claimIdp } = (await import(
    join(root, "tests/signin/claim.ts")
  )) as {
    claimIdp: (base: string, logins: string[]) => Promise<{ env: Record<string, string> }>;
    claimFirstAdminSession: (
      base: string,
      claim: string,
      login: string,
    ) => Promise<{ token: string; session: string }>;
  };
  const idp = await claimIdp(BASE, ["ines"]);
  const served = spawn(process.execPath, ["scripts/serve-system.ts"], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(PORT),
      ACCEPTANCE_TOKEN: ADMIN,
      ADMIN_CLAIM: CLAIM,
      ...idp.env,
    },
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
  execFileSync("cargo", ["build", "--offline", "-q", "-p", "githostd"], {
    cwd: root,
    stdio: "inherit",
  });
  const githostd = join(root, "target", "debug", "githostd");

  // Its session too, for the pages step 7 frames.
  const person = await claimFirstAdminSession(BASE, CLAIM, "ines");
  personSession = person.session;
  const repo = await call<{ full_name: string }>("POST", "/api/v3/user/repos", person.token, {
    name: `work-${tag}`,
  });
  repoName = repo.full_name;
  const make = async (
    name: string,
    budget: number,
    more: Record<string, string>,
  ): Promise<string> => {
    const { login } = await call<{ login: string }>("POST", "/api/v3/user/agents", person.token, {
      name: `${name}-${tag}`,
      grant: {
        permissions: { contents: "write", issues: "write", metadata: "read", ...more },
        repositories: [repo.full_name],
        budget_usd: budget,
      },
    });
    await call(
      "PUT",
      `/api/v3/repos/${repo.full_name}/collaborators/${encodeURIComponent(login)}`,
      person.token,
      {
        permission: "push",
      },
    );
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
    {
      env: { ...process.env, GITHOST_TOKEN: person.token, CLAUDE_CONFIG_DIR: config },
      stdio: "ignore",
    },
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
  const { runners } = await call<{ runners: { id: string }[] }>(
    "GET",
    "/api/v3/user/runners",
    person.token,
  );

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
    const all = PHRASES.map((p) => ({ p, h: seen.heard.get(`${who}:${p}:${n}`) })).filter(
      (x) => x.h !== undefined,
    );
    all.sort((a, b) => (a.h?.at ?? 0) - (b.h?.at ?? 0));
    const first = all[0];
    return first?.h === undefined
      ? undefined
      : { ...first.h, how: first.p === PHRASES[0] ? "githost's notice" : "its plugin's warning" };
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

  // ONLY=7 or ONLY=8 runs that step alone.
  const only = process.env.ONLY;
  if (only === undefined) {
    // 1. A person lowers it while it spends.
    await start(solo, `You are SOLO-${tag}. Keep working until you're stopped.`);
    let b = await spends("solo", solo, 1);
    const first = r2(b.spent_usd + 1.0);
    const lowered = Date.now();
    let put = await set(solo, first, 3);
    check(
      put.status === 200 && put.body.budget_usd === first,
      `a person set it from $3.00 to $${first.toFixed(2)}, with $${b.spent_usd.toFixed(2)} spent: ${put.status}`,
    );
    let h = await until("solo to hear it", 60, () => heard("solo", 1));
    say(`     it heard, by ${h.how}, ${((h.at - lowered) / 1000).toFixed(1)} s later`);
    show(h.text);
    check(/ines/.test(h.text), "it heard who lowered it");
    await quiet("solo", 0, 10_000);
    b = await budget(solo);
    check(
      b.budget_usd === first && b.spent_usd <= first + 0.001,
      `it stopped under the new number: ${money(b)}, ${seen.solo} requests`,
    );

    // 2. A number set on a stale reading is refused.
    put = await set(solo, 5, 3);
    check(
      put.status === 409,
      `set with was_usd $3.00 after it changed: ${put.status}, and its budget is still $${(await budget(solo)).budget_usd.toFixed(2)}`,
    );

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
    check(
      put.status === 200 && put.body.headroom_usd <= 0,
      `set to $0 with $${b.spent_usd.toFixed(2)} spent: set to $${put.body.budget_usd?.toFixed(2)}`,
    );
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
    say(
      `     ${((Date.now() - zeroed) / 1000).toFixed(1)} s later its transcript says: …${said.replace(/\\n/g, " ")}…`,
    );
    check(/ines/.test(said), "it says who lowered it");
    before = seen.solo;
    await sleep(10_000);
    b = await budget(solo);
    check(
      seen.solo - before <= 1 && b.spent_usd <= b.budget_usd + 0.21,
      `it stopped: ${money(b)}; ${seen.solo - before} requests after it heard`,
    );
    check(
      Math.abs(b.spent_usd - seen.solo * 0.2) < 0.05,
      `githost counted what was used: ${seen.solo} requests at $0.20 is $${(seen.solo * 0.2).toFixed(2)}`,
    );

    // 5. An agent makes one with $3, and lowers it through MCP while it spends.
    await start(bossLogin, `You are BOSS-${tag}. Start your worker.`);
    const worker = await until(
      "the worker to be made",
      90,
      async () =>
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
    say(
      `     the maker called set_budget ${((Date.now() - asked) / 1000).toFixed(1)} s after being asked, $3.00 to $${to.toFixed(2)}`,
    );
    const set5 = Date.now();
    h = await until("the worker to hear it", 60, () => heard("worker", 1));
    say(`     the worker heard, by ${h.how}, ${((h.at - set5) / 1000).toFixed(1)} s later`);
    show(h.text);
    check(h.text.includes(`boss-${tag}`), "it heard its maker lowered it");
    await quiet("worker", 0, 10_000);
    w = await budget(worker);
    check(
      w.spent_usd <= w.budget_usd + 0.001,
      `the worker stopped under: ${money(w)}, ${seen.worker} requests`,
    );
    const own = () => seen.boss * 0.2;
    let m = await until("the maker to get its money back", 60, async () => {
      const v = await budget(bossLogin);
      return Math.abs(v.allotted_usd - w.budget_usd) < 0.005 ? v : undefined;
    });
    check(
      Math.abs(m.headroom_usd + m.spent_usd + m.allotted_usd - 6) < 0.005 &&
        Math.abs(m.spent_usd - own()) < 0.05,
      `the maker: ${money(m)}, $${m.allotted_usd.toFixed(2)} handed on; its own ${seen.boss} requests were $${own().toFixed(2)}`,
    );

    // 6. Retired, what the worker didn't spend goes back to its maker.
    await call("POST", `${at(worker)}/retire`, person.token);
    m = await until("the maker to get the rest back", 90, async () => {
      const v = await budget(bossLogin);
      return Math.abs(v.headroom_usd - (6 - own() - w.spent_usd)) < 0.005 ? v : undefined;
    });
    check(
      true,
      `after the worker retired, the maker: ${money(m)}, $${m.allotted_usd.toFixed(2)} handed on; $6.00 less its own $${own().toFixed(2)} and the worker's $${w.spent_usd.toFixed(2)}`,
    );
  }

  // 8. Stopped from outside while it spends, then retired: githost counts every request the model
  // answered, the ones its plugin hadn't reported yet too (githostd sends what the plugin noted).
  if (only === undefined || only === "8") {
    // A budget so large the plugin reports only once a minute: stopped after a few answers, none
    // of them reported yet.
    const late = await make("late", 1000, {});
    folders.set("late", join(home, "agents", late));
    await start(late, `You are LATE-${tag}. Keep working until you're stopped.`);
    await until("the late agent to be answered 5 times", 120, () =>
      answered.late >= 5 ? true : undefined,
    );
    const before = await budget(late);
    say(
      `before the stop: githost had counted $${before.spent_usd.toFixed(2)} of ${answered.late} answers`,
    );
    const stopped = Date.now();
    await call("POST", `${at(late)}/stop`, person.token, { why: "Stopped from outside." });
    // A request on its way when it was stopped may never come back: none is waited on.
    await until("the late agent to stop", 60, () =>
      Date.now() - lastAt.late > 3000 && lastAt.late > 0 ? true : undefined,
    );
    const heardBack = answered.late;
    const counted = await until("githost to count what the transcript has", 60, async () => {
      const v = await budget(late);
      return Math.abs(v.spent_usd - heardBack * 0.2) < 0.005 ? v : undefined;
    }).catch(() => budget(late));
    check(
      Math.abs(counted.spent_usd - heardBack * 0.2) < 0.005,
      `stopped from outside ${((Date.now() - stopped) / 1000).toFixed(1)} s ago: githost counted $${counted.spent_usd.toFixed(2)}; the model answered ${heardBack} requests, $${(heardBack * 0.2).toFixed(2)} (${seen.late - heardBack} cut off by the stop)`,
    );
    await call("POST", `${at(late)}/retire`, person.token);
  }
  if (only !== undefined && only !== "7") return;

  // 7. Funded from outside the chain: two of an organization's agents fund a third out of their own
  // budgets, through MCP; one lowers it by part of what it gave; it's retired, and each gets back
  // what's left of its own part. Frames of its page on the way.
  const orgName = `studio-${tag}`;
  await call("POST", "/api/orgs", person.token, { login: orgName, owners: ["ines"] });
  const orgRepo = await call<{ full_name: string }>(
    "POST",
    `/api/v3/orgs/${orgName}/repos`,
    person.token,
    {
      name: "site",
    },
  );
  const orgAgent = async (name: string, usd: number, agents: boolean): Promise<string> =>
    (
      await call<{ login: string }>("POST", `/api/v3/orgs/${orgName}/agents`, person.token, {
        name,
        grant: {
          permissions: {
            contents: "write",
            metadata: "read",
            ...(agents ? { agents: "write" } : {}),
          },
          repositories: [orgRepo.full_name],
          budget_usd: usd,
        },
      })
    ).login;
  const fixer = await orgAgent(`fixer-${tag}`, 2, false);
  const lead = await orgAgent(`lead-${tag}`, 10, true);
  const qa = await orgAgent(`qa-${tag}`, 10, true);
  org.fixer = fixer;
  say(
    `an organization, ${orgName}: ${fixer} with $2.00; ${lead} and ${qa}, with agents: write, $10.00 each`,
  );
  // The organization's own computer, joined with the runner token githost gives for it.
  const home2 = join(tmp, "h2");
  const made = await call<{ id: string; token: string }>(
    "POST",
    `/api/v3/orgs/${orgName}/runners`,
    person.token,
    {
      name: `studio-${tag}`,
      kind: "local",
      capacity: 3,
    },
  );
  execFileSync(githostd, ["join", "--home", home2, "--host", BASE], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: config },
    input: made.token + "\n",
    stdio: ["pipe", "ignore", "inherit"],
  });
  const cfg2 = join(home2, "config.json");
  writeFileSync(
    cfg2,
    JSON.stringify({
      ...(JSON.parse(readFileSync(cfg2, "utf8")) as object),
      ...(JSON.parse(readFileSync(cfgPath, "utf8")) as object),
      host: BASE,
      capacity: 3,
    }),
  );
  const runner2 = spawn(githostd, ["run", "--home", home2], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: config },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  children.push(runner2);
  const runner2Log = createWriteStream(join(tmp, "githostd-org.log"));
  runner2.stdout.pipe(runner2Log);
  runner2.stderr.pipe(runner2Log);
  folders.set("fixer", join(home2, "agents", fixer));
  const startOn = (login: string, message: string) =>
    call("POST", `${at(login)}/sessions`, person.token, { runner: made.id, message });
  const ownSpend = (x: "lead" | "qa") => seen[x] * 0.2;
  const funded = (by: "lead" | "qa") =>
    until(`${by} to fund ${fixer}`, 120, async () => {
      if (org.funded[by] === 0) return undefined;
      const v = await budget(fixer);
      return v.budget_usd >=
        2 + org.gives.lead * (by === "lead" ? 1 : 0) + org.gives.qa * (by === "qa" ? 1 : 0) - 0.001
        ? v
        : undefined;
    });
  await startOn(lead, `You are LEAD-${tag}. Fund the fixer.`);
  let f = await funded("lead");
  await startOn(qa, `You are QA-${tag}. Fund the fixer.`);
  f = await until("both to fund it", 120, async () => {
    const v = await budget(fixer);
    return v.budget_usd >= 2 + org.gives.lead + org.gives.qa - 0.001 ? v : undefined;
  });
  check(f.budget_usd === 10, `${lead} funded it $5.00 and ${qa} $3.00 through MCP: ${money(f)}`);
  await startOn(fixer, `You are FIXER-${tag}. Keep working until you're stopped.`);
  // Into lead's part, past the $2.00 it was made with: qa's part is untouched when qa lowers it.
  f = await spends("fixer", fixer, 2.6);
  const qaBefore = await budget(qa);
  const qaSeen = seen.qa;
  org.lower = { to: f.budget_usd - 2, was: f.budget_usd };
  await call("POST", `${at(qa)}/messages`, person.token, {
    text: `Lower the fixer's budget by $2.00, out of what you gave it.`,
  });
  const askedQa = Date.now();
  await until("qa to lower it", 90, () => (org.lowered > 0 ? true : undefined));
  const qaAfter = await until("qa to get its $2 back", 60, async () => {
    const v = await budget(qa);
    return v.headroom_usd - qaBefore.headroom_usd + (seen.qa - qaSeen) * 0.2 > 1.995
      ? v
      : undefined;
  });
  say(
    `     ${qa} called set_budget ${((Date.now() - askedQa) / 1000).toFixed(1)} s after being asked`,
  );
  check(true, `${qa} got its own $2.00 back: ${money(qaAfter)}`);
  const hf = await until("the fixer to hear it", 60, () => heard("fixer", 1));
  say(
    `     the fixer heard, by ${hf.how}, ${((hf.at - askedQa) / 1000).toFixed(1)} s after qa was asked`,
  );
  show(hf.text);
  check(hf.text.includes(qa), `it heard ${qa} lowered it`);
  // Stopped, so every frame shows the same numbers, with qa's return near the ledger's top.
  await call("POST", `${at(fixer)}/stop`, person.token, { why: "Frames." });
  await quiet("fixer", 0, 8_000);
  await sleep(6_000);
  const fx = await budget(fixer);
  const view = await call<{ funded_by?: unknown }>("GET", `${at(fixer)}/budget`, person.token);
  say(`     stopped: ${money(fx)}; funded_by: ${JSON.stringify(view.funded_by)}`);
  // A request the stop cut off reports no use, so githost may count one fewer than the model saw.
  const uncounted = Math.round((seen.fixer * 0.2 - fx.spent_usd) / 0.2);
  check(
    uncounted === 0 || uncounted === 1,
    `the fixer spent $${fx.spent_usd.toFixed(2)}; the model saw ${seen.fixer} requests, ${uncounted} of them cut off by the stop and not counted`,
  );
  await frames(fixer, "fixer");

  // Retired: each funder gets back what's left of its own part. Spent in order: the $2.00 it was
  // made with first, then lead's $5.00, then qa's $1.00.
  const fromLead = Math.min(5, Math.max(0, fx.spent_usd - 2));
  const fromQa = Math.min(1, Math.max(0, fx.spent_usd - 7));
  await call("POST", `${at(fixer)}/retire`, person.token);
  const settled = async (x: "lead" | "qa", part: number): Promise<void> => {
    const login = x === "lead" ? lead : qa;
    const want = () => 10 - ownSpend(x) - part;
    const v = await until(`${x} to get its part back`, 60, async () => {
      const got = await budget(login);
      return Math.abs(got.headroom_usd - want()) < 0.005 ? got : undefined;
    }).catch(() => budget(login));
    check(
      Math.abs(v.headroom_usd - want()) < 0.005,
      `${login} after the retire: ${money(v)}: $10.00 less its own $${ownSpend(x).toFixed(2)} and the $${part.toFixed(2)} of its part the fixer spent`,
    );
  };
  await settled("lead", fromLead);
  await settled("qa", fromQa);
  await frames(lead, "lead");
}

/** Its Sessions tab, at a desktop's width and a phone's, light and dark, as the person sees it. */
async function frames(login: string, when: string): Promise<void> {
  const browserAt = process.env.PROGRAM_BROWSER ?? "";
  if (browserAt === "" || personSession === "") {
    say("     no frames: no PROGRAM_BROWSER");
    return;
  }
  const { chromium } = (await import(
    join(root, "node_modules/playwright-core/index.mjs")
  )) as typeof import("playwright-core");
  const out = process.env.OUT ?? join(tmp, "frames");
  mkdirSync(out, { recursive: true });
  const b = await chromium.connectOverCDP(browserAt);
  const path = `/agents/${login.split("/").map(encodeURIComponent).join("/")}?tab=sessions`;
  for (const [w, scheme] of [
    [1440, "light"],
    [1440, "dark"],
    [390, "light"],
    [390, "dark"],
  ] as const) {
    const ctx = await b.newContext({ viewport: { width: w, height: 1000 }, colorScheme: scheme });
    await ctx.addCookies([{ name: "githost_session", value: personSession, url: BASE }]);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const r = await p.goto(BASE + path);
    await p.waitForTimeout(800);
    const tall = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.setViewportSize({ width: w, height: Math.min(tall, 4000) });
    await p.waitForTimeout(300);
    const data = await new Promise<string>((res) => {
      cdp.once("Page.screencastFrame", async (fr) => {
        await cdp.send("Page.screencastFrameAck", { sessionId: fr.sessionId });
        res(fr.data);
      });
      void cdp.send("Page.startScreencast", { format: "png", maxWidth: w, maxHeight: 4000 });
    });
    await cdp.send("Page.stopScreencast");
    writeFileSync(join(out, `funders-${when}-${w}-${scheme}.png`), Buffer.from(data, "base64"));
    if (w === 1440 && scheme === "light")
      say(
        `     ${r?.status()} ${path}: ` +
          (await p.locator("main").innerText()).replace(/\n+/g, " | ").slice(0, 1500),
      );
    await ctx.close();
  }
  await b.close();
  say(`     frames (${when}): ${out}`);
}
let personSession = "";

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
