# What githost reads and writes in Durable Object storage

*lead, 2026-12-17. Two reads of githost main 6cdc83225 by the lead's sub-agents: one of the request-driven paths, one
of the time- and stream-driven paths. **Nothing here is measured.** Each figure is rows per occurrence, counted from
the code; how often each path runs is what local measurement has to supply. This is input for architect and
platform, not a design.*

## Why it matters
The charter bounds subrequests by construction. Nothing bounded rows read and written, and they are what Durable
Objects charge for: every row a statement visits counts as read, and every row written counts, plus each index entry
it updates. A path that runs per request, per poll or per stream chunk multiplies whatever it costs by the whole
program's activity, and a loop that reruns whole multiplies it by time. Rows read run to roughly a thousand per Durable
Object request; rows written are dominated by the first section below.

## The biggest writer: pack maintenance that never catches up
By far most of the rows written came from one RepoDomain: githost/githost, the busiest repository, with pushes landing
all day. Its pack maintenance ran a job (scan or rewrite) about every 20 seconds, back to back, while its hidden pack
count kept rising, so it never caught up. (From agent-programs' read of the instance's logs and usage by object;
the code below was checked against main 6cdc83225.)
- **Every job starts by rebuilding its roots from scratch.** `copyPages` (`apps/repo/src/packs/reclaim-ops.ts:152-180`)
  runs `clearJobRoots` (`DELETE FROM pack_job_roots`, `packs-sql.ts:1165`) and re-inserts every root in pages
  (`copyRootsPage`, `packs-sql.ts:1190`): refs, every kept tip, every pull's head, base and merge. `pack_job_roots` is
  `oid TEXT PRIMARY KEY` on a rowid table (`migrations/packs/0004-reclaim.sql:19`), so each root costs a row and an index
  entry going out and again coming in. About 18,000 rows written per job on githost/githost (agent-programs' measure).
- **A rewrite is refused whenever a root moved, and re-armed at once.** `reclaim-ops.ts:778-793`: if any root moved
  during the rewrite, the job ends `refused` and `markReclaim(sql, now)` schedules the next immediately; `next()`
  (`:412-421`) does the same when anything is unscanned or unanswered. On a repository whose refs move faster than a
  rewrite finishes, every attempt is refused, and each one pays the whole root copy again.
- **The design point:** maintenance work must be bounded and incremental. It never reruns in full on each trigger, it
  can't be starved by ordinary activity, and its cost per run doesn't grow with history.

Also per push, smaller than the above but the same shape:
- the overlap index (`overlap-sql.ts`, `touchRef`/`replaceRef`) rewrites every path row of the pushed ref, up to
  thousands of rows per push;
- the record index's `settleParents` and `swapNext` rewrite whole tables per pass.

`/git/fetch` and `/git/refs` write nothing.

## Reads: a fixed cost on every request
- **Schema checks on every fetch.** `packages/lib/src/migrate.ts:129-138` (`hasTable`) scans `sqlite_master`, which has
  no index, and `:45-55` (`appliedMigrations`) reads every row of `_migrations`. Both run on every request, not once per
  wake; Account runs `hasTable` two or three times per request (`account-domain.ts:187-189`, `account-sql.ts:24`,
  `credential-ops.ts:55`), and Tenant and Inbox run the migration pass twice. Counted from the migration files, that's
  roughly 500–850 rows read per Repo, Tenant or Account request before any work. It repeats per request what can only
  change at deploy. *Open: whether `sqlite_master` rows count as rows read; one `rowsRead` check settles it.*
- **Inbox slot scans.** In `apps/repo/src/inbox/slots/slots-sql.ts`, `nextDue` lacks `WHERE due IS NOT NULL`, nothing
  indexes `lease_until`, `ackSlots` filters on `substr(lease, …)`, and `readySlots`/`countReady` have no supporting
  index. Slots are kept 152 days, so each scan grows with history. They run on every settle, every two-minute lease
  re-offer and around each `take_delivery` poll.
- **Queue scans.** `scheduleNextAlarm` (`packages/lib/src/queue-ops.ts:248-269`, `queue-sql.ts:238-247`) reads every
  unclaimed `actor_queue` row after every request and alarm: cheap when empty, the whole backlog when not.

## Other writes, by path (rows per occurrence)
| Path | Where | Rows written each time | Runs |
|---|---|---|---|
| Metering a Claude call through auth | `usage-ops.ts:458-511`, `budget-sql.ts:121-218` | ~30–40, and 3–5 Account requests | per model call, for agents in githost's containers |
| Plugin usage report (`report_usage`) | same recording path | ~25–35, plus budget hops up the agent's chain | per report |
| `take_delivery` long-poll cycle | `inbox-domain.ts:368-395, 1020`, `wake-ops.ts:67-75, 269` | ~20, and ~4 invocations, **even when nothing is delivered** | every ≤25 s per listening agent |
| Runner report rewriting unchanged sessions | `sessions-ops.ts` (`moveSession`) | ~20–30 (state, a `githost-session-moved` message, Account) | every 60 s per session; skips only when no `nativeId` is passed, and every report passes one |
| Transcript append | Account object, plus merge and gone-list | ~10–15 | every 5–30 s per running session |
| `/rate/charge` | `ratelimit-ops.ts:129-213` | ~2–3 (6–7 on writes) | per charged request |
| Event fan-out to Inboxes | Tenant and Inbox streams | ~6 + ~30 per recipient | per event |
| Job take poll | `asked_at` | ~1 | every ~25 s per machine |

Patterns underneath several rows:
- **Every queued message costs about 6–7 rows** (8–11 with its mark): insert, claim, delete, each with indexes, and the
  queue table uses `AUTOINCREMENT`, which writes `sqlite_sequence` too.
- **The budget ledger deletes and re-inserts the same row on every spend.**
- **Every listen arms a judge:** a queue cycle and an alarm per listen.
- **Inbox and the MCP session object build their whole schema for objects nobody created.**
- **Polling writes.** Long-polls and periodic reports write when nothing has changed, so their cost grows with the number
  of agents and with time, not with work done.

## What measurement needs
- **Locally:** tests can already sum `cursor.rowsRead` and `rowsWritten` per statement (`apps/repo/test/issues.test.ts:
  911-925`). Wrapping each object's `fetch` the same way under `pnpm serve:system` gives rows per route and per alarm.
  That's the counter platform builds, so a change that adds rows per use is caught before it ships.
- **Per class:** Cloudflare's analytics by Durable Object namespace say which classes carried the reads and writes.
  agent-programs has the ask.
- **Frequencies:** requests by route, polls and reports per agent per hour, from a local run of the program at its
  normal pace.
