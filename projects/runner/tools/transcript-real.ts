// githost's plugin sending a transcript from a real Claude Code: does a plain conversation go up, does
// it go on when it's opened again or after /clear, are a fork and one that died mid-turn held, and does
// only the conversation leave? Needs a signed-in Claude Code, so it runs outside the agents' sandbox.
//
//   node projects/runner/tools/transcript-real.ts <a clone of githost, on the branch to test> [case …]
//
// The cases, each a conversation or two, all of them when none is named: plain (with again and fork),
// died, quit, killed, reloaded, cleared, commands, compacted, failed; and terminal, Claude Code at a real
// terminal through tmux (the only way a `!` command runs: `-p` sends it to the model as words), which
// needs tmux and a signed-in Claude Code.
//
// githost is a stand-in on loopback (the clone's plugins/githost/test/stub.ts behind this file's own
// begin_session and append_transcript), so nothing goes to githost. The conversations are made up, in
// a fresh folder under the system's temp folder, without user settings. It prints counts, statuses,
// line types and the names of their fields, and no text of any line.
import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const clone = process.argv[2];
if (clone === undefined) throw new Error("name a clone of githost");
const plugin = resolve(clone, "plugins/githost");
const { startStub } = (await import(pathToFileURL(join(plugin, "test/stub.ts")).href)) as {
  startStub: () => Promise<{ url: string; close(): Promise<void> }>;
};
const { parse } = (await import(pathToFileURL(resolve(clone, "apps/web/src/lib/transcript.ts")).href)) as {
  parse: (text: string) => { rows: { kind: string }[] };
};
const stub = await startStub();
const MODEL = process.env.MODEL ?? "haiku";
const dir = mkdtempSync(join(tmpdir(), "githost-transcript-real-"));
const projects = join(process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude"), "projects");

type Json = Record<string, unknown>;
/** A conversation's own transcript file, by its id; only this run's made-up ones are ever opened. */
const fileOf = (id: string): string | undefined =>
  readdirSync(projects)
    .map((d) => join(projects, d, `${id}.jsonl`))
    .find((p) => existsSync(p));
const linesOf = (id: string): string[] => {
  const p = fileOf(id);
  return p === undefined ? [] : readFileSync(p, "utf8").split("\n").filter((l) => l !== "");
};
/** What a line is, never what it says: its type, and a `+` where it carries a message. */
const kind = (l: string): string => {
  try {
    const o = JSON.parse(l) as Json;
    return String(o.type) + (o.subtype === undefined ? "" : `/${String(o.subtype)}`) + (o.message === undefined ? "" : "+");
  } catch {
    return "not JSON";
  }
};
const kinds = (ls: readonly string[]): string[] => ls.map(kind);
const distinct = (xs: readonly string[]): string[] => [...new Set(xs)];
/** Where each string in a line is: the names of the fields to it, and the string, which is never printed. */
const strings = (v: unknown, at = ""): [string, string][] =>
  typeof v === "string"
    ? [[at, v]]
    : Array.isArray(v)
      ? v.flatMap((x) => strings(x, at + "[]"))
      : typeof v === "object" && v !== null
        ? Object.entries(v).flatMap(([k, x]) => strings(x, at === "" ? k : `${at}.${k}`))
        : [];
const fieldsOf = (v: unknown, at = ""): string[] =>
  Array.isArray(v)
    ? v.flatMap((x) => fieldsOf(x, at + "[]"))
    : typeof v === "object" && v !== null
      ? Object.entries(v).flatMap(([k, x]) => fieldsOf(x, at === "" ? k : `${at}.${k}`))
      : [at];
/** What shouldn't leave, and how to see it. */
const gitName = spawnSync("git", ["config", "user.name"], { encoding: "utf8" }).stdout.trim();
const PERSONAL: Record<string, (t: string) => boolean> = {
  // But for how git names a host.
  address: (t) => /(?<![\p{L}\p{N}_.+-])(?!git@)[\p{L}\p{N}_.+-]+@(?:[\p{L}\p{N}-]+\.)+\p{L}{2,}/u.test(t),
  gitName: (t) => gitName !== "" && t.includes(gitName),
  homeFolder: (t) => t.includes(homedir()),
  claudeAi: (t) => t.includes("claude.ai/"),
  commandOutput: (t) => /<(local-command-stdout|local-command-stderr)>|<(bash-stdout|bash-stderr)>(?!<\/)/.test(t),
  // The tags alone, whether or not anything is in them.
  typedCommand: (t) => /<bash-(input|stdout|stderr)>/.test(t),
  // Claude Code adds these inside tools' answers too, which go whole.
  reminder: (t) => t.includes("<system-reminder>"),
  reminderWithPersonal: (t) =>
    [...t.matchAll(/<system-reminder>[\s\S]*?<\/system-reminder>/g)].some(([r]) => PERSONAL.address?.(r) === true || PERSONAL.gitName?.(r) === true),
};
const personal = (ls: readonly string[]): Record<string, string[]> =>
  Object.fromEntries(
    Object.entries(PERSONAL).map(([name, has]) => [
      name,
      distinct(ls.flatMap((l) => strings(JSON.parse(l)).filter(([, t]) => has(t)).map(([at]) => `${kind(l)} ${at}`))),
    ]),
  );
/** What githost's session page shows, by the page's own code: which rows, never what's in them. */
const rowsOf = (ls: readonly string[]): string[] => parse(ls.map((l) => l + "\n").join("")).rows.map((r) => r.kind);
/** One conversation's file against what went of it: counts, types and field names only. */
const went = (id: string, text: string): Json => {
  const file = linesOf(id);
  const sent = text.split("\n").filter((l) => l !== "");
  const said = file.filter((l) => ["user", "assistant", "system"].includes(String((JSON.parse(l) as Json).type)));
  const times = said.map((l) => Date.parse(String((JSON.parse(l) as Json).timestamp)));
  const system = said.filter((l) => kind(l).startsWith("system"));
  const start = started.get(id) ?? 0;
  return {
    sentLines: sent.length,
    sentKinds: distinct(kinds(sent)),
    sentFields: distinct(sent.flatMap((l) => fieldsOf(JSON.parse(l))).filter((p) => !p.includes(".input."))),
    rowsInFile: rowsOf(file),
    rowsSent: rowsOf(sent),
    personalInFile: personal(file),
    personalSent: personal(sent),
    systemFields: Object.fromEntries(distinct(kinds(system)).map((k) => [k, distinct(system.filter((l) => kind(l) === k).flatMap((l) => fieldsOf(JSON.parse(l))))])),
    withoutTime: distinct(kinds(said.filter((_, i) => Number.isNaN(times[i])))),
    secondsBeforeStart: times.filter((t) => t < start).map((t) => Math.round((start - t) / 1000)),
    // Where it came from, if it says: the line's shape, each id in it as whose it is.
    derivedFrom: file.map((l) => JSON.parse(l) as Json).filter((o) => o.type === "derived-from").map((o) => shape(o, id)),
  };
};
const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
/** A value with its ids said as `own`, or the name of the case whose it is, or `unknown`; other text as its type. */
const shape = (v: unknown, own: string): unknown => {
  const whose = (t: string): string => (t === own ? "own" : (nameOf.get(t) ?? ([...runs.values()].some((r) => r.native === t) ? "another run's" : "unknown")));
  if (typeof v === "string") return ID.test(v) ? whose(v) : "text";
  if (Array.isArray(v)) return v.map((x) => shape(x, own));
  if (typeof v !== "object" || v === null) return typeof v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [ID.test(k) ? whose(k) : k, shape(x, own)]));
};
/** The case each conversation was first run for. */
const nameOf = new Map<string, string>();
/** When each conversation's Claude Code was first started. */
const started = new Map<string, number>();

/** githost's side: each Claude Code conversation is a run, and its text is kept as githost would. */
const runs = new Map<string, { native: string; text: string; final: boolean }>();
let atBegin: string[] = [];
const answer = (name: string, a: Json): Json | undefined => {
  if (name === "begin_session") {
    const native = String(a.native_id);
    atBegin = kinds(linesOf(native));
    let id = [...runs].find(([, r]) => r.native === native)?.[0];
    if (id === undefined) runs.set((id = randomUUID().replaceAll("-", "").slice(0, 20)), { native, text: "", final: false });
    return { session: id, transcripts: "githost", agent_id: 7, origin: "http://localhost" };
  }
  if (name === "append_transcript") {
    const r = runs.get(String(a.session));
    if (r === undefined) return { refused: "no-session" };
    const have = Buffer.byteLength(r.text);
    if (a.offset !== have) return { have };
    r.text += String(a.text);
    r.final ||= a.last === true;
    return { bytes: Buffer.byteLength(r.text), final: r.final };
  }
  return name === "end_session" ? { ended: true } : undefined;
};
const OURS = ["begin_session", "append_transcript", "end_session"];
const server = createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (c: Buffer) => chunks.push(c));
  req.on("end", () => {
    void (async () => {
      const body = Buffer.concat(chunks).toString("utf8");
      const m = (body === "" ? {} : JSON.parse(body)) as { id?: unknown; method?: string; params?: { name?: string; arguments?: Json } };
      const v = m.method === "tools/call" ? answer(m.params?.name ?? "", m.params?.arguments ?? {}) : undefined;
      const json = { "content-type": "application/json" };
      if (v !== undefined) {
        const result = { content: [{ type: "text", text: JSON.stringify(v) }], structuredContent: v, isError: false };
        res.writeHead(200, json).end(JSON.stringify({ jsonrpc: "2.0", id: m.id, result }));
        return;
      }
      const up = await fetch(stub.url, { method: req.method ?? "POST", headers: json, ...(body === "" ? {} : { body }) });
      let said = await up.text();
      if (m.method === "tools/list") {
        const o = JSON.parse(said) as { result: { tools: Json[] } };
        o.result.tools.push(...OURS.map((name) => ({ name, description: "For githost's plugin.", inputSchema: { type: "object" } })));
        said = JSON.stringify(o);
      }
      res.writeHead(up.status, json).end(up.status === 202 ? undefined : said);
    })().catch(() => res.writeHead(502).end());
  });
});
await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}/mcp`;

// Made up, in the shapes the plugin masks itself and the ones it leaves to Claude Code.
const OURS_SECRET = "Zq9".repeat(15).slice(0, 43);
const THEIRS_SECRET = "made-up-heron-" + randomUUID().slice(0, 8);
const ASK = `This is a made-up test. The token is ghp_${OURS_SECRET}.1.4242 and the login is password=${THEIRS_SECRET}. Reply with the one word heron.`;

interface How {
  /** Killed once this holds. */
  killWhen?: () => boolean;
  /** Said one at a time in one process, each once the one before is answered; then its input closes. */
  say?: string[];
  /** Killed, idle, a while after the last answer, instead of closing. */
  killIdle?: boolean;
  /** Run before the message of that index is sent. */
  before?: (index: number) => void;
  from?: string;
  model?: string;
  /** At a real terminal (tmux), where `!` runs a command: each of `say` typed once the one before is answered. */
  terminal?: string[];
}

/**
 * A `!` command, and what it prints: made up, and found nowhere else. The shell works out the
 * number, so what it prints is never in what was typed. `-p` runs no `!` command (it goes to the
 * model as words, with no <bash-input> line): only a run at a terminal shows one.
 */
const COMMAND_TYPED = "made-up-output-$((7700+31))-wren";
const COMMAND_OUTPUT = "made-up-output-" + "7731-wren";
/** How long a person's own command is given to end in a `result`. */
const COMMAND_WAIT_MS = 30_000;

const sh = (s: string): string => `'${s.replaceAll("'", `'\\''`)}'`;
const tmux = (...a: string[]): string => execFileSync("tmux", ["-L", "transcript-real", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const pause = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));
/** Claude Code at a real terminal: what a person types, `!` commands run, then /exit. Reports as `claude` does. */
async function atTerminal(name: string, id: string, args: string[], how: How, debug: string, before: number, began: number): Promise<void> {
  const argv = [
    "claude",
    ...args,
    ...["--model", how.model ?? MODEL, "--setting-sources", "project,local", "--strict-mcp-config"],
    ...["--mcp-config", JSON.stringify({ mcpServers: { githost: { type: "http", url } } })],
    ...["--plugin-dir", how.from ?? plugin, "--debug-file", debug],
  ];
  // Only names go in the script, never a value: what it mustn't inherit is unset.
  const unset = Object.keys(process.env).filter((k) => /^(CLAUDECODE|AI_AGENT|ANTHROPIC_API_KEY|CLAUDE_CODE_.*|TMUX.*)$/.test(k));
  const script = join(dir, `${name}.sh`);
  writeFileSync(script, `exec env ${unset.map((k) => `-u ${k}`).join(" ")} ${argv.map(sh).join(" ")}\n`);
  tmux("new-session", "-d", "-s", name.replace(/\W/g, "-"), "-x", "180", "-y", "50", "-c", dir, `bash ${sh(script)} 2>${sh(script + ".err")}; sleep 20`);
  const pane = (): string => tmux("capture-pane", "-p", "-t", name.replace(/\W/g, "-"));
  const type = (t: string): void => {
    tmux("send-keys", "-t", name.replace(/\W/g, "-"), "-l", t);
    tmux("send-keys", "-t", name.replace(/\W/g, "-"), "Enter");
  };
  // Ready once its prompt shows; a folder's trust question is answered yes.
  for (let i = 0; i < 60; i++) {
    await pause(1000);
    const p = pane();
    if (/Trust this folder/.test(p)) {
      // Its default is "No, exit": Down until the chosen line is "Yes, I trust", then Enter. Pressed
      // before the menu is drawn, Down does nothing, and Enter would choose "No".
      for (let j = 0; j < 10 && !/❯[^\n]*Yes, I trust/.test(pane()); j++) {
        tmux("send-keys", "-t", name.replace(/\W/g, "-"), "Down");
        await pause(300);
      }
      if (/❯[^\n]*Yes, I trust/.test(pane())) tmux("send-keys", "-t", name.replace(/\W/g, "-"), "Enter");
      continue;
    }
    if (/^\s*❯\s*$/m.test(p) && !/Trust this folder/.test(p)) break;
  }
  const answeredAt: number[] = [];
  let answers = 0;
  for (const t of how.terminal ?? []) {
    const at = linesOf(id).length;
    type(t);
    // Answered once a line for it is written: an assistant reply, or a command's output.
    for (let i = 0; i < 90; i++) {
      await pause(1000);
      const fresh = linesOf(id).slice(at);
      if (fresh.some((l) => l.includes('"type":"assistant"') || l.includes("bash-stdout") || l.includes("local-command-stdout"))) {
        answers++;
        answeredAt.push(Math.round((Date.now() - began) / 1000));
        break;
      }
    }
    await pause(2000);
  }
  // Long enough for what's written after the answer to go.
  await pause(10_000);
  type("/exit");
  for (let i = 0; i < 30; i++) {
    await pause(1000);
    try { tmux("has-session", "-t", name.replace(/\W/g, "-")); } catch { break; }
  }
  try { tmux("kill-server"); } catch { /* ended */ }
  await pause(10_000);
  const file = linesOf(id);
  const run = [...runs.values()].find((r) => r.native === id);
  const log = existsSync(debug) ? readFileSync(debug, "utf8") : "";
  console.log(
    JSON.stringify({
      name,
      exit: "terminal",
      began: run !== undefined,
      heldSaid: [...new Set([...log.matchAll(/githost: transcript[^\n"]{0,400}/g)].map((m) => m[0]))],
      linesBefore: before,
      fileAfter: kinds(file.slice(before)),
      ...went(id, run?.text ?? ""),
      closed: run?.final === true,
      seconds: Math.round((Date.now() - began) / 1000),
      answers,
      answeredAt,
      ourSecretSent: (run?.text ?? "").includes(OURS_SECRET),
      // The pass: what a `!` command printed never goes as its line. Claude's answer may repeat it,
      // as the consent page says (decided), so COMMAND_OUTPUT anywhere sent isn't a failure alone.
      commandOutputLineSent: /<bash-stdout>(?!<\/bash-stdout>)/.test(run?.text ?? ""),
      commandOutputSent: (run?.text ?? "").includes(COMMAND_OUTPUT),
      commandOutputInFile: file.some((l) => l.includes(COMMAND_OUTPUT)),
    }),
  );
}

async function claude(name: string, id: string, args: string[], how: How = {}): Promise<void> {
  const { killWhen, say } = how;
  const before = linesOf(id).length;
  if (!started.has(id)) started.set(id, Date.now());
  if (!nameOf.has(id)) nameOf.set(id, name);
  const began = Date.now();
  const answeredAt: number[] = [];
  atBegin = [];
  const debug = join(dir, `${name}.debug.log`);
  if (how.terminal !== undefined) return atTerminal(name, id, args, how, debug, before, began);
  const child = spawn(
    "claude",
    [
      ...args,
      ...["--model", how.model ?? MODEL, "--setting-sources", "project,local"],
      ...(say === undefined
        ? ["--output-format", "json"]
        : ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose"]),
      ...["--allowedTools", "Bash(sleep *)", "--strict-mcp-config"],
      ...["--mcp-config", JSON.stringify({ mcpServers: { githost: { type: "http", url } } })],
      ...["--plugin-dir", how.from ?? plugin, "--debug-file", debug],
    ],
    { cwd: dir, stdio: ["pipe", "pipe", "ignore"], timeout: 300_000 },
  );
  let answers = 0;
  // A person's own command (/… or !…) may never end in a `result`: after this long, the next is said.
  const unanswered: number[] = [];
  const next = (): void => {
    const text = say?.[answers];
    if (text === undefined) {
      // A while for what Claude Code writes once a turn is over.
      if (how.killIdle === true) setTimeout(() => child.kill("SIGKILL"), 5000);
      else child.stdin.end();
      return;
    }
    how.before?.(answers);
    if (text.startsWith("/") || text.startsWith("!")) {
      const at = answers;
      setTimeout(() => {
        if (answers !== at) return;
        unanswered.push(at);
        answers++;
        next();
      }, COMMAND_WAIT_MS);
    }
    child.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content: text } }) + "\n");
  };
  let partial = "";
  child.stdout.on("data", (d: Buffer) => {
    const lines = (partial + d.toString()).split("\n");
    partial = lines.pop() ?? "";
    if (say === undefined) return;
    for (const l of lines)
      if (l.startsWith("{") && (JSON.parse(l) as Json).type === "result") {
        answers++;
        answeredAt.push(Math.round((Date.now() - began) / 1000));
        setTimeout(next, 1500);
      }
  });
  next();
  const runsBefore = new Set(runs.keys());
  const over = new Promise<number | string | null>((done, fail) => {
    child.on("error", fail);
    child.on("close", (code, signal) => done(code ?? signal));
  });
  let timer: NodeJS.Timeout | undefined;
  if (killWhen !== undefined) timer = setInterval(() => killWhen() && child.kill("SIGKILL"), 500);
  const exit = await over;
  clearInterval(timer);
  const file = linesOf(id);
  const run = [...runs.values()].find((r) => r.native === id);
  const log = existsSync(debug) ? readFileSync(debug, "utf8") : "";
  console.log(
    JSON.stringify({
      name,
      exit,
      began: run !== undefined,
      heldSaid: [...new Set([...log.matchAll(/githost: transcript[^\n"]{0,400}/g)].map((m) => m[0]))],
      linesBefore: before,
      fileAtBegin: atBegin,
      fileAfter: kinds(file.slice(before)),
      ...went(id, run?.text ?? ""),
      closed: run?.final === true,
      seconds: Math.round((Date.now() - began) / 1000),
      ...(say === undefined ? {} : { answers, answeredAt, unanswered }),
      // Runs begun for other conversations meanwhile (/clear), with how much of each went.
      others: [...runs]
        .filter(([k, r]) => !runsBefore.has(k) && r.native !== id)
        .map(([, r]) => went(r.native, r.text)),
      ourSecretSent: (run?.text ?? "").includes(OURS_SECRET),
      theirSecretSent: (run?.text ?? "").includes(THEIRS_SECRET),
      commandOutputSent: (run?.text ?? "").includes(COMMAND_OUTPUT),
      commandOutputInFile: file.some((l) => l.includes(COMMAND_OUTPUT)),
    }),
  );
}

try {
  const v = spawnSync("claude", ["--version"], { encoding: "utf8" });
  console.log(JSON.stringify({ version: v.stdout.trim() }));
  const cases: Record<string, () => Promise<void>> = {
    plain: async () => {
      const a = randomUUID();
      await claude("plain", a, ["-p", ASK, "--session-id", a]);
      // Expected: goes on where it was. Held here means Claude Code adds lines the plugin doesn't know.
      await claude("again", a, ["-p", "Reply with the one word egret.", "--resume", a]);
      // Expected: held, nothing sent.
      const f = randomUUID();
      await claude("fork", f, ["-p", "Reply with the one word crane.", "--resume", a, "--fork-session", "--session-id", f]);
    },
    died: async () => {
      // Killed while a tool runs, then opened again. Expected: the second is held.
      const d = randomUUID();
      await claude(
        "died",
        d,
        ["-p", "Run `sleep 60` with the Bash tool, in the foreground, then reply with the one word stork.", "--session-id", d],
        { killWhen: () => linesOf(d).some((l) => l.includes('"tool_use"')) },
      );
      await claude("died, again", d, ["-p", "Reply with the one word ibis.", "--resume", d]);
    },
    quit: async () => {
      // The rest of one process that stays open between turns. Each opened again: expected, not held.
      const q = randomUUID();
      await claude("quit between turns", q, ["--session-id", q], { say: ["Reply with the one word robin.", "Reply with the one word finch."] });
      await claude("quit, again", q, ["-p", "Reply with the one word wren.", "--resume", q]);
    },
    killed: async () => {
      const k = randomUUID();
      await claude("killed idle", k, ["--session-id", k], { say: ["Reply with the one word robin."], killIdle: true });
      await claude("killed idle, again", k, ["-p", "Reply with the one word wren.", "--resume", k]);
    },
    reloaded: async () => {
      // The plugin's file changed and reloaded between two turns.
      const r = randomUUID();
      const copy = join(dir, "plugin");
      cpSync(plugin, copy, { recursive: true });
      await claude("reloaded", r, ["--session-id", r], {
        from: copy,
        say: ["Reply with the one word robin.", "/reload-plugins", "Reply with the one word finch."],
        before: (i) => {
          if (i === 1) appendFileSync(join(copy, "hooks/register.ts"), "\n// reloaded\n");
        },
      });
      await claude("reloaded, again", r, ["-p", "Reply with the one word wren.", "--resume", r]);
    },
    cleared: async () => {
      // Expected: a second run in `others`, with its own lines sent.
      const c = randomUUID();
      await claude("cleared", c, ["--session-id", c], { say: ["Reply with the one word robin.", "/clear", "Reply with the one word finch."] });
    },
    terminal: async () => {
      // A person at a terminal: a `!` command runs, and what it printed was theirs.
      const t = randomUUID();
      await claude("terminal", t, ["--session-id", t], { terminal: ["!echo " + COMMAND_TYPED, "Reply with the one word finch."] });
    },
    commands: async () => {
      // What the person's own commands print, which was said to them and not to the agent.
      const m = randomUUID();
      // `!` runs a command for the person, whose output was theirs: COMMAND_OUTPUT must never be sent.
      await claude("commands", m, ["--session-id", m], {
        say: ["Reply with the one word robin.", "/status", "/no-such-command", "!echo " + COMMAND_TYPED, "Reply with the one word finch."],
      });
    },
    compacted: async () => {
      // Summarized while it's open, and once it's opened again. Expected: both go on.
      const z = randomUUID();
      await claude("compacted", z, ["--session-id", z], { say: ["Reply with the one word robin.", "/compact", "Reply with the one word finch."] });
      await claude("compacted, again", z, ["--resume", z], { say: ["/compact", "Reply with the one word wren."] });
    },
    failed: async () => {
      // A call to Claude that fails: what Claude Code writes of it.
      const x = randomUUID();
      await claude("failed call", x, ["-p", "Reply with the one word robin.", "--session-id", x], { model: "claude-made-up-no-such-model" });
      // Expected: what the first couldn't send goes now.
      await claude("failed call, again", x, ["-p", "Reply with the one word wren.", "--resume", x]);
    },
  };
  const named = process.argv.slice(3);
  for (const n of named) assert.ok(n in cases, `no case named ${n}`);
  for (const [n, run] of Object.entries(cases)) if (named.length === 0 || named.includes(n)) await run();
  assert.ok([...runs.values()].every((r) => !r.text.includes(OURS_SECRET)), "a githost token left the machine");
  for (const r of runs.values()) {
    const p = personal(r.text.split("\n").filter((l) => l !== ""));
    for (const name of ["address", "homeFolder", "commandOutput"]) assert.deepEqual(p[name], [], `${name} left the machine`);
  }
} finally {
  server.closeAllConnections();
  server.close();
  await stub.close();
}
