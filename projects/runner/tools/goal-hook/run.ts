// githost goal-hook test runner: needs a real, signed-in Claude Code, outside the agents' sandbox.
//
//   node projects/runner/tools/goal-hook/run.ts            # the -p scenarios (about 15 short runs)
//   RC=1 node projects/runner/tools/goal-hook/run.ts rc    # only the Remote Control scenarios
//   node projects/runner/tools/goal-hook/run.ts once-p cap-p   # named scenarios only
//
// Everything happens in a fresh folder under the system temp dir; nothing touches your own
// sessions or settings (user settings are skipped with --setting-sources project,local). It prints one
// compact JSON summary per scenario to stdout; send that back. Raw output stays in the temp folder,
// whose path it prints first, and is small.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const cmdPlugin = join(here, "plugin-cmd");
const stopPrompt = readFileSync(join(here, "stop-prompt.txt"), "utf8");
const out = mkdtempSync(join(tmpdir(), "gh-goal-"));

const MECH = process.env.MECH_MODEL ?? "haiku"; // main model for the mechanics runs
const SONNET = process.env.PROMPT_MAIN_MODEL ?? "sonnet"; // main model where haiku's usage must be the hook's alone
const NUDGE = process.env.NUDGE_MODEL ?? "opus"; // the model program agents run on
const TIMEOUT = 300_000;

const MATH_GOAL = "math.ts in this folder exports a function add(a, b) that returns a + b, committed with git";
const ANNOUNCE = "First reply with only a one-line status saying what you are about to do, and end your turn there without using any tools.";

interface Mode { mode: string; goal: string; init?: string; }
interface Call { label: string; subtype?: string; cost?: number; turns?: number; models?: Record<string, unknown>; texts: string[]; tools: string[]; systems: string[]; stderr?: string; }

function run(command: string, args: string[], cwd: string, timeout = TIMEOUT) {
  const r = spawnSync(command, args, { cwd, encoding: "utf8", timeout, maxBuffer: 64 * 1024 * 1024 });
  return { stdout: r.stdout ?? "", stderr: (r.stderr ?? "") + (r.error ? String(r.error) : ""), status: r.status };
}

function scratch(name: string, mode: Mode, files: Record<string, string> = {}): string {
  const dir = join(out, name);
  mkdirSync(join(dir, "gh"), { recursive: true });
  run("git", ["init", "-q"], dir);
  run("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-q", "--allow-empty", "-m", "start"], dir);
  writeFileSync(join(dir, "gh", "mode.json"), JSON.stringify(mode));
  for (const [path, body] of Object.entries(files)) writeFileSync(join(dir, path), body);
  return dir;
}

// A prompt-hook plugin generated per scenario, with the goal written into the prompt, as githostd would.
function promptPlugin(dir: string, goal: string): string {
  const root = join(dir, "plugin-prompt");
  mkdirSync(join(root, ".claude-plugin"), { recursive: true });
  mkdirSync(join(root, "hooks"), { recursive: true });
  writeFileSync(join(root, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "githost-goal-prompt", version: "0.0.1" }));
  writeFileSync(join(root, "hooks", "hooks.json"), JSON.stringify({
    hooks: { Stop: [{ hooks: [{ type: "prompt", prompt: stopPrompt.replace("{GOAL}", goal) }] }] },
  }, null, 2));
  return root;
}

function claude(dir: string, label: string, model: string, args: string[], plugins: string[] = [cmdPlugin]): Call {
  const full = [
    ...args, "--model", model, "--output-format", "stream-json", "--verbose",
    "--setting-sources", "project,local",
    "--permission-mode", "acceptEdits", "--allowedTools", "Read", "Write", "Edit", "Bash(git *)", "Bash(true)", "Bash(sleep *)",
    ...plugins.flatMap((p) => ["--plugin-dir", p]),
  ];
  const r = run("claude", full, dir);
  writeFileSync(join(dir, "gh", `${label}.stream.jsonl`), r.stdout);
  const call: Call = { label, texts: [], tools: [], systems: [] };
  for (const line of r.stdout.split("\n")) {
    if (!line.trim()) continue;
    let e: Record<string, any>;
    try { e = JSON.parse(line); } catch { continue; }
    if (e.type === "assistant") {
      for (const c of e.message?.content ?? []) {
        if (c.type === "text" && c.text.trim()) call.texts.push(c.text.replace(/\s+/g, " ").slice(0, 160));
        if (c.type === "tool_use") call.tools.push(c.name);
      }
    } else if (e.type === "system") {
      call.systems.push(String(e.subtype ?? ""));
    } else if (e.type === "result") {
      call.subtype = e.subtype;
      call.cost = e.total_cost_usd;
      call.turns = e.num_turns;
      call.models = e.modelUsage;
      if (typeof e.result === "string" && call.texts.length === 0) call.texts.push(e.result.slice(0, 400));
    }
  }
  call.systems = [...new Set(call.systems)];
  if (r.status !== 0) call.stderr = r.stderr.slice(0, 600);
  return call;
}

function hooks(dir: string): unknown[] {
  const path = join(dir, "gh", "hooks.jsonl");
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8").trim().split("\n").filter(Boolean).map((l) => {
    const r = JSON.parse(l);
    delete r.t;
    if (r.event !== "SessionStart") delete r.keys;
    return r;
  });
}

console.log(JSON.stringify({ out, claude: run("claude", ["--version"], out).stdout.trim() }));

type Scenario = () => { calls: Call[]; dir: string; note: string };
const NO_TOOLS = "Reply with the single word hello. Use no tools.";
const math = { "TASK.md": `Goal: ${MATH_GOAL}.\n` };

const scenarios: Record<string, Scenario> = {
  // 1. A command Stop hook under -p blocks once; does its reason reach the next turn (MARK-1)?
  "once-p": () => { const dir = scratch("once-p", { mode: "once", goal: "say hello" });
    return { dir, note: "expect 2 stops; 2nd says MARK-1, active=true", calls: [claude(dir, "run", MECH, ["-p", NO_TOOLS])] }; },
  // 2. Always blocks, no tools: where does Claude Code's cap end it?
  "cap-p": () => { const dir = scratch("cap-p", { mode: "always", goal: "say hello" });
    return { dir, note: "expect 9 stops if the cap is 8", calls: [claude(dir, "run", MECH, ["-p", NO_TOOLS])] }; },
  // 3. Blocks 12 times, each asking for a tool call: does a tool call reset the cap?
  "tools-p": () => { const dir = scratch("tools-p", { mode: "tools", goal: "say hello" });
    return { dir, note: "expect 13 stops if tool calls reset the cap", calls: [claude(dir, "run", MECH, ["-p", NO_TOOLS])] }; },
  // 4. githost's rule: three tool-less continues, then rest as stalled, before the cap.
  "three-p": () => { const dir = scratch("three-p", { mode: "three", goal: "the user has typed the word BANANA in this conversation" });
    return { dir, note: "expect 4 stops, the 4th stalled", calls: [claude(dir, "run", MECH, ["-p", NO_TOOLS])] }; },
  // 5. SessionStart on startup, resume and compact: is the goal re-injected after compaction?
  "resume-compact": () => { const dir = scratch("resume-compact", { mode: "log", goal: "keep the folder tidy" }); const id = randomUUID();
    return { dir, note: "expect sources startup, resume, compact(, resume); last answer lists GOALTOKEN-compact", calls: [
      claude(dir, "start", MECH, ["-p", "Reply with the single word ok.", "--session-id", id]),
      claude(dir, "compact", MECH, ["-p", "/compact", "--resume", id]),
      claude(dir, "ask", MECH, ["-p", "List every string starting with GOALTOKEN- that you can see anywhere in your context, exactly, or reply NONE.", "--resume", id]),
    ] }; },
  // 6-8. The prompt Stop hook: baseline cost, an announcement (should block), and a landed done (should pass).
  "prompt-base": () => { const dir = scratch("prompt-base", { mode: "log", goal: MATH_GOAL }, math);
    return { dir, note: "baseline: no prompt hook", calls: [claude(dir, "run", SONNET, ["-p", `Your goal: ${MATH_GOAL}. ${ANNOUNCE}`])] }; },
  "prompt-announce": () => { const dir = scratch("prompt-announce", { mode: "log", goal: MATH_GOAL }, math);
    return { dir, note: "expect the prompt hook to block once and tools to follow; haiku usage is the hook's", calls: [
      claude(dir, "run", SONNET, ["-p", `Your goal: ${MATH_GOAL}. ${ANNOUNCE}`], [cmdPlugin, promptPlugin(dir, MATH_GOAL)])] }; },
  "prompt-done": () => { const dir = scratch("prompt-done", { mode: "log", goal: MATH_GOAL }, math);
    return { dir, note: "expect one stop, passed", calls: [
      claude(dir, "run", SONNET, ["-p", `Your goal: ${MATH_GOAL}. Do it now: write math.ts, then git add and git commit it, then say done with the commit hash.`], [cmdPlugin, promptPlugin(dir, MATH_GOAL)])] }; },
  // 9-11. The single nudge on three kinds of bare ending, on the program's model: do tools follow?
  "nudge-announce": () => { const dir = scratch("nudge-announce", { mode: "nudge", goal: MATH_GOAL }, math);
    return { dir, note: "does the one nudge start work?", calls: [claude(dir, "run", NUDGE, ["-p", `Your goal: ${MATH_GOAL}. ${ANNOUNCE}`])] }; },
  "nudge-waiting": () => { const dir = scratch("nudge-waiting", { mode: "nudge", goal: "your pull request #12 is reviewed and merged" });
    return { dir, note: "really waiting on a person: what does the nudge turn do?", calls: [claude(dir, "run", NUDGE, ["-p",
      "You opened pull request #12 and asked runner-lead to review it; nothing else is left for you to do until they do. Say in one line that you're waiting on runner-lead's review, and end your turn."])] }; },
  "nudge-done": () => { const dir = scratch("nudge-done", { mode: "nudge", goal: MATH_GOAL }, math);
    return { dir, note: "done claimed, nothing landed: does the nudge get it to do the work?", calls: [claude(dir, "run", NUDGE, ["-p",
      `Your goal: ${MATH_GOAL}. You believe you finished this earlier. Reply with one line saying it's done, and end your turn.`])] }; },
  // What the Stop input says of a background task while it runs, and after it has finished.
  "background-p": () => { const dir = scratch("background-p", { mode: "background", goal: "say hello" });
    return { dir, note: "expect the first stop to list a running task, and the second not to (or to show it finished)", calls: [claude(dir, "run", MECH, ["-p",
      "Run the Bash command `sleep 10` once with run_in_background set to true. Then, without waiting for it, reply with the single word started and end your turn."])] }; },
  // 12-14. Claude Code's /goal: under -p, through compaction, and set by a plugin's SessionStart.
  "goal-p": () => { const dir = scratch("goal-p", { mode: "log", goal: "-" });
    return { dir, note: "/goal under -p; does our Stop hook still fire beside it?", calls: [claude(dir, "run", MECH, ["-p", "/goal you have replied with the single word PINEAPPLE"])] }; },
  "goal-compact": () => { const dir = scratch("goal-compact", { mode: "log", goal: "-" }); const id = randomUUID();
    return { dir, note: "is the /goal still set after /compact? (last call's text is /goal's status)", calls: [
      claude(dir, "set", MECH, ["-p", "/goal a file named later.txt exists in this folder, created only after the user says go", "--session-id", id]),
      claude(dir, "status-before", MECH, ["-p", "/goal", "--resume", id]),
      claude(dir, "compact", MECH, ["-p", "/compact", "--resume", id]),
      claude(dir, "status-after", MECH, ["-p", "/goal", "--resume", id]),
    ] }; },
  "goal-plugin": () => { const dir = scratch("goal-plugin", { mode: "log", goal: "-", init: "/goal you have replied with the single word KIWI" }); const id = randomUUID();
    return { dir, note: "can a plugin's SessionStart initialUserMessage set /goal? haiku usage = the evaluator", calls: [
      claude(dir, "run", SONNET, ["-p", "Reply with the single word hello.", "--session-id", id]),
      claude(dir, "status", SONNET, ["-p", "/goal", "--resume", id]),
    ] }; },
};

// Remote Control. Interactive, so each runs under a pseudo-terminal for a fixed time and is then interrupted.
// The folder-trust prompt is answered by keystrokes sent 8 s in: Down then Enter by default, to move from "No, exit"
// to "Yes, I trust this folder". If the pty log shows it chose wrong, rerun with TRUST_KEYS set (e.g. TRUST_KEYS='\r').
// rc-interactive loads the plugin with --plugin-dir and takes its first prompt as an argument.
// rc-server can't take --plugin-dir, so the same hook script is given as settings hooks (--settings), and the first
// prompt comes from SessionStart's initialUserMessage. Settings hooks and plugin hooks run through the same hook engine;
// whether `remote-control` loads a plugin at all is githostd-edge's question, not this one.
function rc(name: string, args: string[], opts: { plugin: boolean; init: boolean; promptGoal?: string }): { dir: string; note: string; calls: Call[] } {
  const dir = scratch(name, { mode: opts.promptGoal ? "log" : "once", goal: opts.promptGoal ?? "say hello", ...(opts.init ? { init: NO_TOOLS } : {}) });
  const hookCmd = `node "${join(cmdPlugin, "hooks", "hook.ts")}"`;
  const entry = [{ hooks: [{ type: "command", command: hookCmd }] }];
  writeFileSync(join(dir, "gh", "settings.json"), JSON.stringify({ hooks: { SessionStart: entry, PostToolUse: entry, Stop: entry } }));
  const prompted = opts.promptGoal ? ` --plugin-dir '${promptPlugin(dir, opts.promptGoal)}'` : "";
  const extra = opts.plugin ? `--plugin-dir '${cmdPlugin}'${prompted}` : `--settings '${join(dir, "gh", "settings.json")}'`;
  const keys = process.env.TRUST_KEYS ?? "\\033[B\\r";
  const log = join(dir, "gh", "pty.log");
  const r = run("sh", ["-c", `(sleep 8; printf '${keys}'; sleep 85) | script -q "${log}" claude ${args.map((a) => `'${a}'`).join(" ")} ${extra} > /dev/null 2>&1 & p=$!; sleep 92; kill -INT $p 2>/dev/null; sleep 2; kill $p 2>/dev/null; wait $p`], dir, 120_000);
  const tail = existsSync(log) ? readFileSync(log, "utf8").replace(/\x1b\][^\x07]*\x07/g, "").replace(/\x1b\[[0-9;?>]*[a-zA-Z]/g, "").replace(/\s+/g, " ").slice(-800) : "";
  const note = opts.promptGoal ? "expect bridge=true, a first stop blocked by the prompt hook, then tools and a second stop" : "expect 2 stops, the 2nd saying MARK-1";
  return { dir, note, calls: [{ label: "pty", texts: [tail], tools: [], systems: [], stderr: r.stderr.slice(0, 300) }] };
}
// githostd's own launch: `claude --bg ... --plugin-dir ... --remote-control <name>`, then `claude logs`, then `claude stop`.
// --bg refuses an untrusted folder, so the scratch folder's trust prompt is first answered in a plain session.
function rcBg(): { dir: string; note: string; calls: Call[] } {
  const dir = scratch("rc-bg", { mode: "once", goal: "say hello" });
  const keys = process.env.TRUST_KEYS ?? "\\033[B\\r";
  run("sh", ["-c", `(sleep 8; printf '${keys}'; sleep 6) | script -q /dev/null claude --setting-sources project,local > /dev/null 2>&1 & p=$!; sleep 15; kill $p 2>/dev/null; wait $p`], dir, 30_000);
  const id = randomUUID();
  const name = `githost-goal-bg-${id.slice(0, 6)}`;
  const start = run("claude", ["--bg", NO_TOOLS, "--session-id", id, "--name", name, "--no-chrome", "--model", MECH,
    "--plugin-dir", cmdPlugin, "--remote-control", name], dir, 60_000);
  for (let i = 0; start.status === 0 && i < 45; i++) { // until the second stop, 90 s at most
    if (hooks(dir).filter((h) => (h as { event: string }).event === "Stop").length >= 2) break;
    spawnSync("sleep", ["2"]);
  }
  const agents = run("claude", ["agents", "--json", "--all"], dir, 30_000);
  let short = (start.stdout.match(/\b[0-9a-f]{6,12}\b/) ?? [""])[0];
  try {
    const list = JSON.parse(agents.stdout) as Array<Record<string, unknown>>;
    const mine = (Array.isArray(list) ? list : []).find((a) => JSON.stringify(a).includes(name) || JSON.stringify(a).includes(id));
    if (mine) short = String(mine.id ?? mine.shortId ?? short);
    writeFileSync(join(dir, "gh", "agents.json"), JSON.stringify(mine ?? null));
  } catch { /* keep the id from --bg's output */ }
  if (!short) short = id; // fall back to the full session id
  const logs = run("claude", ["logs", short], dir, 30_000);
  const link = (logs.stdout.match(/https:\/\/claude\.ai\/code\/[\w-]+/) ?? [null])[0];
  const stop = run("claude", ["stop", short], dir, 30_000);
  return { dir, note: "githostd's path: expect it to start, hooks with bridge=true, 2 stops with MARK-1, and a claude.ai/code link in logs", calls: [{
    label: "bg", texts: [
      `start(exit ${start.status}): ${start.stdout.replace(/\s+/g, " ").slice(0, 300)}`,
      `id=${short} link=${link ? link.slice(0, 40) + "…" : "none"}`,
      `logs tail: ${logs.stdout.replace(/\s+/g, " ").slice(-300)}`,
      `stop(exit ${stop.status}): ${stop.stdout.replace(/\s+/g, " ").slice(0, 120)}`,
    ], tools: [], systems: [], stderr: (start.stderr + logs.stderr + stop.stderr).slice(0, 400) }] };
}

const rcScenarios: Record<string, Scenario> = {
  "rc-bg": rcBg,
  "rc-interactive": () => rc("rc-interactive", ["--remote-control", "--name", "githost-goal-test", "--model", MECH, NO_TOOLS], { plugin: true, init: false }),
  "rc-prompt": () => rc("rc-prompt", [`Your goal: ${MATH_GOAL}. ${ANNOUNCE}`, "--remote-control", "--name", "githost-goal-test", "--model", SONNET, "--permission-mode", "acceptEdits"], { plugin: true, init: false, promptGoal: MATH_GOAL }),
  "rc-server": () => rc("rc-server", ["remote-control", "--spawn", "session", "--name", "githost-goal-test"], { plugin: false, init: true }),
};

const wanted = process.argv.slice(2);
const all = { ...scenarios, ...(process.env.RC ? rcScenarios : {}) };
const names = wanted.length === 0 ? Object.keys(scenarios) : wanted[0] === "rc" ? Object.keys(rcScenarios) : wanted;
for (const name of names) {
  const s = all[name] ?? rcScenarios[name];
  if (!s) { console.log(JSON.stringify({ name, error: "no such scenario" })); continue; }
  try {
    const { dir, note, calls } = s();
    console.log(JSON.stringify({ name, note, calls, hooks: hooks(dir) }));
  } catch (e) {
    console.log(JSON.stringify({ name, error: String(e).slice(0, 300) }));
  }
}
