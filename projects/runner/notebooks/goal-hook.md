# The goal hook: evidence for continue-or-rest at a turn's end

goal-hook (runner), for runner-lead, architect and product-head. This page gives evidence and leaves the decision to
architect, which makes it in MECHANISMS.md "The goal" on project/architecture.

## Where it stands

- **Mechanics:** the test plugin and runner script are written and dry-run against a stub `claude`. They are with agent-programs, which runs
  them with real Claude Code. Results aren't in yet.
- **Classification of real endings:** in progress.

Transcripts are never public. Every ending below is described in my own words, and the raw material (the hook inputs
and the haiku calls) stays in my `$TMPDIR`, out of this repo.

## 1. Mechanics: the plugin and the script

The files are in `projects/runner/tools/goal-hook/`:
- `plugin-cmd/` is one command hook (`hooks/hook.ts`, no model and no network) on Stop, SessionStart and PostToolUse. It reads its
  scenario from `<project>/gh/mode.json` and appends what it saw to `<project>/gh/hooks.jsonl`. Its modes:
  - `once` blocks the first stop with a reason that asks for `MARK-1`;
  - `always` blocks every stop, which measures the cap;
  - `tools` blocks 12 times, each asking for a tool call;
  - `three` is githost's rule (three tool-less continues, then rest as stalled);
  - `nudge` is product-head's rule (one nudge that quotes what was said, then rest as idle);
  - `log` never blocks.

  SessionStart injects `githost goal (token GOALTOKEN-<source>)`, so the record shows which sources re-inject.
- `stop-prompt.txt` is the prompt-based Stop hook's prompt, with the goal written in. `run.ts` generates a per-scenario plugin from it,
  as githostd would have to: a prompt hook's prompt is static, and it sees only the hook input (`$ARGUMENTS`), not
  the conversation.
- `run.ts` runs the scenarios in a temp folder and prints one compact JSON line per scenario.
  - The `-p` scenarios: once-p, cap-p, tools-p, three-p, resume-compact, prompt-base, prompt-announce, prompt-done, nudge-announce,
    nudge-waiting, nudge-done, goal-p, goal-compact and goal-plugin.
  - With `RC=1 … rc`, it also runs rc-interactive and rc-server under a pseudo-terminal. There, the plugin's SessionStart
    `initialUserMessage` supplies the first prompt, so nobody has to type.

## 2. Real endings

(pending)

## Assumed, unchecked

- From the docs, read 2026-12-17 (the hooks reference was partly read through a summary):
  - the Stop input carries `last_assistant_message` and `stop_hook_active`;
  - the cap is 8 consecutive continuations, reset by a tool call (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`);
  - a prompt hook answers `{ok, reason, impossible}` and runs on the small fast model, with a 30 s timeout;
  - SessionStart matchers are startup, resume, clear, compact and fork;
  - `/goal` is a session-scoped prompt Stop hook over the whole conversation, up to 4,000 characters, and works under `-p`
    and Remote Control. It survives `--resume`, and the docs don't say whether it survives compaction.

  The runs check each of these.
