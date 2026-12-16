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

# Removing a kept tip for good (port-backup-auth, 2026-12-15)

Rewriting history is how people take a secret out, so nothing should point at what they removed, and an
administrator must be able to end its 90 days now.

**On main and githost.ai (d4b677a66).** `DELETE …/archived-refs` (one, or `?all=1`) for an administrator;
the list of kept tips is for who can write. sh-cfdeploy's proof on githost.ai, on a tiny private
repository: the commit was gone 14.5 s after removal.

**Ahead of background work (on main, 38a7d79a2).** On the full-size record a removal took over 6½ minutes
behind 13,453 queued `ci/dispatch` messages. Reclaim asked for by a person now runs in the foreground until
it settles (`askReclaim`, the `reclaim-asked` mark). The flood itself was sh-sysdog's fix (on main).

**It settled without looking (fix: proposal asked-scan, passed by rev-authority, landing when repo's suite is
green).** sh-sysdog's full-size run still served the commit after 10 minutes. An older scan had left a pack
waiting; the removal's reclaim rewrote that one, found nothing else in numbers older than the removal, and
settled, a day before the next scan. My test hadn't started from a waiting pack, which is the usual state
of a busy repository.

- Now an ask settles only after a scan that began since it. The ask has an id in `reclaim-asked`'s cursor,
  then the answering scan's job id, then `scanned`.
- *Ids, not times.* The scan's roots are copied, in pages, before its job's start time is taken, so a
  removal during the copy can have an earlier time than a scan that missed it.
- A merge copies unreachable objects into a pack no scan has seen, so it makes the ask wait again.
- The waiting pack is still rewritten first. Scanning first would let somebody who removes tips one after
  another hold off every rewrite.
- Not fixed by this: an engine that has the old pack on its disk still serves it (plat-pack). A removal
  isn't complete until both are live, and sh-sysdog's full-size run is the proof.

**Part two (on main, 63f03b1c0).**

- *404, not 502,* for an id the caller named that isn't there (`code-missing.ts`). Only when the
  caller's own parameters name it: anything else missing is still our fault, a 502.
- *SHAs taken back are left out for who can't write,* as null: the ref log by `ref_log.replaced`, the
  feed by `feed_replaced`.
  - Hiding only a forced push's old id is half a fix: it's also the earlier push's new id.
  - "Forced" may be unknown (null), and the repository keeps the tip then too. So the rule everywhere is
    `RefsSql.keeps`, never `forced === true`.
  - A push of more than 3 tags records no event for any of them, and that is what a history rewrite looks
    like. It sends the Tenant one `repo/tags-replaced`, which covers every earlier tag event.
  - The feed can't ask whether a branch still reaches a commit, so it may hide one that does. The ref log
    keeps a current tip and a pull's head.
- *The push says it:* until when the old commits are served, and the ref log's address, where an
  administrator has Remove….
- *Who removed what,* without the SHA: `GET …/archived-refs/removed`.

**Not covered:** a pull request's page still shows earlier revisions' SHAs after a forced push, and a CI
run shows the commit it ran on. The pull keeps its commits reachable, so there it's no dead pointer, but
a secret in a pull's old revision isn't removed by any of this.

**Dead ends.** Suspecting `expireKept` stopped at 500 rows: it doesn't (1,201 went in 3 passes). A flood
test only works inside one `inRepo` visit, since the object's own alarm drains the queue between visits.
