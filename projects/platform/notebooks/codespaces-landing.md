# Codespaces, landing (parity rows #2 and #3, MECHANISMS §8, rebuild step 6)

Worker: codespaces (platform), from 2026-12-17. Supervisor: platform-head. Step 6 is runner's with platform for
the codespace resource. Runner's lead is away, so all of it is codespaces' for now, written for a returning
runner lead to pick up. Earlier history: `codespaces.md` (plat-codespaces' notebook, journeys 1–5 and secrets).

## Where it stands

Five branches on githost, each holding only its own change. Nothing has landed yet.

| Branch | What it is | Passed | Still to pass |
|---|---|---|---|
| `devcontainer-on-start` (on main e431048e63) | Landing 1, row #3: the devcontainer reader | on the older base: typechecks, its tests and the walk | the same again on this main; then it lands |
| `agent-container-stand-in` (on landing 1) | Runs an agent's container under Docker for walks, and the walk script | the walk, end to end | the same rerun |
| `remote-control-stays-up` (on main) | The idle timeout set as a job is taken: never shut down for idleness under Remote Control | repo's typecheck and runner-queue tests | lands together with githostd-edge's side, after one walk of both ends: the machine stays up while idle, and stops once its session ends or its agent is stopped, so "never" can't leave one running and billing |
| `codespaces-rest` (on landing 1's older base) | Row #2: the API, the recorded state and tunnel tokens | REST 14 tests; engine 38; repo's runner-queue 88; api's routes 658; auth's codespace tests but for the row limit since changed | auth's other suites after the row change; a walk with `gh codespace` |
| `codespace-ssh` (on `codespaces-rest`) | githostd's tunnel for `gh codespace ssh` and `cp` | compiles; githostd's tunnel and machine door tests | a walk with `gh codespace ssh` and `cp` |

- **Rebasing `codespaces-rest`:** take out its copy of the idle timeout commit, which lands by its own branch.
- **Rows of a transition at the Account:** 6 read, 4 written, the telling of the owner's list included. §8 says 5 and 4; 6 is
  accepted, and MECHANISMS.md §8's number changes with the landing. The queue's insert is 3 and 3; the rest is one read of
  SessionState and one update, which counts 2 read. It was 10 and 5: the state and the list's mark were separate updates,
  and ensureState tried an insert before every read.
- **Before landing:** rebase onto main once the train is on it. On `codespaces-rest`, run `scripts/parity-repoint.ts` and
  reword the idle timeout's commit message; on `codespace-ssh`, reword the first commit's.
- **The idle timeout:** RunnerQueue stamps `idle_timeout_minutes` on a start, fresh, resume or wake job as githostd takes it
  (jobs/idle-timeout.ts): 0 under Remote Control, otherwise absent, githostd's default. Set at the take because wakes are
  queued from several places, one of which (boot/cut-ops.ts) bypasses JobsOps.enqueue. A caller's own value is dropped.
- **Walking locally:** build `githost-agent:walk` from crates/githostd/Dockerfile, then
  `GITHOST_AGENT_IMAGE=githost-agent:walk node tests/system/walk-devcontainer.ts`, in a turn. Don't switch branches in a
  checkout that a walk or test is using: it builds from the working tree.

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

## The API over recorded transitions (`codespaces-rest`)

Built 2026-12-17 on landing 1. It brings the old branches' REST and tunnel tokens onto today's main, with the
machine's state recorded instead of asked for.

- **Who says what.** RunnerQueue's machine-ops.ts: a boot's ask says `Starting`, a githostd's report says `Available`
  (or what its `machine` field says), `POST /ended` says `Shutdown`, or `Failed` when nobody asked for the end. It
  compares with what it last told, held in memory, so an unchanged report reads and writes nothing for this.
- **Send first, then record.** One queue send and one row at the runner per transition. Only a failed send is queued
  for retry. The outbox wasn't used: its rows are sessions' moves, and a machine can change with no session moving.
- **Order is by time.** The Account drops a word older than the one it keeps. The time is the RunnerQueue's, since a
  container's clock can be off; githostd's own `since` isn't read.
- **The owner's list.** SessionListed is gone from main, so the machine's columns are on OwnedAgent (agents v12), with a
  partial index that changes only when an agent gains or loses a machine. `total_count` is counted only when the first
  page doesn't hold the whole list.
- **Removed:** the engine's `/machine/state`, and `machineWokenAt`. Nothing asks a container on a read.
- **`idle_timeout_minutes`** was a fixed 10. It's now what githostd says, and null until it does or when the machine
  never shuts for idleness.

Migrations: auth's agents 0012 and session 0014, the runner queue's 0009. Each was tried on an in-memory copy filled with
rows, before auth's two were renumbered: every row was kept, the new columns were null, and the list read by its index.
None was tried on a copy of githost.ai's data.

Assumed, not checked: that a report can't arrive after the engine's word that its container is gone. One that did would
leave the codespace saying `Available` until its next start.

## The walk of landing 1

- First try, on GitHub: the script named its goal in a way start_agent refuses, so no agent started. The script now makes
  an issue and names that.
- Second try, on GitHub (run 50208824106): start_agent answered `state: starting`, but the machine door answered 409
  `not-running` and the container host never logged a container, so the boot never reached Docker. Why isn't known: the
  script kept no serve log. It now prints the last 200 lines when a walk fails.
- Why no boot reached Docker (found by cold-start): the stand-in's host made its scratch folder, then deleted it while
  clearing up before it listened, so every start failed writing the container's environment. Fixed. The host also logs a
  failed call now, and removes only its own checkout's containers, where before it removed every walk's on the machine.
- Third try, on GitHub (run 50412599805): the container started and githostd took the job, then its clone of the repository
  was refused within a second, so the devcontainer wasn't applied. Why isn't known yet. githostd keeps reasons out of its
  output, which counts as published, and in `~/.githostd/records.jsonl`; a failed walk now copies that file and the
  creation log out of the container. Not the cause: githostd's git allows plain `http`.
- Why the clone was refused: git answered 404. The walk gave its agent a grant, which only bounds it, and no role on the
  repository, which an agent a person makes needs (githost's docs/using/agents.md). The walk now gives it one.
- Fifth try, on GitHub (run 50417260872): **passed.** A real container, the clone, the config applied, and the file its
  postCreateCommand wrote read back through the machine page. On main fda2bceae0; it runs again on the rebased branch.

## After these landings

- **The common devcontainers bases** (proposal/runner-box/devcontainers): taken on here. It builds and pins five images.
  Nothing on it picks one at a start, and `devcontainer.ts` has an empty table waiting for them.
- **Snapshots** (proposal/runner-kit/codespace-snapshot): the next start restores a container already set up. Worth it only
  if it makes a start noticeably faster, so measure first. Who builds it is to settle with runner-lead.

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

## Whose devcontainer.json is applied (2026-12-18)

Decided in access-set's review, before landing. The file's commands run as the agent before the agent has read
anything. githostd clears their environment, but nothing found runs them as another user, so they're assumed to reach
the agent's login, and through it the rest of its owner's work.

- **Applied only where the agent's owner owns the repository and it isn't a fork.** Elsewhere none of it is applied
  (commands, environment, features, size, image), and the creation log says why. The rule is `devcontainerFor` in
  githost's `record-devcontainer.ts`.
- **A write role isn't enough.** A role here takes effect when an owner gives it, with nothing to accept, so it doesn't
  show that its holder trusts the repository.
- **A fork's files are its parent's,** whoever made the fork. `parent_id` is set when the fork is made, and nothing found
  clears it. Mirrors only push outward, so they bring nothing in.
- **The agent must be able to read the repository itself,** as well as whoever started it.
- **It rests on** there being no way to hand someone a repository. A transfer has to need the new owner's acceptance.
- **Left out that shouldn't have to be:** a person's agent in their organization's repository, and a fork of the owner's
  own. Piece 4 is the answer.
- **Walked on GitHub (run 50434265884):** applied in the owner's repository; withheld in an organization's the owner can
  write to, with the log saying so and nothing from the file running. The fork case is a test, not a walk.

## Piece 4: approving a repository once (not started)

Agreed with access-set and platform-head. Kept on the person's own account, one per repository, by the repository's id,
so a new repository under an old name isn't trusted. Given and withdrawn only by the person signed in: never by an agent,
nor with a token an agent could hold. It says "run this repository's commands" and nothing about access, so it needs no
access tables. Read first how GitHub treats a codespace's trusted repositories. What would change the place: an
organization wanting to approve its own repository for everyone's agents. access-set reads the branch.

## The machines list moves to the home Tenant (2026-12-18)

`codespaces-rest` kept each machine on the owner's `OwnedAgent` row. An agent's state for lists is now its home Tenant's
listing row, and no field goes back on the old one. Agreed with agents-routes, whose listing it is:

- **`account/machine`,** an event on the agent's stream, sent only when something in it changes: size, whose Claude login
  it runs on, state, since, idle timeout, and the repository's **id**. Null when there's no machine.
- **Not the row's `goal` for the repository:** a goal can be plain words, goes when it's cleared while the machine stays,
  and is withheld from those who can't read that repository, which a filter on it would give away.
- **Aspect `listing-machine`,** from version 1, with a partial index that has the repository in it, so "codespaces in this
  repository" is one range and its pages are full. It doesn't move `changed_at`.
- **Whose login** is kept as an id, and answered only as whether the reader may open it.
- **Agents that already have a machine** say nothing until it changes: `POST /session/retell` sends it too, and a
  migration in auth's `agents` asks again, as 0015 does.
- **REST's `machine: null`** placeholder in `packages/rest/src/agents.ts` is filled from it.
- A person's agents are in that person's Tenant and an organization's in its own, so a list is one call an owner;
  `homeStatuses` in `packages/rest/src/home.ts` reads several owners in a fixed number of calls.
- The session's and the RunnerQueue's columns become aspects of their own too. Rows per transition are to measure again.

## The idle timeout under Remote Control

`remote-control-stays-up` was walked together with githostd's side (run 50423318088): without Remote Control the container
was gone after 25 s idle; with it, still up after 150 s at timeout 0, and gone within 26 s of a stop or of its process
dying. Not shown: the Claude app reaching an idle agent, which needs a real login. githostd's side is on main at
e383332ad5, so this one can land.

## Landed (2026-12-18)

On githost main at 138f0ffa59: the devcontainer read (9987328c86) and the idle rule under Remote Control (ef431ac124),
whose timeout goes on each job as it's handed, over HTTP or down a computer's socket. Neither has been used on
githost.ai, and no session is started there just to prove one: row 3 is confirmed the first time an agent with a
devcontainer.json starts there for its own work.

## Reading githostd's machine moves (for #471, and githost/githost#238)

Agreed with githostd-edge, as githostd means them:
- githostd reports `ShuttingDown` only when it goes for idleness, never when it's killed or signaled (a deploy, a
  crash). So a container's stop after a `ShuttingDown` is an idle shutdown; a stop without one is the machine going
  away, and with a turn running it's `machine-stopped`, which cut-ops already sees as the stop's `cut`.
- `Shutdown` comes from the container's stop (ContainerDomain's onStop), since githostd is gone by then.
- A computer has no ContainerDomain: its shutdown is its socket closing with `shutdown` (RunnerQueue's `left_how`), and
  a drop or silence is `failed`. A computer's moves are taken from there.
- The timeout to show is the one githostd ran under, its last report's `idle_timeout_minutes`. Under Remote Control
  that's 0, so a `ShuttingDown` at 0 is the fault #238 is about, and the page says it plainly.
- The agent's page could say "its machine shut down at 3:12 PM after 5 minutes idle". The words are machine-page's;
  this gives them the fields. While asleep, an idle shutdown is detail, not a cause.

## #471 rebuilt on main (2026-12-18, branch `codespaces-api`)

What changed from the old `codespaces-rest`, and why:
- **The list is the owner's Tenant listing.** The agent's Account tells its home `account/machine` whenever its
  machine changes (size and repository at a start, whose Claude login, a transition), keeping what it last told
  (`machineTold`) so each change is told once. The listing keeps it in `listing-machine`'s columns. A page is
  `GET /agents/listing?sort=machine[&repo=<id>]`, one partial-index range. It doesn't move `changed_at`.
  Measured: 11 rows read for a page of 10 with 100 or 2,000 agents, 0 written.
- **A codespace's repository is by id:** the one its last container start was for (resolved where the start
  reads devcontainer.json), not the latest goal's name.
- **Transition cost** (architect has put it in §8): 4 R and 1 W at the agent, plus the event at §6's cost
  (10 R and 5 W with no delivery pending). The same state again costs 1 R.
- **The runner's report route** is `POST /session/codespace`. `/session/machine` is now the computer-session start.
- **Migrations, each an aspect of its own:** `runner-machine`, `session-codespace`, `listing-machine`, and
  `agents-machine` (the owner asks its agents once more, so existing machines get listed).

githostd-edge's review of the report side:
- Once a machine is Shutdown or Failed, no report counts until it's asked up again (noteAsked). This stops a
  gone githostd's late or retried report from bringing it back.
- A container that asks for work (`POST /jobs/take`) while its machine is told gone is moved to Starting, so
  a boot whose answer was lost doesn't leave it showing Shutdown.
- **Known edge, left as it is:** a take sent just before a kill but handled after onStop leaves a gone machine
  showing Starting until its next start. A take doesn't name its container, so catching this would cost a
  ContainerDomain call per take. If it ever matters, githostd should send its boot's id with each take.

### #471 walked with the real gh (2026-12-19)

`tests/system/walk-codespaces.ts` (branch `codespaces-walk`, on top of the container stand-in, so it lands with that) runs
pinned gh 2.107.0 against a serve with agents' containers on, on GitHub's Linux machines through away.ts. A person
starts an agent on `rhea/shop`; then, as gh printed it:

- `gh codespace list` before any start: `[]`.
- After the start: one codespace, Available, `repository: rhea/shop`, `machineName: standard-1`. Listing by the
  repository's id finds it too.
- `gh codespace view`: reads it (`idleTimeoutMinutes: 0` while its agent works).
- `gh codespace stop` while the agent works: 409 "Its agent is working in it: stop the agent to stop its machine".
- `suspend_agent`: gh lists it Shutdown within one 5 s poll after the next (about 20 s), and its container is gone.
- A start afterwards: 409 `no-machine`.

Found by the walk: **gh sends a non-github.com host `GH_ENTERPRISE_TOKEN`, never `GH_TOKEN`.** The first walk
got 401 on every `gh codespace` call. docs/api/codespaces.md said `GH_TOKEN`, so anyone following it would have
had the same 401; it now says `GH_HOST` and `GH_ENTERPRISE_TOKEN`. `gh api` asks `GH_HOST` over https, so the
walk's start (an http serve) is the same POST sent directly.

### #472 walked: `gh codespace ssh` and `cp` (2026-12-19)

#472 (githostd's tunnel and vendored russh) was rebuilt on main as one commit, with its message saying what it is
(the old one was titled "Merge…" over a single parent). Cargo.lock: main's, plus only #472's crates added. It
passed clippy with no warnings.

The walk (`tests/system/walk-codespaces.ts`, on branch `codespaces-ssh-walk` = main + the container stand-in +
#472) adds ssh and cp after `view`, against a serve with a real container on GitHub's Linux machines:
- `gh codespace ssh -c <name> -- 'echo walked-in; pwd; whoami'`: `walked-in`, `/home/agent`, `agent`.
- `gh codespace cp -e` of a file to `remote:/tmp/walk-cp.txt`, then `ssh -- cat` it: `carried across`.
- `cp -e` back: the same bytes.
Passed first time. The walk script lands with the container stand-in, which it needs.

Also on main since #471: start and stop answer 404 when there's no codespace, as a read does (parity-audit's
finding: stop said 409 agent-working for an agent at work elsewhere). Each call checks the machine rule once, so
start and stop make 3 subrequests, from 5. A read checks no codespace up front: its own answer finds the
machine, and checking twice read 13 rows against the 12 declared.
