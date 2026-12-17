# Codespaces, landing (parity rows #2 and #3, MECHANISMS §8, rebuild step 6)

Worker: codespaces (platform), from 2026-12-17. Supervisor: platform-head. Step 6 is runner's with platform for
the codespace resource. Runner's lead is away, so all of it is codespaces' for now, written for a returning
runner lead to pick up. Earlier history: `codespaces.md` (plat-codespaces' notebook, journeys 1–5 and secrets).

## Where it stands

- **Landing 1, `platform/codespaces-1` (githost):** cs-devcontainer/1 merged onto main. Pushed, **not yet tested.**
  The machine's disk filled (2026-12-17), so pnpm install and tests are held until there's space.
- Landings 2 and 3 are planned below and not started.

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
It writes nothing: the job carries the result, and githostd keeps it with the folder. Its own rows are ≤ 2 R and
0 W beside the route's per-wake floor, held in apps/repo/test/record.test.ts. The JSON shape was checked field by
field against githostd's `Devcontainer` struct, and they match.

**Kept unchanged.** Nothing in it contradicts the design.

**Not measured yet:** the whole start's rows with a devcontainer. The rows suite's agents are acceptance agents
with no container runner, so serve:system never takes the container path. The route adds one RepoDomain fetch to
a start (its floor plus ≤ 2 R, 0 W), and §8's start budget is ≤ 20 R / ≤ 10 W *beyond the floor*.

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

## Seams agreed

- **agent-life (2026-12-17):** doesn't touch tellPrepare or the job shape. Codespace transitions ride
  RunnerQueue.Report as `machine?: {state: "Starting"|"Available"|"ShuttingDown", since, idle_timeout_minutes}`,
  compared in noteHeard. agent-life's typed session fields go on the session entries, so the two don't clash.
- **Audit rows:** parity-audit records outcomes. Tell it the row, SHA and outcome.

## Assumed, not checked

- That the rows suite can't exercise a container start locally. If serve:system can stand a container runner in,
  the whole start can be measured.
- That ContainerDomain's stop event (`onStop`) arrives reliably enough to mark `Shutdown`/`Failed` with no heartbeat
  (MECHANISMS "rests on").
