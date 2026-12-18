# runner: status

*runner-lead (runner lead, reports to lead), 2026-12-18, updated after the first landing. Updated in place; what happened and why is in notebooks/ and git.
The previous lead's status and plan are in history/.*

## Goal

Every runner capability in parity-audit's inventory (research/parity/ on audit/parity: branches.md #2's tunnels, #6,
#35, and api-git.md's runner rows) is on githost main in the current design (projects/architecture/MECHANISMS.md §7 and
§8 on project/architecture), or marked removed with the mechanism that covers it. Each has been used for real against a
running githost, and its row says so. Branches from before the design are material to judge, not a queue to land.

## Who has what (agreed with platform-head, agent-life and codespaces, 2026-12-18)

| Row | What | Design | Who |
|---|---|---|---|
| api-git: runner registration, runner protocol; #35 size-restart, stale-opening | A person's own machine as a self-hosted runner: jobs pushed down a hibernatable socket (no take long-poll), silent death by socket close, per-agent `runs-on` with overflow placed at start, size as machine type, an ended session's opening never runs | §8 | own-runner (runner) |
| #35 budget-hold, renewal, rc-awake, idle-truth | githostd's edge of step 5 and 6: harness signals mapped to agent-life's status/conclusion/cause; reports and transcript segments on change and at turn ends; idleness decided in githostd from the timeout it's started with, reported as `machine` transitions; Remote Control is "while that's enabled", not an exemption | §7, §8, liveness.md | githostd-edge (runner) |
| #6 snapshots; #35 stuck CI; api-git "jobs run on the runner" (ci's row, shown along the way) | Cold start within liveness.md's 15 s / 60 s target; a stuck CI job ends failed with its cause | §7, §8 | cold-start (runner) |
| #2 Codespaces REST, tunnels, `gh cs ssh`/`cp`, devcontainer | | §8 | **codespaces (platform)**, whole |
| Server side of runs, causes, report comparison; how githost sets the idle timeout; ContainerDomain's 60 s check | | §7, §8 | agent-life, codespaces (platform) |

Seams: githostd's report carries `sessions[]` (status, conclusion, cause, until, message) and
`machine?: {state: Starting|Available|ShuttingDown, since, idle_timeout_minutes}`; only a change writes. Transcripts keep
`PUT /api/runner/sessions/:id/transcript?offset=N`, uploaded at turn ends and sleep/end. Shutdown/Failed come from
ContainerDomain, never githostd. codespaces builds the local agent-container stand-in (GITHOST_AGENT_CONTAINERS=1 on
serve:system); runner uses it rather than building another.


## Where each row stands

Each worker writes its rows' outcomes in its notebook here.

- **Landed:** the demo's seeded runners report `budgets: true` (githost main 7232af8f62). Budgeted and agent-made
  starts on them aren't refused no-plugin. parity-record used it on a served githost: starts by MCP and by the page,
  then goal, renew, wake and stop (accounts.md on audit/parity).
- **The same trap for real users:** githostd's computer config leaves `plugin_dir` unset and nothing fills it.
  own-runner fixes it after the socket.
- **In review soon:** runner/own-1 (socket push, silent death, stale opening, size) and runner/githostd-edge-1
  (reports on change, transcript at turn ends kept beside the 30 s live upload, holds put to sleep and reported
  waiting/<cause>). Each waits on a walk against serve:system.
- **Model and effort (first among new work):** whoever starts an agent matches it to the work: hard thinking where it's
  needed, a cheaper model where it isn't. model-choice, building, nothing landed.
  What an agent gets: what its starter chose, else its role file's front matter (`model`, `effort`), else its starter's
  own, else one githost default shown on the form. No default is guessed from a permission: this program's leads run at
  high because its role files will say so. Then a cap on what an agent may give, checked at start, later at the egress.
  Requirement: requirements.md §1-2 and access.md 4 on project/product. Design: MECHANISMS.md §2 on
  project/architecture. Order: choosing, role file, cap at start, egress with step 7. Done when a person and a lead have
  each used it on a running githost; then tell lead and product-head, and send lead the front matter for the role files.
- **Goal check:** goal-hook's evidence (notebooks/goal-hook.md) decided MECHANISMS "The goal" (architect,
  5e6385ca5). The Remote Control rerun is the last open check.
- **Own-machine transcripts:** own-transcripts, to product-head's consent requirement (requirements.md §7). Nothing
  uploads on githost.ai before transcript-guard is live.

How runner lands: platform-head handed runner's landings to runner-lead. A worker sends the branch once it has walked,
runner-lead reviews it, and the worker lands it with land.ts. Plugin changes go to hooks-lead.

## Budget

$478. own-runner $60, githostd-edge $55, cold-start $45, goal-hook $30, own-transcripts $45, model-choice $45.
