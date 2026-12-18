# own-runner: a person's own machine as a self-hosted runner (MECHANISMS.md §8)

*own-runner's notebook. Newest at the bottom. Times UTC.*

## 2026-12-18: what's there today (githost main 3ee493d6ce)

- **Take is a long-poll at api** (apps/api/src/runner/runner-protocol.ts `take`): one take, then it holds an inner
  WebSocket to the RunnerQueue's `GET /channel` for up to 50 s, which says `{"kind":"ready"}`, and takes again (≤ 6
  subrequests). githostd (crates/githostd/src/runner.rs `run`, api.rs `take`) calls it with wait 25 in a loop.
- **Every take writes the runner row:** `RunnerSql.asked` (`UPDATE runner SET asked_at`) before the transaction, so
  about 144 W per machine-hour for an idle machine, plus `lease` per job. That's §8's "job take poll writing
  `asked_at` every 25 s".
- `asked_at` has two readers: api's `GET /api/runner` (`seen_at` = max(seen, asked), `asked_at`), and the engine's
  container-life.ts (a container whose githostd stops asking for 10 min while work is open is ended). So the row write
  matters for containers; a self-hosted runner has no reader of it but the view.
- **Leases:** a taken job is leased 2 min; githostd acks only after the work (a clone can take 15 min), so a lapsed
  lease is offered again to the next take, and `tries` climbs. SILENT_MS (20 min) and MAX_TRIES (10) bound it.
  `selectDead` runs only inside a take.
- githostd has no WebSocket client (ureq 3 only); machine_door.rs has server-side RFC 6455 framing by hand.
- The engine's agent egress doesn't proxy an upgrade, so a container's githostd can't hold a socket today.

## The design I'm building (decided here; reasons beside each)

1. **The runner's own socket: `GET /api/runner/channel`** (Upgrade: websocket), verified as every runner call is, then
   passed straight to the RunnerQueue's `GET /channel` with a `push` tag. 2 subrequests per connect, nothing per job.
2. **Jobs pushed down it, leased once:** `{"kind":"job","job":{…}}`. The DO hands jobs while there's room
   (`selectNext`, the same rule as take), on connect and wherever it said "ready" before (enqueue, ack, capacity,
   a session going asleep). A pushed job is held while the runner is connected (lease_until = now + SILENT_MS, the
   hung bound) instead of lapsing every 2 min: the socket is what says the holder is alive. On a new connection the
   DO pushes again whatever is still leased; githostd ignores a job id it's already running. So a reconnect writes
   nothing, and a githostd that restarted gets back what it lost.
3. **Acks stay HTTP** (unchanged route): an ack is a write anyway, and its retry and answer shapes already work.
4. **Silent death without heartbeat rows:** `setWebSocketAutoResponse("ping" → "pong")`, so githostd's pings never wake
   the DO. One alarm per connected runner every 5 min (time computed from "a push socket is open", passed as
   `scheduleNextAlarm`'s `also`, no queue row) reads `getWebSocketAutoResponseTimestamp`; stale past 3 min closes it.
   A close with no other push socket left writes the runner row once (`offline_at`), and an open after it writes it
   once (`online`): transitions only. 12 setAlarm W per connected hour, §8's ceiling.
5. **Containers keep take** until their githostd can reach the socket through the engine's egress. Their liveness is
   the Container's stop event (codespaces' side), and the asked_at write is codespaces' to retire with
   container-life's check. I'll offer them the push path when egress proxies an upgrade.
6. **One take path:** `JobsOps.hand(context, now, size?)` does what take did (dead jobs, room, next, lease) and is
   used by both take and push, so stale-opening and size-restart hold on both.

Unchecked, and would change this if wrong: that a Worker returning a DO's 101 response passes the socket through
without holding the Worker invocation open (Cloudflare documents this pattern for hibernation); that
`getWebSocketAutoResponseTimestamp` survives hibernation (documented); that workerd under `wrangler dev` implements
auto-response the same way (to check in the walk).

## 2026-12-18: where it stands (written in case usage stops us)

- githost branch `runner/own-1` on :7711 (WIP, not for review yet): RunnerQueue `GET /socket` (link/link-ops.ts,
  link/link-actor.ts), jobs pushed and held while connected, `left_at`/`left_how` written once per going offline,
  `link/lost` after a 5-min grace puts running sessions asleep and re-queues what it held; the watch in the alarm
  (auto-response ping/pong, 3-min stale); JobsOps.hand as take's and push's one path, carrying #35 stale-opening and
  size-restart (both proposals' tests ported). Repo typechecks; domain tests 85/92, the 7 failures being my socket
  close code in one test and the old take-based tests whose expectations the shared path changed (looking now).
- Next, in order: green the domain tests; api's `GET /api/runner/channel` passing the upgrade through; githostd's
  socket client (self-hosted only, take kept for containers); then runs-on and overflow at start (auth's pickRunner
  asks the RunnerQueue whether it's online and has room, 1 subrequest, 0 W); then the walk with githostd native.

## 2026-12-18: decisions since (with agent-life, delivery, githostd-edge)

- **The watch alarm only while it matters.** agent-life pointed out 12 W/h per connected idle computer is against rule
  3's 0 W per idle hour. Changed: the recurring 5-min watch runs only while the computer has a running session or a held
  job (active agent-hours, where a death has to flip sessions within ~5 min). Idle, its socket's staleness is checked
  lazily wherever something asks whether it's online (placement, offer, view). Idle computer: 0 W/h.
- **Report stays HTTP**, on change only (githostd-edge drops the 240 s keepalive report for socket holders once this
  lands). untaken-actor's in-touch becomes `online || seen recently` (mine, in this landing).
- **Lost moves carry agent-life's cause** `machine-lost`, message "its computer went offline", once moveSession takes
  status/cause (agent-life's landing).
- **Wakes coalesce already** (one waiting wake per session); a wake queued while offline waits for the reconnect, which
  delivery confirmed is right.

## runs-on and overflow: the design

- **The setting lives on the agent at its owner's Account** (auth, agents table): `runs_on` = a runner id of the owner's
  (their computer) or `githost` (the cloud), and `overflow` (bool). Default: githost's cloud where the owner has a
  Claude key, else their most recently seen computer, which is today's pick. A start naming a runner overrides it.
- **Placement at each start, one path** (session-ops `pickRunner`): the Account's pick answers the runner (setting or
  named), as today. For a computer, the start then asks its RunnerQueue `GET /placement` → `{online, room}` from memory
  (open push socket, fresh ping; capacity − busy): 1 subrequest, ≤ 3 R, 0 W. Online with room → there. Otherwise, with
  overflow on and a cloud available → the agent's container, and the session records why ("offline" | "full"). With
  overflow off → it still queues on the computer (it starts when the machine is back), the start's answer says
  `placed: {runner, waiting: "offline"}`, and agent-life's reach fact gets cause `start` (its existing 60 s rule) so the
  person is told; never a silent wait.
- **Where it runs and why is shown** from what the start recorded (session `runner` + `placed_why`), on the agent page
  and Agents list: "on studio laptop", "in the cloud: studio laptop is offline". That's the web's; I'll give the fields.
- Unchecked: that agents-routes/agent-life aren't also adding a placement column to sessions (asking before I add it).
