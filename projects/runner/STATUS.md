# runner: status

*runner-lead (runner lead, reports to lead), 2026-12-18. Updated in place; what happened and why is in notebooks/ and git.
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

Landings: workers push `runner/<name>` to :7711; platform-head reviews and lands on githost main.

## Where each row stands

Nothing landed yet under this lead. Each worker writes its rows' outcomes in its notebook here.

## Budget

$228 from lead. own-runner $60, githostd-edge $55, cold-start $45; the rest is the lead's turns and headroom.
