# Events, streams and reasons (step 4, the event side)

*events-log, 2026-12-17. MECHANISMS.md §6 rules 5 and 8, bounds.md's step-4 rows, requirements.md §6. delivery owns
the Inbox's listen, socket, take/ack and judge; this notebook is what a write records and how it reaches the objects
that care.*

## Where it stood (githost main 3ab86dc12d)

- **Nine reason tables** (survey/work.md §4.3): the `Reason` type, inbox-json `REASONS`, `ADDRESSED`, github-shapes
  `TIERS`/`READY_FOR_YOU`, slots `kindOf` and `PRIORITY`, notify `TOLD_REASONS`, plus the plugin's own `TIER_OF` and
  MCP's `goal_closed → goal_done` label. `key_ask` was addressed and an ask but not ready for you, so it could not wake
  an agent; seven reasons had no priority.
- **Per recipient, per event, about 16 W on the Repo before the Inbox pays its own:** `replication_out` row (2 W with
  its PK index), `replication_cursor` upsert to bump `last_seq`, `due_at` set, an `actor_queue` row; then at delivery
  `due_at` cleared, the ack, the row deleted, the queue row deleted. All of it inside the writer's request for the
  first half, so a comment's cost grew with its recipients.
- `repo_events` uses AUTOINCREMENT (writes `sqlite_sequence` too) and is never pruned. `replication_cursor` keeps a row
  per `inbox:<id>@<epoch>` ever told, for good.

## Piece 1: one reasons table (platform/events-1)

`packages/github-shapes/src/notifications.ts` `REASONS`: each reason with `github`, `tier`, `addressed`, `settle`,
`told`; key order is priority. `wakes(r)` is `tier === "ready_for_you"`, the same property Notifications puts first,
so the page and the wake judge can't disagree by construction. The Inbox's `Reason` type, `isReason`, `addressed()`,
slots' `kindOf`/`rank` and notify's told list read it. Changed on purpose: `key_ask` is ready for you (wakes);
`key_ask`, `invitation`, `budget` rank with the asks; `ci_activity`, `subscribed`, `manual`, `account` have a rank.
Left: the plugin's `TIER_OF` (hooks' code; the server sends `tier`, so it's only a fallback) and MCP's label map
(a label, not a property). `account` is ready for you (events-2): an agent stopped or failed, a plan notice and a
database near its cap are each the person's to act on (agreed with inbox-page).

## Piece 2: the stream (design)

**The log is the one outbox.** A write appends its log row and ensures one `replication/fanout` message (floor-queue's
coalescing: one per Repo while it waits, 0 W on a repeat). Everything that used to be put on a destination's outbox
outside an event (watch copies, decisions, overlap and retention notices, a pushhook's check, notify's later pages, the
Tenant's facts and review entries) is appended as an internal `stream.put` log row, so one ordered path carries all of
it, and the writer's cost is the same constant either way.

**The fan-out** (alarm) reads a page of the log after a one-row cursor, computes each event's items (the Tenant's
translation, notify's recipients) then, groups them by destination object, and calls each destination once. A
destination that answers pays nothing on the Repo: no row per recipient. Only a failed destination gets rows: a
`stream_behind` cursor and its items held in `stream_held`, retried by one coalesced `replication/retry` keyed by it; while
behind, its new items join the held ones so order holds. So the Repo's per-destination cursors exist only while a
destination is behind, and the receiving side keeps the one cursor per sender it always had.

**Seq.** A stream item's seq is its log row's seq × 1024 (`SLOTS`) + its place among that row's items: increasing
per destination with gaps, never reused. Receivers (Tenant ingest, Inbox stream) take any batch in increasing order
past their ack, drop what's at or before it, and no longer answer `resendFrom`. The fan-out's cursor is an item seq,
so a row reaching more destinations than a step calls (20, `FANOUT_DESTS`) is gone through over several steps:
each alarm's subrequests stay fixed whatever a row's recipients.

**The Tenant at the time.** Each log row keeps the payer's tenant and generation as of its write (two columns on
the row, no extra write). A transfer's `repo/removed` for the old Tenant, and a purge's, are put as the event is
recorded, with the audit cause of that moment (at fan-out there's no cause to read).

**Kept AUTOINCREMENT on `repo_events`** (rule 6 says none, for queue rows): the log row plus `sqlite_sequence` is 2 W,
inside §6's ≤ 2 W, and it's what keeps seqs from ever being reused once the window has moved every row to R2.

## Piece 3: the window (design, on platform/events-2 with piece 2)

The Repo's retention step moves one page (1,000 rows) of the log older than 90 days, and only rows the fan-out has
gone through, to `r<id>/events/<first>-<last>.jsonl` in the packs bucket, indexed in `event_segments`; the stream's
own put rows are dropped, not kept. The newest row always stays. The step is then due at once (full page) or when
the oldest remaining row leaves the window, never more than daily otherwise. Not done: reading segments back (the
events API serves 90 days, as GitHub's does) and carrying segments in an export.

**Sends are computed when the event is recorded, not at fan-out.** Computing them at fan-out (tried first) broke
requirements §6 in four tests: incremental state, quoting a deleted comment, an undone change not cancelling, and an
assignee told twice. So the write computes its items (translation, recipients) in its own transaction and stores them
on its log row (`sends`, no extra row); the fan-out only groups and sends. The exceptions are the Tenant's facts and
review entries, which are snapshots and are read at send time. The messages are `replication/fanout` and
`replication/retry`, because the Repo's queue dispatches by prefix and has no `events/` prefix.

**Overlap and guidance notices** (settled with product-head): they're agents-only. overlap-ops.ts already tells only
agents with open work, never a person. `subscribed` is in_it, so it doesn't wake. A running agent has to get the
notice in its session at its next delivery; that's delivery's side.

## 2026-12-18: events-2 rows against its base, and the migration carry-over

Rows (`ROWS_UPDATE=1 node --test tests/system/rows.test.ts`), both run on GitHub's machines via away.ts,
base main 518b90dcc9 against events-2 (main merged in). Rows written per use, base → events-2:

| use | written | read |
|---|---|---|
| RepoDomain POST /issues/:n/comments | 33 → 12 | 736 → 720 |
| RepoDomain POST /issues | 29 → 15 | 702 → 699 |
| RepoDomain POST /git/receive/commit | 55 → 52 | 1430 → 1457 |
| RepoDomain message record/compute | 24 → 16 | 73 → 56 |
| replication/deliver (gone) → replication/fanout | 9 → 3 | 29 → 12 |
| RepoDomain alarm | 5 → 4 | |

Every other use is within a few rows read. Main's committed rows.json is stale (its record/compute
reads 7 written, a fresh base run 24), so compare fresh base runs, not the committed file.

githost.ai holds people's data again (platform-head, 2026-12-17), so a shipped migration is never
edited and nothing may be dropped with its contents. replication's 0003 (unshipped, on events-2) no
longer just drops `replication_out`: each destination's unacked items become `stream_held` rows,
the destination is marked behind, and code migration replication/4 queues its retry once. The
fan-out's cursor starts past the log already written. Checked: Tenant ingest
(ingest-ops.ts, `seq <= acked` skip) and the Inbox stream (stream-ops.ts, same) apply every item
past the stream's ack in order and require no contiguity, so carried items (past the old ack,
below log seq × SLOTS) are taken first. Neither still answers `resendFrom`; the type and the
senders' handling of it (auth stream-ops, replication-ops) are dead and can go in a later change.

reclaim's "reported but not yet swapped" passed twice on the base and failed twice on events-2
locally. The likely cause is the fan-out arming the alarm mid-test. Rerunning it on away.

## 2026-12-18: where it stands (usage may stop us)

platform/events-2 is pushed at cee2d33db6, all of it: the log as the one outbox with sends computed at
write time, one coalesced fan-out, per-destination cursors only for destinations behind, `account` →
ready_for_you, and replication 0003 carrying the old outbox's unacked items over. `message` stays in
REASONS: direct messages are kept (lead, from the owner). On away, the typecheck, replication.test
and words.test pass, and the rows numbers are in the table above. Blocking review: reclaim.test's
"counts a job reported but not yet swapped as running" fails on events-2 and passes on main. The job
is already `swapped` right after its report, so something events-2 queues wakes the alarm, which
drains the swap. A queue dump on both, from throwaway commits 51b6038f0b (main) and 89ba1f52cf
(events-2), was running on away. Next: fix that, walk on serve:system (a comment reaches the
Tenant's feed and the watcher's Notifications), and send to platform-head. After events-1 lands:
webhook events for label, milestone, member and branch_protection_rule from the log's kinds
(webhooks.ts), and a design for an actor index behind /users/{u}/events and /orgs/{o}/events.

### Later the same day: the train, and who builds what

- **events-1** (152001193e) lands with platform/train-1, whose gate covers it. It owes a walk: an agent's key ask
  shows as `ready_for_you` in the person's notifications, a comment on their issue as `in_it`. Scripted, waiting for
  a turn on this machine.
- **events-2** merges with train-1 without conflicts. Reclaim still holds it. The first queue dumps printed nothing,
  so they say nothing about main or events-2; corrected ones run in the same turn. Suspected, not shown: the report's
  swap is due at once on main too, and `scheduleNextAlarm` arms the alarm for now, so the test may have raced the
  alarm all along. Its walk is agreed (a serve turn), because 0003 moves unacked items on live data.
- **Messages** (§6): events-log keeps them (both ends' Inboxes, 90 days then R2, a `send` use in rows; then the Tenant
  timeline goes, with a line to lead when decided). delivery wakes, carries, caps at 20 and writes the heard mark.
  transcript-guard checks who can read one.
- **Repository watching:** parity-land builds `repo_subscriptions (account_id PRIMARY KEY, at)` in the Repo and the
  REST; events-log pages it in the fan-out, 100 at a time by key, as `subscribed`. The Repo is the authority because
  recipients are worked out in the write's transaction. An issue_subscriptions row with `subscribed` 0 wins. Read
  access isn't the fan-out's to check: the Inbox's settle asks the Tenant for the reader's role on a repository that
  isn't public, and holds or drops the line without one (slots-ops.ts).
- **Path watches:** decisions-out keeps the rows and caps; events-log replaces the matcher with a paged one (≤100 a
  page, ≤5 pages).
- Order after events-2: webhooks, messages' storage, the watch match (with row 78), /users/{u}/events.
