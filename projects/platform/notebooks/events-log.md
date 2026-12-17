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
(a label, not a property). `account` stays machinery: whether an account notice (a leaked key) is "a failure in
something they answer for" (requirements §6) is product's to say.

## Piece 2: the stream (design)

**The log is the one outbox.** A write appends its log row and ensures one `events/fanout` message (floor-queue's
coalescing: one per Repo while it waits, 0 W on a repeat). Everything that used to be put on a destination's outbox
outside an event (watch copies, decisions, overlap and retention notices, a pushhook's check, notify's later pages, the
Tenant's facts and review entries) is appended as an internal `stream.put` log row, so one ordered path carries all of
it, and the writer's cost is the same constant either way.

**The fan-out** (alarm) reads a page of the log after a one-row cursor, computes each event's items (the Tenant's
translation, notify's recipients) then, groups them by destination object, and calls each destination once. A
destination that answers pays nothing on the Repo: no row per recipient. Only a failed destination gets rows: a
`stream_behind` cursor and its items held in `stream_held`, retried by one coalesced `stream/retry` keyed by it; while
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

**What computing at fan-out changes** (seen in tests): recipients and the Tenant's entries are read when the
fan-out runs, normally the alarm just after the write, so a write that records several events is read whole. An
issue opened with an assignee tells the assignee of both `opened` and `assigned` (one thread, settled into one
line, where before only `assigned`); a label renamed then deleted before the alarm sends its final state twice.
The Tenant's copies converge either way. Assumed, not checked: that nobody needs a feed row's title as of the
event rather than as of the fan-out (GitHub's own notifications are asynchronous the same way).
