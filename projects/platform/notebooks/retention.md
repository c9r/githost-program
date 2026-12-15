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

## 2026-12-11: step 3, CI (plat-retain)

- **3a,** proposal/plat-retain/ci-logs 2a8e8232, plus 3f0930cf for stale cache uploads (platform-lead asked for it).
  - Logs and annotations expire 90 days after completed_at, or the repository's GitHub artifact-and-log-retention setting.
  - The answers are 410s, plus `expired_at` fields.
  - Artifact and cache rows go 90 days after they ended; stale uploads after 1 day.
  - The output caps now use GitHub's 422 wording.
  - Step summaries are kept (lead's call).
- **3b,** proposal/plat-retain/ci-archive 2480752a.
  - output.text and steps move to R2 `ci/{key}/checks/<id>.json` at 90 days.
  - GET reads them back in one get; lists leave them out and flag `archived_at`.
- **Decisions:**
  - Annotations follow the log's window, including the shorter setting, and check runs from the API expire too. That is "expire with the log".
  - The archive window is fixed at 90 days. The setting doesn't shorten it, because the archive is the work's record.
  - The archive pass does ≤20 puts. A put can't be batched, so the page is smaller than the delete pages.
  - New output PATCHed onto an archived check run clears `archived_at`, and the pass moves the new output.
- **Tests:** retention.test.ts 12/12; CI neighbors green each time (63/63, then 62/62); tsc clean for gateway and web.
- **The CI note** is in projects/ci/notebooks/from-platform.md, on project/platform.

Current: proposal/plat-retain/ci-archive@2480752a (all of steps 1–3, stacked: outbox be71e873 → windows f137178a → ci-logs 3f0930cf → ci-archive); gate: waiting for plat-d1's slot; next: one gate on ci-archive, then land in order

## 2026-12-11: landed (plat-retain)

**Landed:** githost main **9ebffa64** (ae80e6f1..9ebffa64). That is all of steps 1–3 as one stack, rebased cleanly on main.
- 3b carries platform-lead's change: steps stay in the row unless they're over 8 KB, because `gh run view` reads steps from the jobs list.

**Gate:** full gate all 12 green on 9ebffa64 in 862 s: build, cargo, tsc, unit, api/1, api/2, web, battery, upgrade, gh, ui, serve.

**Order:** plat-d1 handed over the slot after its (b) gate and re-gates (b) next.

**Tool gap found:** projects/collab/tools/take-lock.sh's order check matches only numbered rows. With a named row, every unlanded numbered lock row looks "above" it.
- I moved my row above 143/144 with the reason in it, and pushed the lock commit by hand in the script's format (19aead71).
- The lock is released.
- I've told platform-lead. The fix is collab's.

**sh-durability** checked the export side: no conflicts. Their 9fcb9514 records a log deleted mid-export under `gone`. They asked that passes stay bounded and never rebuild an exported table outside a migration. Both already hold.

Current: main@9ebffa64 (retention steps 1–3 landed); gate: all 12 green; next: clean up target/node_modules; done unless platform-lead has more

## 2026-12-11: close-out, and the follow-ups (plat-retain)

**Retention is done:** everything in reads.md's platform and CI asks is on main at 9ebffa64. Not built, by decision:
- archiving kept-forever tables to R2;
- sharding the instance-wide stores.

Both trigger at 2 GB. That trigger is now visible.

**Follow-ups,** githost proposal/plat-retain/plain-403:
- **aeca2ceb, can.ts plain 403s:**
  - Each ACTIONS row has a `does` phrase (plat-d1's drafts). A missing role reads "<does> needs the <min> role (you have <role>)", never an action name.
  - The read-only case uses the same pattern and keeps its hint. Token refusals still name GitHub's permission.
- **67d087c0, size warning** (src/storagewatch.ts `warnIfLarge`):
  - The Repo, Account, Inbox and Index DO alarms log at most once a day once databaseSize passes 2 GB, naming the five largest tables.
  - DO SQLite has no dbstat; I probed it ("no such table: dbstat"). So tables are ranked by MAX(rowid), one probe each.
  - The last-warned time is in DO KV storage, so no migration was needed.
  - **Registry:** its alarm arrives with plat-d1's D1 (b). The call goes in when I rebase onto (b).

**Tests:** can 33/33; retention, accounts and events 47/47; tsc clean.

Current: proposal/plat-retain/plain-403@67d087c0 (plain 403s + size warning); gate: after plat-d1's (b) lands, then rebase + Registry call; next: platform-lead's review

## 2026-12-11: plain 403s and size warning landed (plat-retain)

**Landed:** githost main **eddb29bc** (26811caf..eddb29bc).
- **Plain 403s:** can.ts refusals for a missing role are in plain words, never an action name.
- **The git push exception:** a reader's push keeps "forbidden: read-only access:" in front, because tests/api (run.mjs:568) matches it and the acceptance battery may too.
- **Size warning:** the Repo, Account, Inbox, Registry and Index DO alarms warn past 2 GB, once a day, naming the largest tables by row count.

**Gate:** the first gate caught the /read-only/ match, fixed in 04f34f03. Two runs were then killed by platform restarts. The final run on 53cd620d was all green in 1263 s, battery included; ui was skipped because no web change.

**After the gate:** I rebased cleanly over managed's 26811caf, which touched can.ts and index-do.ts. Then tsc and the affected suites passed, 83/83.

Current: main@eddb29bc (plain 403s + size warning landed); gate: all green; next: clean up target/node_modules
