# Codespaces, landing (parity rows #2 and #3, MECHANISMS §8, rebuild step 6)

Worker: codespaces (platform), from 2026-12-17. Supervisor: platform-head. Step 6 is runner's with platform for
the codespace resource. Runner's lead is away, so all of it is codespaces' for now, written for a returning
runner lead to pick up. Earlier history: `codespaces.md` (plat-codespaces' notebook, journeys 1–5 and secrets).

## Where it stands

- **Landing 1, the devcontainer reader (`platform/codespaces-1`):** typecheck passes, and so do lib's devcontainer
  tests and repo's record and runner-queue tests. Auth's devcontainer tests (test/workerd/claude.test.ts) and the walk
  haven't finished. It goes to platform-head for review when both pass.
- **The agent-container stand-in (`platform/agent-containers-1`):** typechecks, and **has never walked**. Its first walk is
  queued on GitHub (run 50203434699). Local serves are kept for lead's top items while the disk is short.
- **The idle timeout, server side (`platform/codespaces-2`, on landing 1):** RunnerQueue stamps `idle_timeout_minutes` on a
  start, fresh, resume or wake job as githostd takes it (jobs/idle-timeout.ts): 0 under Remote Control, otherwise absent,
  githostd's default. Set at the take because wakes are queued from several places, one of which (boot/cut-ops.ts)
  bypasses JobsOps.enqueue. A caller's own value is dropped. Types pass; its test hasn't finished. githostd-edge lands the
  reading side and wants to walk the two together.
- **The Codespaces REST (row #2):** not started. Waits for platform/agent-life-1 on main (noteHeard). Session migration
  0012 is taken on main, so the old branch's 0012-machine.sql needs the next free number.
- **Walking on GitHub:** away.ts with `docker build -f crates/githostd/Dockerfile -t githost-agent:walk .`, then
  `GITHOST_AGENT_IMAGE=githost-agent:walk node tests/system/walk-devcontainer.ts`. Don't switch branches in a checkout a
  local walk or test is using: it builds from the working tree.

## Landing 1: the devcontainer reader (row #3)

githostd on main applies `spec.devcontainer` (crates/githostd/src/devcontainer.rs), so main had a consumer with no
producer. cs-devcontainer/1 is the producer, and it merges cleanly onto today's main.
- lib `devcontainer.ts`: JSONC read as Codespaces does (paths, named configs, hostRequirements to a size, the
  images githost builds, recovery on a broken file, names githost and Claude Code set dropped). `codespace-machines.ts`
  holds the sizes.
- repo `GET /record/devcontainer` (≤ 3 engine calls, as the starter may read).
- auth's session/prepare calls it once (`withDevcontainer`) before it queues a start, fresh or resume job, and only
  for githost's own container.
- RunnerQueue: `spec.devcontainer`, and `container.sizeAtLeast` raises a container's size and never lowers it.

**Judged against §8:** it's read once per start, never per wake (a codespace keeps its config until it's rebuilt).
It writes nothing: the job carries the result, and githostd keeps it with the folder. Its own rows are 4 R and
0 W at its worst layout (the ref, and one live pack read by each of three engine calls' grants), beside the route's
per-wake floor. apps/repo/test/record.test.ts holds it. It grows with live packs, never with history. The JSON shape was checked field by
field against githostd's `Devcontainer` struct, and they match.

**Kept unchanged.** Nothing in it contradicts the design.

**Not measured yet:** the whole start's rows with a devcontainer. The rows suite's agents are acceptance agents
with no container runner, so serve:system never takes the container path. The route adds one RepoDomain fetch to
a start (its floor plus 4 R with one live pack, 0 W), and §8's start budget is ≤ 20 R / ≤ 10 W *beyond the floor*.

## The plan for rows #2 (the API) and step 6

The old branches (cs-rest/1–2, plat-codespaces/3–4, runner-tunnel/1–3) predate MECHANISMS.md. What they did, and
what changes:

| Old shape | §8 | What gets built |
|---|---|---|
| Codespace state worked out per read: GET /codespace asks the asleep agent's container whether it runs (one subrequest per read) | transitions only | githostd reports `machine: {state, since, idle_timeout_minutes}` on its runner report. RunnerQueue compares it in memory and writes only a change (agent-life's noteHeard, landing 1). `Shutdown`/`Failed` come from ContainerDomain's stop event. Reads take the recorded state. |
| `machineWokenAt` written at the agent on a visit's wake | one start path | A codespace start is the machine's ordinary start (an `open` job, as main's wake already is). Nothing extra is recorded. |
| `machineSize`, `machineLoginOf`, `machineRepo` on SessionListed at the owner | list ≤ 30 R, 0 W | Keep them: the list must be read at the owner without fan-out. They're written when a start changes them, not per report. |
| Tunnel tokens signed, not stored | Dev Tunnels' `ght1.` format (argued departure) | Kept. |
| russh vendored for githostd's `/tunnel` | — | To judge: why it's vendored and not a crates.io dependency (runner-tunnel/1). |
| githostd's 120 s idle sweep; ContainerDomain's 60 s check writing a record | githost sets the idle timeout, githostd decides, no heartbeat rows | A later landing in step 6. It touches agent-life's area (githostd's report, the session life), so it waits for agent-life-1. |

Landing order: (1) the reader; (2) the REST resource over the recorded state, built on agent-life-1's report
comparison; (3) Dev Tunnels and ssh/cp; (4) the idle timeout and ContainerDomain's heartbeat removed.

## The agent-container stand-in

- `GITHOST_AGENT_CONTAINERS=1` on serve:system makes ContainerDomain build a stand-in Container
  (apps/engine/src/agent-container-stand-in.ts) wherever the platform binds none. The stand-in drives
  scripts/agent-container-host.ts on loopback, which `docker run`s a githost-agent image (default `githost-agent:main`,
  already on disk) with the start's real environment. The checkout's Linux githostd (scripts/agent-githostd.ts, built in
  githost-agent:box with the shared `gd-target` and `gd-cargo` volumes) and plugin are mounted over the image's.
- The container's calls to `gateway.internal` and the login door come back to the host, then to the engine's
  `AgentContainerDoor` (a direct socket, behind a secret), then to ContainerDomain, which answers them with the Fetcher it
  intercepted for that host, as the platform's intercept does. The machine door's port is proxied, WebSockets included.
- Not covered: HTTPS key intercepts and instance sizes. `running` is what the object last heard, refreshed on wake.
- Containers are named `githost-ac-*`, and the host removes them and their volumes when it stops.
- Its users: agent-life (step 5 walks), runner's githostd-edge (who writes the fake `claude` against the
  `GITHOST_AGENT_CLAUDE` mount) and cold-start.

## The API over recorded transitions (`platform/codespaces-3`)

Built 2026-12-17 on codespaces-1 and -2. It brings the old branches' REST and tunnel tokens onto today's main, with the
machine's state recorded instead of asked for.

- **Who says what.** RunnerQueue's machine-ops.ts: a boot's ask says `Starting`, a githostd's report says `Available`
  (or what its `machine` field says), `POST /ended` says `Shutdown`, or `Failed` when nobody asked for the end. It
  compares with what it last told, held in memory, so an unchanged report reads and writes nothing for this.
- **Send first, then record.** One queue send and one row at the runner per transition. Only a failed send is queued
  for retry. The outbox wasn't used: its rows are sessions' moves, and a machine can change with no session moving.
- **Order is by time.** The Account drops a word older than the one it keeps. The time is the RunnerQueue's, since a
  container's clock can be off; githostd's own `since` isn't read.
- **The owner's list.** SessionListed is gone from main, so the machine's columns are on OwnedAgent (agents v11), with a
  partial index that changes only when an agent gains or loses a machine. `total_count` is counted only when the first
  page doesn't hold the whole list.
- **Removed:** the engine's `/machine/state`, and `machineWokenAt`. Nothing asks a container on a read.
- **`idle_timeout_minutes`** was a fixed 10. It's now what githostd says, and null until it does or when the machine
  never shuts for idleness.

Passed: the REST package's typecheck and codespaces and tunnels tests (14), the engine's container-life and machine-door
tests (38). Waiting in the turn queue: the runner queue's and the Account's Workers tests. Not yet done: rows per
transition and per list measured against §8, a migration tried on a copy, a walk with `gh codespace`.

Assumed, not checked: that a report can't arrive after the engine's word that its container is gone. One that did would
leave the codespace saying `Available` until its next start.

## The walk of landing 1

- First try, on GitHub: the script named its goal in a way start_agent refuses, so no agent started. The script now makes
  an issue and names that.
- Landing 1 is off the train until a walk passes. A second GitHub run and a local one are under way.

## Seams agreed

- **agent-life (2026-12-17):** doesn't touch tellPrepare or the job shape. Codespace transitions ride
  RunnerQueue.Report as `machine?: {state: "Starting"|"Available"|"ShuttingDown", since, idle_timeout_minutes}`,
  compared in noteHeard. agent-life's typed session fields go on the session entries, so the two don't clash.
- **runner-lead (runner's lead, back 2026-12-17):** githostd's idle decision and its `machine` reports are runner's
  (githostd-edge). The server side is codespaces': noting `machine`, how githost sets the timeout, and ContainerDomain's
  60 s check. Snapshots (#6) are runner's.
- **agent-life:** compare `since` only together with the state. A write happens only when (state, idle_timeout_minutes)
  changes.
- **Audit rows:** parity-audit records outcomes. Tell it the row, SHA and outcome.

## Assumed, not checked

- That the rows suite can't exercise a container start locally. If serve:system can stand a container runner in,
  the whole start can be measured.
- That ContainerDomain's stop event (`onStop`) arrives reliably enough to mark `Shutdown`/`Failed` with no heartbeat
  (MECHANISMS "rests on").
