# Rows read and written: the counter, per route, per action, per hour

*row-meter, 2026-12-17. Step 1 of MECHANISMS.md's rebuild. Everything here was measured locally on githost main
c8c7d66ef8 plus the counter (main 3ab86dc12d), on a counting serve. The pace figures come from the program's own
record. Where a number is estimated rather than measured, it says so.*

## The counter, and how it fails a change

- **What counts.** `packages/lib/src/row-meter.ts` wraps each Durable Object class's entry points (fetch, alarm, the
  WebSocket handlers, and named RPC methods) and sums the runtime's own `cursor.rowsRead` and `rowsWritten` over every
  statement in the invocation. The sums are read when the invocation ends, because a cursor's counts grow as it's
  read. It also counts the key-value API (one row per key) and `setAlarm` (one written), as Cloudflare bills them.
  An AsyncLocalStorage keeps a request and an alarm that interleave in one object apart. The actor queue's drain
  labels each message, so an alarm splits by message kind.
- **Where it goes.** Each invocation emits one `rows` trace span. It carries the class, kind, method, path, rows,
  per-message parts, and its five costliest statements (`rows.top`). Locally, Miniflare's collector keeps the spans
  beside the subrequest spans. `tests/system/rows.ts` reads them and sums them by route.
- **On only when counting.** `GITHOST_COUNT_SUBREQUESTS=1` now also sets `GITHOST_ROW_METER=1`. With the meter off,
  an entry point pays one property read and nothing is patched.
- **Checked against workerd.** The local workerd (1.20261208) still emits per-statement `durable_object_storage_exec`
  spans carrying rows. Over an agent's and a repository's creation, the meter counted 59,060 rows read and 4,157
  written; workerd's spans say 59,078 and 4,172. Cloudflare dropped those spans on 12-15, so they disappear on the
  next workerd upgrade. That's why the counter lives in the app.
- **The check every change gets: a list that only shrinks** (`proposal/row-meter/6`, next now that the ceilings are on main). Each Worker's
  unit tests hold its Durable Object routes and queued message types to its `test/rows-undeclared.json`, the ones
  that declare no `rows` yet. One that isn't listed and declares none fails; a listed one that now declares them, or
  is gone, fails until its line is deleted. It needs no serve and nothing to reach the route. On 12-17 the lists hold
  719 of 775 routes and 125 message types.
- **The measured check: the `rows` suite** (`tests/system/rows.test.ts`; ceilings on main since fe2ea1bdd9, 12-18). It runs
  a round of what agents and their runners do (`rows-world.ts`), on a fresh repository and again after 24 pushes, 24
  issues and 24 comments. It runs on main with the nightly `--all`, and no landing waits for it; run it on a branch
  when rows are the risk. Two holds:
  - *Within its ceiling.* A route declares `rows` beside `subrequests`, a message type in its policy, and a class its
    own floor (`OBJECT_ROWS`). A use over its ceiling, or reached with none, fails. First uses count too.
  - *Not with history.* A grown use may exceed its fresh rows by at most 5% plus 30 rows. Growth already on main is in
    `rows.json`'s `grows`, with reasons. Each run prints what it skipped, and says when an entry can be deleted.
- **Green means "held for what the round reached".** The suite prints how many routes declare rows, per class.
- **What a separate walk found that three green suite runs hadn't** (12-17: a counting serve used with plain git clone
  and push, an MCP read and a REST read):
  - `EngineDomain POST /receive-pack` wrote 1 row against a ceiling of 0. `send()` writes the repository's size when a
    push grows it, or the Container's key on an early call; which of the two it was isn't settled. The suite had
    thrown its warm-up round away, so a one-time write could hide there. It now holds that round to the ceilings.
  - `TenantDomain message views/agent-reach` had no ceiling, and the round never ran it. It counts up to 50 agents a
    message and reads each one's grants, so its reads follow how much each agent can reach.
  - The lesson: a check that only judges what it reaches needs a second one that reaches nothing. Hence the list.
- **What it can't see yet.** Statements a streamed response body runs after its handler returns. A constructor's
  statements before the isolate's first metered entry. Statements outside any meter are reported as an `outside`
  invocation, so they don't hide.

## Settled: `sqlite_master` scans count as rows read
`hasTable`'s `SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?` read 204 rows per call on a RepoDomain:
55 calls read 11,225 rows. So the schema check is a real cost, as research/storage-reads-and-writes.md suspected.

## Per route (fresh repository, main c8c7d66ef8)
Mean rows per invocation, from the `rows` suite's recording run. The full set is githost's `tests/system/rows.json`.

| Use | Read | Written |
|---|--:|--:|
| RepoDomain POST /git/receive/commit | 1,435 | 56 |
| RepoDomain POST /issues/:n/comments | 735 | 33 |
| RepoDomain POST /issues | 701 | 29 |
| TenantDomain POST /replication/deliver | 695 | 21 |
| TenantDomain POST /usage/settle | 671 | 7 |
| TenantDomain POST /views/receive | 658 | 7 |
| RepoDomain POST /git/receive/start | 644 | 5 |
| RepoDomain POST /git/refs | 637 | 0 |
| RepoDomain POST /git/fetch | 644 | 0 |
| RepoDomain GET /record, /issues, /statuses, POST /code/:action | 634–673 | 0 |
| TenantDomain GET /reach/grants/:id, /reach/role | 656–686 | 0 |
| AccountDomain POST /rate/charge | 613 | 0 |
| AccountDomain GET /whoami | 439 | 0 |
| InboxDomain POST /deliveries/take | 91 | 6 |
| InboxDomain POST /replication/deliver | 88 | 11 |
| InboxDomain GET /threads | 79 | 0 |
| RepoDomain alarm, outside its messages | 666 | 4 |
| TenantDomain alarm, outside its messages | 351 | 2 |
| InboxDomain alarm, outside its messages | 47 | 2 |
| Queued messages (replication/deliver, views/deliver, record/compute, ci/*, issues/closes, wake/judge…) | 2–39 | 1–9 |

What it says:
- **The floor is nearly everything read.** Every Repo, Tenant and Account request reads 610–690 rows before doing
  its work, and so does every Repo alarm. The work itself is tens of rows: compare the messages, which skip the
  floor. That floor is the schema check and migration pass on every request, plus the queue's next-alarm scan.
  floor-schema and floor-queue (step 3) are removing it. Inbox's floor is about 80.
- **Writes are modest per route.** The biggest is a push commit, 56. Writes come from fan-out: one action reaches
  4–15 invocations (below).
- **Growth with history is on every Repo request.** After 24 pushes, issues and comments, `/git/refs` went from 637
  to 768 rows read, the issue page from 673 to 1,085, and `receive/commit` from 1,435 to 1,781. Most of it is the
  actor queue: `scheduleNextAlarm`'s `SELECT MIN(MAX(q.scheduled, …)) FROM actor_queue` (+87 on each request), the
  stale-claim scan `SELECT MIN(claimedAt) … WHERE claimedAt IS NOT NULL`, and the coalescing
  `UPDATE actor_queue SET scheduled = MIN(…) WHERE type = ? …` (+168 on a push commit). Rows stay in `actor_queue`
  as history grows, and nothing indexes those scans. The issue lookups grow too: `SELECT i.number, i.is_pull …` is
  +84 on the issue page and +168 on a comment. All 12 are in rows.json `grows`; each fix deletes its line.

## Per agent action, whole
Everything one action costs, across every object it reaches and the alarms it leaves behind. Each action ran 3 times
alone, after a warm-up, with alarms quiet before and after (`node tests/system/rows-actions.ts` in githost).

| Action | Read | Written | Invocations |
|---|--:|--:|--:|
| git push, one commit | 11,988 | 146 | ~23 (rate ×2, reach ×4, engine ×4, receive start/commit, usage ×3, replication, views, alarms) |
| commit_files | 7,487 | 139 | ~17 |
| comment | 5,299 | 108 | 10 (two Inbox deliveries) |
| open_issue | 5,143 | 82 | 9 |
| git fetch / ls-remote | 3,140 | 0 | 5 (`/git/refs` ×3, rate ×2) |
| issue (read) | 2,631 | 0 | 5 |
| take_delivery, 25 s long-poll, nothing arrives | 2,126 | 15 | 6–7 |
| notifications | 1,852 | 12 | 3 + stray alarms |
| whoami | 1,724 | 0 | 3 |
| take_delivery, nothing waiting | 1,430 | 11 | 4 |
| record / read_file / issues | ~1,255 | 0 | 2 (rate + the route) |

### Agents a person made, on a runner (second run, same main)
Measured by the same script, which now starts its own serve with a signed-in person, a runner, and two agents in
running sessions. The table above was steady between the two runs: a push read 11,648 and wrote 141 this time.

| Action | Read | Written | Invocations |
|---|--:|--:|---|
| send, one agent to another | 2,129 | 42 | rate, reach, Inbox `/messages`, Tenant `/timeline/messages`, Inbox alarm |
| send, then the receiver's take_delivery and ack_delivery | 5,934 | 104 | so the receiving side is about 3,800 read and 62 written per delivery |
| report_usage, one turn (the plugin, at each turn's end) | 2,021 | 31 | rate, Account `/session/usage`, `/session/listed`, Account alarm |
| runner report, two sessions, nothing changed (every 60 s) | 1,651 | 24 | Account `/session/moved` ×2 (12 written per session), runner verify, RunnerQueue `/report` and alarm |
| transcript append, about 1 KB (turn end, and every 30 s in a long turn) | 1,117 | 3 | runner verify, RunnerQueue session lookup, Account `/transcripts` |
| runner jobs/take, nothing waiting (a machine's poll) | 674 | 1 | runner verify, RunnerQueue `/jobs/take` |
| a session asleep, then running | 4,906 | 82 | per change about 2,450 read and 41 written: RunnerQueue state, Account moved/listed and alarms, Inbox `/asleep` |
| session token refresh (hourly) | 1,108 | 4 | |

The research's suspicion holds: a runner report rewrites every session it names, 12 rows each, when nothing changed.

Every authenticated call pays `/rate/charge` (613 read) before its own work. A write also pays two Tenant reach
checks (about 1,340 read). So the floor sets the price of even the cheapest tool call.

## Frequencies: a program's pace
These come from the program's record: the event log 12-15 to 12-17, and six agents' transcripts. A sub-agent
counted them. The denominator, active agent-hours, is **estimated** at about 600 (520–690), so the rates carry ±15%.
- Model calls: about 110 per active agent-hour (one `usage.metered` per response; measured per running hour,
  3,940 program-wide).
- Pushes: 14.8 refs moved per agent-hour; push commands in transcripts average about 9. I use 9.
- Fetch and pull: about 5–30 per agent-hour by role, mean about 15.
- Messages sent: 16.5 per agent-hour. Deliveries: 28. Seen: 22.
- Tool calls to the host: githost's tools today run 1–16 per hour (mostly `send`), and the program server's
  50–60 for leads. Once githost carries the program, both become githost calls.
- **Long-poll: 144 per hour per live session, busy or idle.** The plugin (`plugins/githost/hooks/register.ts`,
  `WAIT_S = 25`) loops `take_delivery` with a 25 s wait.

## Per hour (estimate: measured per-action rows × the pace above)

| Per active agent-hour | Rate | Read | Written |
|---|--:|--:|--:|
| take_delivery long-poll cycles, nothing arriving | 144 | 306,000 | 2,160 |
| deliveries taken and acked | 28 | 107,000 | 1,740 |
| pushes | 9 | 105,000 | 1,270 |
| working/idle changes, priced as session asleep/running (**assumes** each of the log's changes is one) | 31 | 76,000 | 1,270 |
| report_usage, **assumed** 30 turns an hour | 30 | 61,000 | 930 |
| transcript appends, **assumed** 60 an hour | 60 | 67,000 | 180 |
| runner report, this session's share, every 60 s | 60 | 50,000 | 720 |
| messages sent | 16.5 | 35,000 | 690 |
| fetches and pulls | 15 | 51,000 | 0–210 |
| reads by tool (record, read_file, issue, whoami…), **assumed** 20 | 20 | 30,000 | 0 |
| **Total** | | **≈ 890,000** | **≈ 9,200** |
| **Per idle agent-hour** (long-poll and runner report) | | **≈ 356,000** | **≈ 2,880** |

The first estimate, before the runner round, was 620,000 read and 5,600 written, with `send` priced as a comment.
Pricing the runner side and real deliveries raises it.

Against MECHANISMS.md's working budget (≤50,000 read and ≤1,000 written per active agent-hour, 0 written per idle
agent-hour):
- reads are about 18× over;
- writes are about 9× over;
- an idle agent writes about 2,900 rows an hour where the budget says none: the long-poll's 2,160 and the
  runner report's 720.

Where the writes come from, largest first:
1. **Polling while idle.** The long-poll is 15 written per 25 s cycle: a rate lease, a wake/judge message, an alarm.
2. **Delivery.** 62 written per delivery taken and acked, and 42 per send.
3. **Pushes,** through fan-out: about 23 invocations, 141 written.
4. **Session bookkeeping:** working/idle changes, usage reports, and unchanged runner reports. Together they are
   about 2,900 written per active hour, and 720 of that is spent while idle.

Step 3, the floor, removes most reads. Every action above pays 610–690 rows per Repo, Tenant or Account
invocation, and rate/charge plus reach checks put about 1,250 rows under even the cheapest call. Writes belong to
steps 4 (events and delivery) and 5 (an agent's life).

## After the schema check left every request (2026-12-18, evening)

The `rows` suite and rows-actions.ts on a counting serve, main 3595db0460 plus /2 (Projects priced on 426c92788b). On a
fresh repository, the most one use read and wrote, first uses included:

| Use | Read | Written | 12-17, read |
|---|--:|--:|--:|
| RepoDomain POST /git/receive/commit (a push) | 379 | 65 | allowed 1,850 |
| RepoDomain POST /commits | 314 | 69 | |
| RepoDomain POST /wiki/pages (a save) | 312 | 58 | 832 |
| ProjectDomain PATCH /views/:n | 249 | 6 | |
| ProjectDomain PATCH /items/:id | 225 | 8 | |
| RepoDomain POST /issues/:n/comments | 160 | 33 | |
| RepoDomain GET /wiki/pages | 102 | 1 | 680 |
| RepoDomain GET /record | 78 | 1 | 647 |
| AccountDomain GET /whoami | 10 | 0 | 439 |

- **A Repo request's floor is now the queue's scans:** the next alarm (about 46 to 62 rows) and the oldest claimed
  message (23 to 32), over the messages waiting. After 24 pushes, issues and comments they're most of every growth still
  in rows.json. floor-queue's change is what removes them; lower `OBJECT_ROWS` and drop those `grows` when it lands.
- **A Project request reads every field, option and iteration it has,** 96 rows on a Project with three added fields and
  twice that on a write (before and after). No index would help: they're all wanted. One read of them per write would.
- **A held-back secret's use is 58 or 59 rows read, none written:** the agent's role at the Tenant is 34 of them.
- **Ceilings go stale downward.** Set on 12-17 against a floor of 640 rows, they'd have let a push cost five times what
  it does. Nothing says when a ceiling is far above its use; ROWS_CEILINGS=1 prints what the run would declare, so
  compare after any change that lowers a floor.

## The ceilings landed (2026-12-18, late)

On main at fe2ea1bdd9 (githost/githost#220), measured on main with floor-queue's queue change and overlap-2:
- **The queue change took each request's floor to about 10 rows.** A push's receive is about 100 R / 50 W, where it
  was 340 R / 65 W that afternoon and the 12-17 ceiling allowed 1,850. Three `grows` entries (packs/swap,
  receive/commit, comments) stopped growing and were deleted.
- **The walk:** plain git clone, push and a second clone, MCP read_file and REST issues, judged by holdCeilings:
  within every ceiling. The costliest use, made to read ten times its rows, was caught ("read 1030 of 140").
- **Project requests grow with a Project's fields:** each reads all of them with their options and iterations, and
  the round adds one each pass. Bounded by MAX_FIELDS (50); recorded in rows.json.
- **overlaps/* ceilings are hooks-overlap's,** from their 500-branch system test (check and sweep measured, measure and
  pulls estimated from the code), about twice the mean.
- **A ceiling is per object, not per action.** A held-back secret's use (58 R) is five objects' routes, each held to
  its own; a whole-action limit would be a new kind of check.
- **Load makes repo tests time out.** 19 of apps/repo's tests failed while the engine compiled beside them (timeouts,
  "the seal has expired"), and all passed alone. Rerun quietly before blaming the change.
- 83 of 856 routes declare rows.

## Every route listed, actions held whole, and the round measuring again (2026-12-19)

On githost main: the undeclared list at bf04e5771b, the round's writers unthrottled at bf55c4f83f, whole actions at
19b582e612. agent-reach priced per page at d84392d22f.
- **A route with no `rows` fails its own package's unit tests** unless it's on that package's
  `test/rows-undeclared.json`, which only shrinks. 768 routes and 127 message kinds on it at landing; 109 of them had
  arrived in the day before. It caught `AccountDomain POST /connector/revoke` while I rebased, and floor-schema's
  `/facts/backfill` the next hour. It needs no serve, so it runs with every change.
- **Whole actions.** An action in rows-world.ts may declare `rows` (and `design`, the figure where it's over today).
  The suite warms it, measures it alone three times on the grown repository, and holds the cheapest run. A
  repository's pack job, on its own timer, landed in about one run in three and made a GET write 8 rows: one run
  isn't enough. Held today: the two held-back secret uses (43 and 44 R of §9's 70) and 15 Projects actions.
- **The grown repository isn't rows-actions.ts's fresh one.** By the time the suite holds actions, the round has added
  a dozen date fields and 30-odd items to the Project: setting an item read 61 there, 38 in rows-actions. Set a
  whole-action ceiling from the suite's own run.
- **The round stopped on a 429 for a day.** The person's Projects writes went past auth's secondary limit (80 writes
  a minute) on a quiet GitHub machine. Fixed by lifting the round's three writers' caps through the admin route
  (tests/api/unthrottle.ts), as the web suite does. The batch add's issue pool also ran dry after four uses.
- **A ceiling set from one run of a batched message fails on another machine.** `views/agent-reach` (15 → 42 R) and
  `packs/commits` (written 24 → 34) both batch what coalesced in a window, so their rows follow the machine's timing.
  Priced per page by construction instead: agent-reach 520/100 (50 agents); packs/commits per commit (§5: ≤ 4 R / 5 W a
  commit, 500 a step, pack-upkeep's). agent-reach's count reads every grant an agent has, so 1,000 repositories is
  1,000+ rows a count; floor-queue is making it a kept column (§2).
- **ProjectDomain read its fields and views whole on every request** (100–150 rows before doing anything); kept in
  memory since projects-api's f60c146ce7, a tenth of what it was. Then item counts on the row (6bfb701f7b).
- **The wiki save's 409** (`base: not a blob of this wiki's pages`) was a race: a small pack merge folding a fresh pack
  into a judged one hides its objects from reads by id until the next scan (pack-upkeep's, being fixed).
- **One-time migration after the next deploy:** listing-spend-row/2 reads ~2,700 and writes ~900 rows in the first
  request that wakes a Tenant of ~300 agents (agents-routes). A high first request after the deploy is that.
- **The meter and FTS:** cursors are what Cloudflare bills, and writes to a virtual table count. Whether FTS5's
  flush at commit, outside any statement, is billed isn't documented; pack-upkeep forces it inside the step
  (`'merge'`), so the meter sees it.

## The round grows the Project, and its reads stay flat (2026-12-19, midday)

On githost main: readRows fixed at 428b325cbc, the growing Project at bc1d81c11e.
- **readRows filtered `since` after the trace's cap.** Miniflare's collector answers at most 10,000 rows
  (MAX_QUERY_ROWS) and says nothing; readRows read every rows span oldest first and filtered in JS, so on a serve
  past 10,000 everything newer came back empty and passed (home-feed found it). Now `start_ms >= ?` in the query
  (bound `params`) and an answer at the cap throws. The rows round reads ~1,500 a measure, so nothing went unmeasured.
- **The round's Project didn't grow,** so a view page read 7 rows and the growth check had nothing to see. Now each
  step of history adds 12 drafts with Priority, Points and Due: 288 by the grown measure. Through GraphQL, six
  mutations a document: MCP's own rate limit (-32029) stopped one-at-a-time adds, and 12 aliased mutations made 15
  subrequests, past the 11 a request may.
- **It caught three reads at once** (main before f4ba859c76 / 6e9fb7881e): a view's page 18 → 2,050 R (every open
  item and its values), set_item's PATCH 30 → 335 (a join with every item ahead of it), the archived page 18 → 322
  (every item, to find the archived). projects-api fixed all three the same afternoon; on 6e9fb7881e, 20/20: view page
  5–7 R, PATCH 22–23, archived page 10, fresh or grown.
- **The batch add of three:** 99 R / 26 W, against §4's 40 + 20 an item R and 8 + 8 an item W (100/32). One row of
  room flakes, so held at 119/32 with design 100/32. Its 89 → 99 spans two code changes as well as the bigger Project;
  projects-api is measuring per statement (the insert's new RETURNING is a suspect).
- **Plans:** pack-upkeep's merge-sides sort (the keys a merge names) and two Tenant statements listed; workflows (≤ 4
  rows) and a view move (≤ MAX_VIEWS) stay with why; the open-items scan left. 80 listed, 62 to sweep (floor-queue).
- **FTS5 at pgsz 64000** (rule 1): wiki pages, 100 of 16 KiB a step, 4,053 → 1,027 rows; commits, a page of the longest
  messages, 15,887 → 3,927. A typical short text is ~9 a row either way.
- **No wake in the suite.** Its held measures are warm; the wake's cost is projects-api's cold − warm test and their
  1,000 / 10,000 measure (4,000 rows in 8 ms; 40,000 in 281 ms). Agreed with architect: no test-only door.

## Plans read, FTS5's own rows counted, Projects at their new cost (2026-12-19, morning)

Landed on githost main at d34c7545a0 (plan check, FTS5 count, the list and ceilings).
- **The meter reads each statement's plan** (`EXPLAIN QUERY PLAN`, the same bindings, the unpatched exec) the first
  time its class runs it. It costs 0 R / 0 W in workerd (Miniflare 5 probe). lib query-plan.ts names `sort` (temp
  b-tree for ORDER BY: billed about twice what it reads), `group` (GROUP BY or DISTINCT) and `scan` (`SCAN t`, bare,
  not a subquery the plan builds, not a table whose key is `CHECK (id = 1)`). The suite fails on one missing from
  tests/system/rows-plans.json, which only shrinks. Only what the round runs is seen.
- **The first list: 78 statements.** 15 stay with a reason (a Domain's own one-row record by convention: project,
  repo, tenant, inbox, Account; a `LIMIT 1` first row in key order). 63 to sweep: RepoDomain 16 sorts, 4 groups, 25
  scans; Inbox 3 sorts, 2 scans; RunnerQueue 1 sort, 4 scans; Tenant 1 sort, 3 scans; Project 3 scans; Account 1
  sort (`Ledger WHERE accountId = ? ORDER BY at, id`, which grows with the ledger). Six declared single-row tables
  dropped out by themselves. Worth a look first: `SUM(state = 'open') … FROM issues` (reads every issue), the
  `record_*` `DELETE … NOT IN` scans, `packs … ORDER BY seq`, reactions' `GROUP BY content`, and issue dependencies'
  sorts. A bare `SCAN t USING INDEX` (a whole table in an index's order) isn't flagged yet.
- **FTS5 writes rows no cursor counts.** Probe: 300 inserts into a table an FTS5 trigger copies from, cursors 600 W,
  `total_changes()` +2,874, `f_data` +24 net. `optimize`: cursor 1 W, total_changes +75, `f_data` 26 → 12. So counting
  the shadow tables' rows undercounts (in-place rewrites, merges). The meter now brackets a statement that writes a
  table feeding an FTS5 index with `total_changes()`, adds what it changed beyond its own `changes()` to W, and shows it
  as `rows.fts` (a trigger's own row counts twice: errs high). pack-upkeep's step: 15,887 changes for 250 commits of
  16 KiB messages against 1,253 the cursors saw. Whether Cloudflare bills these isn't documented; rule 1 prices them.
  In the round only two uses went over: wiki search's index step 14 W (8 FTS5) and packs/commits 55 W.
- **Projects after the wake fill (99ac060d90) and one-write batch add (48d8ff271e):** set item 61/4, archive and
  restore 120/9 (was 184), add field 20/4 (was 94), save view 31/6, draft 31/6, batch of 3 89/23, PATCH view 22/6.
  Archive and restore and add field now sit at §4's figures; save view and draft are a few rows over (held at 38 R
  with `design`). Measured before 72c1fd4928 (three sorts done in code), so slightly loose.

## What an audited act writes, and who reads it (2026-12-18)

Measured statement by statement in an Account object (workerd, `cursor.rowsWritten`, the lib's own functions and
migrations, main e203fee141). `setAlarm` isn't included. goal.test.ts's 12 is an act made while the last delivery is
still queued; with none queued it's 13, and 15 the first time an actor's name is noted.

| Where | Rows written | What they are | Read by |
|---|--:|---|---|
| Account, the act in force (`audit_act`) | 2 | put in, taken out | the triggers that write entries |
| Account, the entry (`audit_log`) | 6 | the row, AUTOINCREMENT's counter, the unique pair, three indexes (`who`, `on`, `act`) | only the sender, once, by `seq` |
| Account, the copy to send (`audit_out`) | 2 | the row, its key's index | the sender |
| Account, the queue | 3 (2 if one's queued) | the message, its index, the counter | the alarm |
| Account, sending it | 3 | claim, outbox row out, message out | |
| Tenant, the copy kept | 6 | as the entry | the organization's Audit log page and REST route (by `seq`), an agent's timeline (by `on`), the repeat check (the unique pair) |
| **Whole** | **22** | | |

- No query on main uses `audit_log_who` or `audit_log_act`. Two one-time migrations (reach 0019, 0020) filtered on
  `who`. `audit_log_on` is used at the Tenant (timeline) and in an object's keys (`lastEnded`), not at an Account.
- A goal act's entry says only its version and state. Who, when, the words and why are in `GoalAct`.

**A smaller shape.** Each step stands alone:
1. Drop `audit_log_who` and `audit_log_act` everywhere, and `audit_log_on` at the Account. `DROP INDEX` only, no entry
   touched. Account 13 → 10 (measured), Tenant 6 → 4 (by subtraction): 22 → 17.
2. Rebuild the tables: no AUTOINCREMENT (nothing is ever deleted from the log, so a `seq` can't come back), the unique
   pair only where `origin` is set, the outbox `WITHOUT ROWID`. Account 10 → 7, Tenant 4 → 3: 17 → 13, from each table
   measured alone. It copies the stored log, whose triggers refuse changes, so it needs a trial on a copy.
3. The coalesced queue (floor-queue) takes one more row from the Account's write: 7 → 6.

## Not measured yet
- `SCAN t USING INDEX` (a whole table in an index's order) as a fourth plan kind: agreed with platform-head, to add
  once floor-queue's sweep of rows-plans.json (63 to sweep at d34c7545a0) is well along, so the list doesn't jump
  while it's being worked.
- How often the plugin reports usage (per turn: turns per hour isn't in the record), and how often a transcript is
  appended. Both are assumed above.
- Whether the log's working/idle changes (31/h) map one to one onto githost's asleep/running.
- The per-hour estimate's denominator: a measured per-agent active-hour sum from the working/idle events.
- How many routes the other system suites reach. Their serves count already, so their traces can go through
  `findCeilings`; that's the next way to widen what's measured.
