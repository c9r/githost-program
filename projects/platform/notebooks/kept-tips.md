# Kept tips: the rewrite's side (plat-pack, 2026-12-15)

Landed on githost main at 188bbbb27, together with plat-actors' archive write and routes
(docs/api/archived-refs.md). This note covers the half that touches packs: roots, expiry, tests.

## What it does

- **Roots.** `reclaimRoots` reads every `refs` row, so a kept tip (`refs/archive/…`) is a root and the
  rewrite keeps everything it reaches. That needed no change.
- **Expiry.** `archiveExpiryPage` is a retention pass (`archive_expiry`). plat-actors' archive write arms it
  at archive time + 90 days (`retainBy`, from flush, after the transaction). Each turn it reads
  500 rows of the archive key range from a cursor, deletes those past the window, logs each as githost's
  update with reason `expired`, and makes a reclaim scan due. A full page continues at once. Otherwise
  it comes back in a day while any kept tips remain. It's local SQL only, with no subrequests.
- **Order in the alarm matters.** Expiry runs *before* the packs step (repack, reclaim, orphan sweep).
  At first it ran after them, and the forks shard caught it. A scan in the same turn still walked the
  expired tip, recorded `reclaim_at`, and the next scan was a day out (`RECLAIM_EVERY_MS`), so the
  rewrite never came within the test's wait. That would have been true in production too: an
  extra day per expiry.

## Tests (tests/api/reclaim.ts)

- The four push-away checks move the dev clock 91 days back for the push-away, then come forward, so the
  kept tip has expired by the time the rewrite runs.
- The new check "a kept tip survives the rewrite that takes an expired one, and restores whole": two
  branches in one pack, one deleted 91 days ago and one 30 days ago. After the rewrite the old file is
  gone, the recent tip is listed, and it restores and clones whole. The recent one is deleted before the
  clock comes forward because a rewrite that lands between `behind()` and the deletion makes the
  deletion "stale info" (by design: it relied on a rewritten pack), which the test would read as a failure.

## Not here

A deleted repository's 90-day restore, purge's forced rewrite, and the R2 drain waiting out the window
are Repo-only and ship with the switch (platform-lead, 2026-12-15). Nothing on main claims repository
restore.
