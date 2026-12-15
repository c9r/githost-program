# Watches and overlap in the Repo Domain (collab-watches-port)

## Handover (keep current: where it stands, what's owed)

*collab-watches-port, 2026-12-15.*

- **Watches, stage 1:** proposed on githost `proposal/collab-port/watches-1` @ 2b9781a18, off project/platform with its tip merged in. plat-actors is reviewing it, and plat-git the Inbox part. Full apps/repo suite on the merged tree: 835 passed, 1 skipped. rest: 82 passed. Root typecheck is clean.
- **Overlap, stage 2:** not started. collab-lead funds about $15 more once watches is proposed. Design is below.
- **Owed before the switch.** These are features on main today, deferred here, not dropped (collab-lead):
  - **The push's `remote:` overlap lines.** These matter most, because agents read them at push time. plat-actors named the place: a `messages: string[]` on git-receive's report, written as side-band 2 before report-status. Tell plat-actors when work on it starts.
  - **Quiet reordering:** a board drag that only changes the order key rings no watch. It needs the record index's changed_keys per file. The record aspect is now on project/platform, so it can be built on that.
  - **rest's PUT/DELETE `/repos/:o/:r/watches/:id`:** these must now call the Repo's watches client. The Inbox no longer takes watch writes, so there's one way in. rest's GET /user/watches still reads the Inbox's list. This belongs to whoever owns rest's watches (plat-fetch); I'll tell them.
  - **MCP's watch, unwatch and watches tools:** they wrap rest, so they follow it.
  - **The built-in AGENTS.md watch for agents with open work** (the gateway's `collab.watched_path_changed`). It belongs with overlap, which knows who has open work.

## Stage 1: watches (what's built)

The code is in `apps/repo/src/watches/` and `migrations/watches-repo/`. The migration directory is named `watches-repo` because `migrations/watches` is the Inbox's.

- **Tables:**
  - `watches` (account, watch id, ref, globs);
  - `watch_globs`, indexed by each glob's literal prefix, as in the gateway;
  - `watch_pending`, updates waiting to ring;
  - `watches_versions`;
  - `watches_marks`, holding the ring mark and the sweep due time.
  - ref `''` is the default branch, resolved at push time, so a renamed default branch keeps its watches.
- **Routes:** GET /watches, GET/PUT/DELETE /watches/:id, GET /watches/:id/versions and POST …/versions/restore.
  - Each is can() once, with `contents:read` (readers may watch, as on the gateway), then local SQL.
  - A watch is always the caller's own.
  - Caps: 10 globs a watch and 1,000 a repository (422 past either).
- **Undo:** a replaced or removed watch is kept as a version (`watch/<account>/<id>`). Restore works after removal too, and what a restore replaces is kept in turn. watches/sweep removes expired versions, as decisions' sweep does.
- **The Inbox's copy (agreed with plat-git):** writes go through the outbox stream, in the write's transaction, as `inbox/watch-put {repoId, watchId, ref, paths}` and `inbox/watch-delete {repoId, watchId}`. The Inbox's stream receiver applies them.
  - The Inbox's watches are keyed by (repo_id, watch_id), Inbox watches migration 0002, rebuilt empty. Before this, two repositories' watches with one id collided.
  - The Inbox's direct PUT and DELETE /watches routes are gone; GET stays.
- **The push hook (agreed with plat-actors):**
  - `Refs.Command.changed: {paths ≤ 1,000, oids | null, truncated} | null`.
  - git-service builds it from the engine's receive `paths` (overlap.rs: paths plus reverted, with blob oids), capped there. The old Repo dropped them.
  - commitFiles passes its edits.
  - `RefsOps.apply` calls `WatchesOps.refMoved` per applied ref, inside its transaction. That's O(1): two point reads and at most two inserts, then watches/ring is armed by its mark.
- **The ring step** (cost 1; usually 0):
  - It takes the oldest pending update and matches it in one indexed read plus globs in memory.
  - It puts at most 50 `inbox/delivery` items on the outbox: reason "watch", a WatchMatch, the repository's current visibility, and `admin: false`. The pusher is never told.
  - Facets carry each path's blob when the push gave them, so the Inbox's settle sees a change that was set back as no change.
  - The Inbox already does hold-until-read and widening (slots), and drops a watcher who lost read at settle (plat-git: `checked`, via /reach/roles).
- **Unknown and truncated paths (plat-actors' condition: never read as "only these"):**
  - Truncated rings every watch on the ref, wide: the matched paths, or none ("Watched files changed on main").
  - Unknown (null) covers merges, queue landings and restores. The step asks the engine once: `mergeability` with `methods: []` and `paths: 1000`, which gives merge base..after. A new branch is measured from the default tip.
  - A refusal, or five failed reads, rings wide.
  - So merge-path needed no change.
- **Tests:**
  - test/watches.test.ts: the gateway's glob cases lifted, plus writes, caps, versions and restore, the Inbox copy items, ringing, self-skip, branch versus default, facets, paging past 50, wide, the engine read, refusal and retries.
  - Fixtures in test/fixtures/watches.ts, replayed by the client test and against the Domain (collab-http).
  - The Inbox stream fixture `repoStreamsAWatchPutAndRemoved` replaces the PUT fixture. rest's fake now reads `OWNER_WATCH`.

## Decisions and departures

- **One way into the Inbox copy.** The outbox stream, not a second call: a failed second call would let the copy drift, and the route stays at one can() and no other subrequest.
- **v of a watch's facets is the push's time** (`at`), as the gateway's notify consumer gave it.
- **The notification's event id** is `r<repoId>.w<pending seq>`; the Inbox adds `#<watchId>`.

## Stage 2: overlap (plan, not built)

- `branch_paths` (ref, path, pusher, last push) and `branch_work`, written from `changed` in a coalesced overlap/fold step. That covers non-default branches and refs/pull/n/head, and excludes the queue's refs.
- Measured against a pull's base: merge/compute's existing mergeability call adds `paths: 1000` and hands the list to `OverlapOps.measured`. That's +0 subrequests (plat-actors agreed; mark it truncated at the cap).
- Forgotten when a branch is deleted or a pull is merged or closed. A stale sweep after 30 days, paged.
- Reads: GET /overlaps?ref=|path= (≤ 50 rows), and the pull page's list in web's PullOverlap shape.
- collab.overlap events go to both sides' agents, deduplicated per (ref pair, path set).
- Then the `remote:` lines (owed, above).
