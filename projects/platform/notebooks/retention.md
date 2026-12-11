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

## 2026-12-11: step 1 reviewed; step 2 written (plat-retain)

**Step 1:** platform-lead read cc05ea0f and asked for `_retention` as a numbered migration, not made on use (the upgrade suite compares fresh against upgraded SQLite). That is now retention/1 in the Repo and Account lists, and in NOT_EXPORTED, at be71e873. The gate waits for plat-d1's (b) gate. The row is in LANDING.md (740757e).

**Step 2,** githost proposal/plat-retain/windows f137178a, on the outbox branch:
- **hook_deliveries:** 30 days past delivered_at, plus the 500 per hook.
  - Bodies stop at 65,536 characters with a marker.
  - **Found on the way:** a redelivery of a cut body sent the cut text, which isn't valid JSON. Now a cut request is rebuilt from its event while the outbox holds it (7 days). After that, POST …/attempts answers 422 (`redeliverable` on the row from Repo.hookDelivery). That costs no new subrequest: the API already makes this DO call.
  - Rows from before the marker, cut silently at 256,000, count as cut too.
- **Inbox threads:** 152 days (5 months) after updated_at, read or not. The Inbox DO had no alarm; it has one now. Migration inbox/2 indexes updated_at. `deliver` arms the pass.
- **PATs:** deleted 90 days after they ended, the earlier of revoked_at and expires_at.
  - The time is an expression, so migration account/2 indexes it (a partial expression index, kind 'p'), and the pass uses exactly that expression.
  - Minting with an expiry, revokeToken and revokeAll arm the pass.
  - Sessions already go when new ones are minted.
- **retention.ts `pruneByTime`:** for tables whose time isn't in key order (threads get updated; token end times). It reads at most a page through the index, plus one probe for the next due time.

**Tests:** retention.test.ts 8/8; events, accounts, harden-tokens, token-live, migrate, export, session and v3 59/59; tsc clean.

Current: proposal/plat-retain/windows@f137178a (hooks/inbox/PAT windows, on outbox@be71e873); gate: outbox waits for plat-d1 (b); next: step 3 CI
