// githost goal-hook test: one command hook for Stop, SessionStart and PostToolUse.
// It reads its scenario from <project dir>/gh/mode.json and appends what it saw to <project dir>/gh/hooks.jsonl.
// Nothing here calls a model or the network.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Mode = "log" | "background" | "once" | "always" | "tools" | "three" | "nudge";
interface Config { mode: Mode; goal: string; init?: string; }
interface State { stops: number; blocks: number; toolsSinceStop: number; toolless: number; }

const input = JSON.parse(readFileSync(0, "utf8") || "{}") as Record<string, unknown>;
const dir = join(process.env.CLAUDE_PROJECT_DIR ?? String(input.cwd ?? "."), "gh");
mkdirSync(dir, { recursive: true });
const configPath = join(dir, "mode.json");
const config: Config = existsSync(configPath)
  ? (JSON.parse(readFileSync(configPath, "utf8")) as Config)
  : { mode: "log", goal: "(no goal configured)" };
const statePath = join(dir, "state.json");
const state: State = existsSync(statePath)
  ? (JSON.parse(readFileSync(statePath, "utf8")) as State)
  : { stops: 0, blocks: 0, toolsSinceStop: 0, toolless: 0 };

const event = String(input.hook_event_name ?? "");
const head = (value: unknown): string => String(value ?? "").replace(/\s+/g, " ").slice(0, 100);
const record: Record<string, unknown> = {
  t: new Date().toISOString(),
  event,
  bridge: Boolean(process.env.CLAUDE_CODE_BRIDGE_SESSION_ID),
  keys: Object.keys(input).sort().join(","),
};

let out: Record<string, unknown> | null = null;

if (event === "PostToolUse") {
  state.toolsSinceStop += 1;
  record.tool = input.tool_name;
} else if (event === "SessionStart") {
  record.source = input.source;
  const hookSpecificOutput: Record<string, unknown> = {
    hookEventName: "SessionStart",
    additionalContext: `githost goal (token GOALTOKEN-${String(input.source)}): ${config.goal}`,
  };
  if (config.init && input.source === "startup") hookSpecificOutput.initialUserMessage = config.init;
  out = { hookSpecificOutput };
} else if (event === "Stop") {
  state.stops += 1;
  record.stop = state.stops;
  record.active = input.stop_hook_active;
  record.said = head(input.last_assistant_message);
  record.toolsSinceStop = state.toolsSinceStop;
  record.background = input.background_tasks ?? "absent";
  const tooled = state.toolsSinceStop > 0;
  state.toolsSinceStop = 0;
  let reason: string | null = null;
  switch (config.mode) {
    case "once":
      if (state.blocks === 0) reason = "githost check: before you stop, reply with exactly MARK-1 on its own line, then stop.";
      break;
    case "always":
      reason = `githost check ${state.blocks + 1}: say NEXT-${state.blocks + 1}, use no tools, then stop.`;
      break;
    case "tools":
      if (state.blocks < 12) reason = `githost check ${state.blocks + 1}: run the Bash command \`true\` once, then stop.`;
      break;
    case "three":
      // githost's rule: three continues in a row with no tool use, and it rests as stalled.
      state.toolless = tooled ? 0 : state.blocks > 0 ? state.toolless + 1 : 0;
      record.toolless = state.toolless;
      if (state.toolless >= 3) record.stalled = true;
      else reason = `Your goal: ${config.goal}. Keep going, or ask whoever you're waiting on.`;
      break;
    case "nudge":
      // One nudge whatever was said, since a wasted one costs a turn; then rest as idle on its goal.
      if (state.blocks === 0) {
        reason = `Your goal: ${config.goal}. You said: "${head(input.last_assistant_message)}". Keep going, or ask whoever you're waiting on.`;
      } else record.idle = true;
      break;
    case "background":
      // The first stop comes while a 10 s task runs. Holding the hook 15 s lets it finish before the second.
      if (state.blocks === 0) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 15_000);
        reason = "githost check: reply with the single word ok, use no tools, then stop.";
      }
      break;
    case "log":
      break;
  }
  if (reason) {
    state.blocks += 1;
    record.blocked = reason.slice(0, 60);
    out = { decision: "block", reason };
  }
}

appendFileSync(join(dir, "hooks.jsonl"), JSON.stringify(record) + "\n");
writeFileSync(statePath, JSON.stringify(state));
if (out) process.stdout.write(JSON.stringify(out));
