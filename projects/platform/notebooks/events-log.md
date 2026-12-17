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

**Seq.** A stream item's seq is its log row's seq × 64 + its index in that row's items: increasing per destination
with gaps, never reused (a transfer no longer restarts it). Receivers (Tenant ingest, Inbox stream) take any batch in
increasing order past their ack, drop what's at or before it, and no longer answer `resendFrom`.

**The Tenant at the time.** Each log row keeps the payer's tenant and generation as of its write, so a page that
straddles a transfer sends each side's items to the right Tenant without looking ahead.

Assumed, not checked: recipients computed at fan-out (usually milliseconds after the write) rather than in the write's
transaction see the item's state a moment later (an assignee removed in between isn't told of the comment before).
GitHub's own notifications are asynchronous in the same way; I judge it doesn't matter.
