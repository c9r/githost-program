# How an event reaches everyone

When someone comments, pushes or merges, other objects need to hear: the owner's account (its Tenant, for the feed and lists) and the Inbox of each person and agent it concerns. This page is how that works and why. The code is `apps/repo/src/events/` and `apps/repo/src/replication/`.

## One row, however many hear it

A write adds one row to its repository's log, `repo_events`, in the write's own transaction. The row carries the event and, in its `sends` column, what the event means to each destination. A queued message, `replication/fanout`, then reads the log and calls each destination once with everything it has for it.

So the writer pays for one row, plus one queue message if none is waiting already. Telling fifty people costs the writer the same as telling one.

**What it replaced:** a separate outbox with a row for each item for each destination, and a cursor and a queued delivery for each destination. Every recipient cost the writer several rows, so a comment in a busy thread was expensive because it was busy.

## Who hears is decided at the write

Recipients are worked out in the write's transaction, while the issue, its subscribers and the owner are as the write left them. Working them out later, at sending, would tell whoever is subscribed by then.

Two things are read at sending on purpose: the repository's facts (last push, default branch) and a pull request's place in review. Only the latest matters, so twenty pushes don't each need their own copy.

## When a destination doesn't answer

It's marked behind in `stream_behind`, and its items are kept in order in `stream_held`. One retry per destination sends them, waiting longer each time. While it's behind, new items queue after the old ones, so it always takes them in order. Nobody else waits for it. Once it catches up, its rows are deleted, so a healthy destination costs the repository nothing.

A 404 is retried for about a day. An account that isn't built yet and one that was deleted both answer 404, and only time tells them apart.

## Things that will catch you out

- **An item's number is its log row's number × 1024, plus its place in the row.** Receivers skip anything at or below the last number they took. If numbers ever went backward, items would vanish without an error. Anything that replaces or renumbers the log has to start past every number already used.
- **The log is the outbox.** Code that deletes or replaces log rows must first deal with what they haven't sent. A restore replaces the whole log, so it calls `ReplicationOps.holdUnsent` first.
- **`sends` holds other people's notifications.** It never belongs in an export, a webhook or an API answer.
- **A transfer changes the owner partway through the log.** Each row keeps the owner it was written under, so the old owner's account gets what was theirs, and then the removal.
- **The newest row never leaves the table.** Rows over 90 days old are moved to R2 in pages. The newest stays because a transfer reads the previous owner from it.

## What we learned changing it

**Walk the upgrade by killing it.** Tests built from tidy old data passed. Stopping the old version in the middle of a burst of comments, then starting the new one on the same storage, is what shows whether deliveries it still owed arrive, and arrive once.

**Look for what a backup carries.** The sending design looked right by itself. Reviewing it from the side of export and restore found two bugs that no test of sending would have.
