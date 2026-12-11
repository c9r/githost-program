# Retention (plat-retain)

What platform builds from reads.md "Storage audit" and PRODUCT.md "How long githost keeps things". Newest entry last.

## 2026-12-11: plan and step 1, the outbox prune (plat-retain)

**Readers of the old outbox rows, checked before pruning:**
- **The search consumer's cursor** (issues/search.ts `searchDocs`): it reads repo_events after its seq. Fix: meta `events_pruned_through`; a cursor below it gets `next: 0`, a full pass, which is the same path a label rename already takes.
- **ci_events** has no `sent` flag. It is the store behind GET actions/events, a seq cursor. platform-lead ruled it a feed: 90 days, with 410 and a resync hint for an older cursor.
- **storedEvent(seq)** (truncated payloads, hook bodies): runs only inside queue retries, well inside 7 days. Left alone.
- **MAX(seq)** (deleteRepo's seq carry-over, export/restore, search): the prune never deletes the newest event.
- **Export** carries whatever is left. Restore marks everything sent.

**Decisions:**
- **One pass runner for every window** (githost src/retention.ts):
  - `retain(storage, name, now, pass)` runs a pass when it's due, records the next due time in `_retention`, and keeps the alarm set by the earliest.
  - `retainBy` is for writers to say "due by t".
  - `prunePrefix` does one page: oldest first by key, stopping at the first row still inside the window, so a page reads at most page+1 rows.
- **`_retention` is created lazily, like `_migrations` and `_x_state`,** not as a migration entry. It is scheduling state, underscore-prefixed, so it isn't exported. Losing it costs one early pass, nothing more.
- **Arming:** the outbox calls `retainBy` when it marks rows sent, and the Repo and Account alarms run the passes. A restore runs the passes at once, because restored rows keep their own times.

**Tests:** test/retention.test.ts covers five cases: page and window, unsent and newest kept, the Repo alarm, the Account alarm, the search restart, and CI events 410. Neighbors (events, accounts, export, search-internal, ci) are green, 61/61. tsc is clean.

**Note:** pnpm install's postinstall built the engine into githost/target (574 MB) because CARGO_TARGET_DIR wasn't exported. I'll set it from now on, and delete target at the end.

Current: proposal/plat-retain/outbox@cc05ea0f (outbox 7d + ci_events 90d prune); gate: not run (asking lead); next: step 2 windows (hooks, inbox, PATs)
