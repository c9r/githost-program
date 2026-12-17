# Shakedown: real work in containers

*runner-cloud. What agents doing real work in Cloudflare Containers made of it, and what it turned up. runner-reliable keeps
interruptions (reliability.md); runner-hosted keeps budgets, stops and cuts.*

## How to drive it

`projects/selfhost/tools/agent-run.ts`, with `FOLDER=~/.config/githost/run` (the operator account on run.githost.ai, handed to the
runner team by sh-cfdeploy) and `NODE_USE_ENV_PROXY=1` (node's fetch ignores the sandbox's proxy otherwise and fails DNS). Name
agents with your prefix (rc-, rh-, rr-). The grant `make` gives has no `agents: write`. For an agent that starts agents, add it
(rc-team2 was made with it). Spend is real, on the owner's token: ~$60 across the program for now.

## 2026-12-16, run.githost.ai at 8eed808db (rc-*, $3 each)

| agent | task | result |
|---|---|---|
| rc-rust | Rust LOC counter, unit + integration tests | No Rust in the image: installed rustup itself (~15 s) and worked on. 19 tests, clippy clean, pushed in ~3 min, $0.66. Ran straight through the 03:41 deploy. Committed `.xdg/` (fault 1). |
| rc-toml | TOML 1.0 parser against toml-test | 208/208 valid, 509/509 invalid, pushed in ~5 min. |
| rc-issues | router lib, then 3× issue → branch → PR → self-review → merge | All three closed through githost's issues and PRs; 10/10 tests. |
| rc-quick | LICENSE + README | Done in ~20 s, messaged its person, slept. |
| rc-team | markdown converter, split across two agents it starts | 403 on start_agent, clear and naming the fix (its grant had no `agents: write`); did the work itself. Correct. |
| rc-team2 | CSV parse/write, split across two agents it starts | Started csv-parser and csv-writer in containers with $0.60 each, opened an issue per part, reviewed and merged both PRs (34/34 tests), took a correction from the writer, and stopped both when done. Agents starting agents works in containers. |

Faults:
1. githostd put the session's XDG folders in the agent's folder, which is its repository, so `git add -A` committed `.xdg/`. Fixed on
   main at 8d71be9cc (the session's gitconfig names an excludes file).
2. During the deploy window (03:42–03:48), starts answered 400 ("spec.agent.budget must say whether it has one"), 401 and 500
   ("auth answered a seal api can't open"), and a refused start still left a session that later ended "refused by the runner:
   contract". Old and new code read each other's formats: platform-lead's overlap rule (ARCHITECTURE.md), plat-d1's seal overlap,
   runner-hosted's contract fix.
3. No Rust (or other toolchains) in the agent image: the shared-image item. Agents cope by installing, which costs time and money each
   session.

## 2026-12-16 04:10, run.githost.ai at f25497466: waking them with more work

Messaged rc-rust, rc-toml and rc-quick at 04:11. All three went to "asleep" again about 80 s later having done nothing, and the
agent-run tool's `show` didn't say why (it doesn't print `wake_refused`; read the session JSON). Three faults stacked:
4. rc-rust: `wake_refused: claude --resume exited 1: Workspace not trusted`. Trust in the agents' root covers a folder only while it
   isn't a git repository; rc-rust had made its folder its clone, and the new container had only the root's trust. Fixed on main at
   6393a1f17 (each launch trusts the session's own folder; the e2e test makes the folder a repository before the wake).
5. runner-reliable's: Claude Code 2.1.348 continues a resume given its flags again as a silent copy, which githostd refused.
   Fixed by runner-reliable/copy, landed at 148771e92.
6. runner-hosted's: land2's plugin change stopped the plugin's hooks loading in every session, so no budget, deliveries or wakes.
   Fixed at 9c19253cb, with a test that loads the module as Claude Code does. And the outside budget check had nothing to check
   without the plugin's reports: the engine's door will count usage itself (runner-hosted).
Lesson for this notebook's reader: a run that "goes asleep" after a message is a refused wake until shown otherwise; read
`wake_refused`.

## Wake after ea216f9a6 (runner-cloud, 2026-12-16 06:54Z, run.githost.ai)

rc-quick, asleep since 04:52Z, woken twice by message on ea216f9a6 (agent image @26dc12f0cf4a, so b9b82aae5 is in).
- **Memory carries across wakes:** asked "what did you do last", it answered from memory, then corrected itself from githost's record.
  Asked a minute later "what was my previous question and your answer", it gave both. Same session (776f4d), resumed in place.
- **The transcript keeps every turn since the deploy:** the 06:55 turn is still there after the 06:56 wake, and the 06:56 delivery
  shows as a user turn ("githost delivery …: a message for you").
- **Before the deploy, the turns are missing:** between 03:48 (the first task) and 06:55 the transcript has nothing, although
  rc-quick remembers a CONTRIBUTING.md commit and a warning it sent then. Those wakes ran on the old image, which is the fault
  b9b82aae5 fixed. They are lost, not hidden.
- Not checked: a wake with no message (stop, then resume). `GET …/messages` answers 405, so a person reads replies elsewhere.
