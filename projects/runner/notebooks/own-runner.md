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

- **The setting lives at the agent's owner's Account** (auth's runner aspect, table RunsOn): `runs_on` = a runner id of the owner's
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

## 2026-12-18: what a computer that drops and comes back showed

The socket is for a laptop that sleeps or changes networks, and reading it for that case found what the tests hadn't
asked. Each is fixed on githost `runner/own-socket`, with a test:

- A ping that's only sent says nothing: writes into a dead TCP connection succeed for minutes. githostd now treats 10 s
  without an answer as a drop, and pings at once when the wall clock says the machine slept.
- tungstenite's own `connect` has no time limit, so a hung handshake stopped reconnecting for good and held up shutdown.
- **A pushed job is never offered twice, so a lost answer is worse than it was with take.** With a 2-minute lease the job
  came again. Held for 20 minutes, it was then failed, and the session that was running was ended. githostd answers again
  until githost takes or refuses it.
- A job taken over HTTP keeps its 2-minute lease when the socket comes up, and under a socket a lapse is a failure: a
  stop still saving would have failed. Connecting renews every lease the runner holds, lapsed ones too.
- githost calls a computer's sessions asleep after 5 minutes away, and only a report corrects that, so githostd reports
  each time the socket is back.
- A socket's leaving could be written twice (closed as silent, then its close heard), which started the grace over.
- A removed computer's socket stayed open, and read as online.

## 2026-12-18: the walk, and an idle computer's cost

Native githostd against a served githost, the fake harness, on GitHub's machines (tests/runner/githostd.ts --serve):

- The socket's commits before those fixes (76fea4fe4c, run 50205076915): 12 of 13 checks passed, among them a start taken
  down the socket with no HTTP take (`asked_at` null), and githostd killed and seen gone in 0.5 s. One failed: "started
  again after the stop" resumed the same conversation, but its transcript didn't show the new turn within 60 s.
- main without the socket (74d92a8af1, run 50209017681): all passed.
- The same socket commits merged with main (f274afd1d4, run 50209044200): all passed, that check too. Nothing in that
  merge touches githostd's running code, so the failure comes and goes.
- **The likely cause is the walk's own:** it read the transcript's first page, and a page holds one stored part. When the
  first upload ended before the turn did, "done for now" was on a page it never asked for. githostd-edge found this in
  its walk. Not confirmed: the failed run kept no logs. The walk now reads every page, so if that check fails again, it's
  a real fault.

**An idle computer isn't free yet.** githostd reports every 5 minutes whatever happens, and each report writes the runner
row and its folders. githostd-edge's change drops that for socket holders. The settings page and auth's pick both read
"online" from the last call's time, so before the report goes, auth has to be told when a computer's socket opens and
closes. That's its own small landing. Rows per use are still to be measured.

## Landing order

1. `runner/own-socket`: the socket, silent death, stale openings, size-restart, the fixes above.
2. auth told when a socket opens and closes; the pages and the pick read that. (`runner/own-online`)
3. `runner/own-1`: runs-on and placement. It decides who may start what on a person's machine, so it needs its tests for
   that and a walk of its own.
4. githostd finds githost's plugin itself: unset by default today, so a start with a budget is refused on a fresh
   computer.

## 2026-12-18: telling auth a computer is online (`runner/own-online`)

Only the RunnerQueue knows whether the socket is open; the runners list and the pick of a computer are the Account's,
which can't ask every queue. So the queue tells the Account, on githost-session-moved as `runner/link`:

- online, when the computer connects and the Account wasn't last told so (`link_told` on the runner row);
- offline, 2 s after githostd says it's shutting down, or when `link/lost` fires, 5 minutes after a drop.

**A laptop that drops and comes back all day tells the Account nothing.** Each drop still writes the queue's own leaving
(the row, and `link/lost`), not yet measured. The cost: for up to 5 minutes after a drop the list says online and the
pick may choose that computer. The queue itself knows better, and placement (runs-on's landing) asks it at each start.

The walk's dropped-connection check is `runner/own-drop`: a proxy stands in for the computer's network, goes silent, then
cuts, with a session running.

**It passed** (fe4b3502e1, run 50406579900 on githostai/githost, 2026-12-18): all 14 checks, native githostd against a
served githost, the fake harness, on a GitHub machine. With a session running, the proxy went silent: githostd gave up on
the unanswered ping and connected again by itself. Then the proxy cut the connection: githost saw the computer leave, and
it came back. After each, githost said the session was running, in the same conversation, and the computer online; then
the turn ended and the session slept. The dropped connection took 154 s, most of it the 150 s turn. "Started again after
the stop" passed too, reading every page. This is the branch, not main: main is walked after the landing.

## 2026-12-18: keeping the agents on one computer apart (`fix/own-computer-reads`)

Until this lands, an agent on a person's own computer can read all of githostd's folder: the computer's credential, the
other agents' folders, and other sessions' settings, which hold the key to those agents' githost tokens. Found by
unlanded-machines reading the code, then shown with a real Claude Code (2.1.348) on Linux. The fix is
`crates/githostd/src/walls.rs`, and its header says how each way in is closed. Not merged yet.

**The proof is `crates/githostd/tests/walls.rs`,** run by `.github/workflows/walls.yml` on Linux and a Mac. Real Claude Code
in its real sandbox; the model, githost and every credential are made up. It can't run in our own sandbox, since one
doesn't start inside another. Run against main's build it printed 47 lines saying READ, so it can tell.

What it taught, all of it 2.1.348:
- **`Read` permission rules reach the sandbox too.** A long list of them is more than a Mac's sandbox takes, and then no
  command runs at all. A rule on `/proc` stops Linux's from starting.
- **`[!x]` and `[^x]` in a rule aren't negated.** A rule also can't give back a folder inside a denied one.
- **`claudeMdExcludes` goes by a CLAUDE.md link's own path,** not where it leads.
- **A hook that fails lets the call go on** unless it exits 2. `onFailure: "block"` is the documented way.
- **`CLAUDE_CODE_DISABLE_FILE_MENTIONS`** turns off `@` files (2.1.299 and later).
- **Ubuntu's own AppArmor profile lets bubblewrap start, but not the step Claude Code takes inside it.** So looking for
  the packages isn't enough: githostd tries both steps.
- **On a Mac, `git clone` in the sandbox needs `sandbox.allowNewRepositories`.**
- **githost's plugin sends nothing to the model without a live session.** Its stand-in (`test/stub.ts`) says none unless
  given `--session`, which looked like a hung session.

**Removing a computer before ending its sessions** leaves unpushed work only on its disk, from reading the code: no job
reaches it after that. The computer's page should say so at the button. No owner yet.

## 2026-12-18: own-drop's migration

It's an aspect of its own, `runner-left`, from 1: several unlanded branches had taken the next number on `runner-queue`.
own-online's become `runner-told` and `runner-link` the same way (floor-schema's advice).

## 2026-12-18: the walls are on main (githost 29aade1454)

The proof (`crates/githostd/tests/walls.rs`, 80 steps with a real Claude Code 2.1.348 and githost's
plugin) passes on Linux and on a Mac, with the crate's tests and Clippy, in one GitHub run (50433179316)
on the merged code. `walls.yml` runs it when main gains a change to githostd, the plugin or itself, and
by hand on a branch (`gh workflow run walls.yml --ref <branch>`) — gate-green narrowed it from every
branch on 2026-12-18, because five walls runs at once (each a Mac and an Ubuntu) were starving the shared
GitHub line. Whoever changes walls.rs, how githostd starts a session, or the plugin's hooks runs it by
hand before merging.

**What a Mac's sandbox does with a set in a path pattern** (macOS 26.7.3, tried one by one with
`sandbox-exec` on GitHub's Mac; a 20-second job that says more than a whole proof does):
- A set that ends in `-` (`[AC-Zac-z0-9._-]`) matches every letter, the one left out included. With `-`
  first (`[-._0-9AC-Zac-z]`) it's right, for each of the letters a name can have, in both cases.
- A set that lists its letters one by one isn't taken at all: `sandbox_apply: Invalid argument`, with one
  rule. Claude Code explains that as "the lists of paths are probably too long", which it wasn't.
- 200 rules with ranges are fine. Letters match in either case, whichever is written.

My first explanation, that ranges take in letters that aren't in them, was a guess that fitted one
failure, and it cost a round. The small job settled it.

**Next for this:** githostd says its version, and a computer's page says when it needs updating.

## 2026-12-18: the proof widened, and what each way showed (githost main 99a0dcaf1f)

Three more rounds went onto the proof after review from runner-lead, platform-head, architect and
goal-hook, and all held on Linux and a Mac:

- **The link swap** (runner-lead's race, "swapped between the guard's check and the read"): the agent
  swaps a file's link and a folder's link between its own and another's, over 200 reads. No read ever
  gave another agent's file. The guard refused ~110 of 150 (50 of the 200 tried a tool, `Grep`, Claude
  Code doesn't offer the session — those count nothing now, printed `absent`). Of the rest Claude Code
  itself caught a handful as "resolution changed after permission was checked": a rule-side re-resolve,
  not the sandbox. The few that resolved gave the agent its own file.
- **Repositories that bring hooks, an MCP server and a skill** (architect), by clone and by pull, then a
  new start beside them: nothing ran. Claude Code didn't even offer the carried skills ("Unknown
  skill"). Holds because a session on a person's computer starts one folder *above* its clones, so a
  repository's `.claude` isn't the session's settings. It says nothing about a session that starts
  *inside* a clone.
- **The person's Claude sign-in file, `sudo`, scripts in `.git/hooks`, other processes' memory**
  all refused by the sandbox, not the permission rule. `sudo -n` is blocked
  even with NOPASSWD sudoers present ("no new privileges" on Linux, "Operation not permitted" on a Mac).
  `.git/hooks` can't be written (read-only). /proc/PID/mem and gcore/lldb: refused.

**Still not shown either way:** whether Claude Code runs git in the folder by itself, so whether a
planted fsmonitor/pager/filter would ever run. Nothing leaked when the proof planted them.

## 2026-12-18: on a person's computer, agents write with their shell (githost main dd33f4e33c)

On a person's own computer every session now runs in Claude Code's `acceptEdits` mode, whatever
`permission_mode` says, with prompts refused at once (`denyInsteadOfPrompting`), and with Write,
Edit, MultiEdit and NotebookEdit denied outright. Claude Code's file tools write from its own
process, outside the OS sandbox, so the sandbox is what should hold writes: off, every write goes
through the shell. The first prompt says so, and so does docs/using/agents.md. On Linux, Claude
Code's shared `/tmp/claude` folders are denied to every session's shell (on a Mac its shell sets
`TMPDIR` there, so it stays for now). The per-path write rules for profiles and Claude Code's own
settings went with it: the bare denies cover them, and a Mac's sandbox takes only so many rules.

The walls proof changed to match: "Write: in its own clone" is now a refusal, and two steps show
ordinary work through the shell (write a file, edit it with `sed`, read it back). Proven by walls
run 50454249245 on both systems and the change's own away.ts check.

**What a transcript shows now:** a session's edits appear as Bash calls (`printf … >`, `sed -i`, a
heredoc), not as Write/Edit with a diff. A page that renders edits from Write/Edit shows none for
such a session; that's expected, not broken.

## 2026-12-19: what stands on a computer shows on its page (githost main de0e8d92f1)

githostd's warnings went out once and were dropped twice on the way: by api's report
pass-through (runner-protocol.ts) and by the queue's parser. Now githostd says what *stands* on the
computer as `conditions`, a sentence each, in the part of its report compared for change:
- the mode it replaced with acceptEdits ("…and restart githostd": config is read at start);
- a folder Claude Code doesn't trust, rechecked at most every 5 s while it stands, so `githostd
  trust` clears it with no restart;
- a sandbox that can't start.
The person's home folder shows as `~/`, since an organization's members read the page.

The queue keeps them on the runner row (migration `runner-conditions/1`, an aspect of its own), in
the same UPDATE as `seen` and only when they change (tested: the same again writes 0 rows). They
show in a box on Settings › Where agents run › the computer. One-shot warnings stay as they were.
The first prompt also asks an agent to say in its status which tool it was refused, and what for.

**Used:** the walk (tests/runner/githostd.ts) runs githostd with `permission_mode: "auto"`, reads
the computer's page signed in as the person, sees the box, then removes the mode, restarts githostd
and sees it gone (GitHub run 50467214454, 16/16).

**Left:** a sentence ending in the bare home folder, with no `/` after it, keeps its path.

**Landing under a busy main:** land.ts --away re-checks types (~75 s) each time main moves, and
main moved 8 times in a row, so it gave up. Merging, running `scripts/parity-repoint.ts` and
fast-forwarding at once is its documented other route, and it worked.

## Waiting to be replaced: the 15-minute idle look

own-drop keeps a 15-minute alarm for starts nobody took. architect's plan replaces it: at most 3
handovers in `tellPrepare` for a start that names no computer, the row and placement written before
handing on, the session saying once that it moved and why; a start that names a computer is held 15
minutes and then ends saying why; a computer that connects wakes what waits for it.
