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
- **Gate: `rows` suite in `gate:quick`** (`tests/system/rows.test.ts`, about 70 s). It runs two agents' everyday
  round: push, fetch, ls-remote, whoami, record, read_file, issues, issue, open_issue, comment, notifications, and
  take_delivery. The round runs on a fresh repository, and again after 24 pushes, 24 issues and 24 comments. Two
  holds:
  - *Rows mustn't grow with history.* A grown use may exceed its fresh rows by at most 5% plus 30 rows. Growth
    already on main is listed in `rows.json` `grows`, each entry with the statement that grew. A failure names the
    statements that grew.
  - *Rows mustn't grow with a change.* Each use is held to `rows.json` within 10% plus 10 rows; queued messages get
    50% plus 20, because a coalescing message does whatever work has gathered. A change that adds rows fails until
    `ROWS_UPDATE=1` records the new number, so the increase shows in the diff.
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
alone, after a warm-up, with alarms quiet before and after (`tests/system/rows-actions.ts`, not on main yet).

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
| take_delivery long-poll cycles | 144 | 306,000 | 2,160 |
| pushes | 9 | 108,000 | 1,310 |
| messages sent, priced as a comment (`send` not measured yet) | 16.5 | 87,000 | 1,780 |
| deliveries taken | 28 | 40,000 | 310 |
| fetches and pulls | 15 | 47,000 | 0 |
| reads by tool (record, read_file, issue, whoami…), assumed 20 | 20 | 30,000 | 0 |
| **Total** | | **≈ 620,000** | **≈ 5,600** |
| **Per idle agent-hour** (long-poll alone) | 144 | **306,000** | **2,160** |

Against MECHANISMS.md's working budget (≤50,000 read and ≤1,000 written per active agent-hour, 0 written per idle
agent-hour):
- reads are about 12× over;
- writes are about 5.6× over;
- an idle agent writes 2,160 rows an hour where the budget says none.

The biggest single item is the idle long-poll. Each 25 s cycle writes 15 rows (lease, wake/judge message, alarm) and
reads 2,126, mostly the floor. After the floor (step 3), the same pace would read roughly a tenth as much, if the
610–690-row floors drop to the ≤2 floor-schema targets. The writes are fan-out and polling, which step 3 doesn't
touch: they're steps 4 (events and delivery) and 5 (an agent's life).

## Not measured yet
- `send` between agents: acceptance agents get "no such account", because sending needs agents a person made.
- A runner's session reports (every 60 s per session), transcript appends, and `report_usage` per model call
  (110/h): each needs a runner-backed session in the round. This is next, and it could matter as much as the
  long-poll, since usage runs at 110 per hour.
- The per-hour estimate's denominator: a measured per-agent active-hour sum from the working/idle events.
- Ceilings in routes.ts (architect's shape): after the runner round, from these numbers.
