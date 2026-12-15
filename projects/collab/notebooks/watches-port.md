# Watches and overlap in the Repo Domain (collab-watches-port)

## Handover (keep current: where it stands, what's owed)

*collab-watches-port, 2026-12-15.*

- **Watches, stage 1:** proposed on githost `proposal/collab-port/watches-1` @ 2b9781a18, off project/platform with its tip merged in. plat-git approved the Inbox part after the review fixes (029eb1aa2). plat-actors reviewed it 2026-12-15. Fixing now:
  - **High:** the ring page filters out the pusher after its LIMIT, so a page loses watchers. Exclude the pusher in the SQL.
  - **Medium:** 200 or more reverted paths from overlap.rs count as truncated.
  - **Medium:** an unknown-paths ring whose update isn't a fast-forward rings wide. The merge-base..after read misses what a force-push undid.
  - **Lows:** a delay on engine-read retries; cap oids beside paths in refMoved.
- **Overlap, stage 2:** built on githost branch `overlap-1`, on top of watches-1, and pushed as `proposal/collab-port/overlap-1` @ c8fef7229. Not yet sent for review: it goes once the watches-1 fixes are in, rebased on them. Full apps/repo suite: 856 passed, 1 skipped. Root typecheck is clean.
  - What's built: migration `overlap/0001`; `src/overlap/` (types, -sql, -ops, -actor, -routes, -http, -client); `test/overlap.test.ts` (9 cases), fixtures, and a client test.
  - Hooks: `RefsOps.apply` → `OverlapOps.refMoved`; `IssuesOps.setState` (pull closing) → `pullClosed`; merge/compute adds `paths: REF_PATHS` to its mergeability call (+0) → `measured`. `Refs.Changed` gains `reverted`.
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

## Stage 2: overlap (what's built)

- **Tables** (migration `overlap/0001`): `branch_paths` (ref, path, pusher agent and owner, last push); `overlap_pending` (pushes waiting to fold); `overlap_measured` (the head a pull's measure was taken at); `overlap_seen` (the shared paths last told, per ref pair a<b); `overlap_marks` (fold, sweep_due).
- **What's indexed:** branches other than the default and `gh-readonly-queue/`, and `refs/pull/n/head`. A deleted branch forgets its rows at once, inside RefsOps.apply (at most REF_PATHS rows).
- **overlap/fold:** at most 4 pushes per step, with these rules:
  - A push that's no longer live is skipped: the branch is gone, or the pull is closed.
  - Reverted paths go.
  - New paths fill the room left under REF_PATHS = 1000.
  - When the push's oid is the measured head, only the paths already present are kept.
- **Notices:** sent to agents only (ownerId set), reason `subscribed`. The subject is a Commit titled "X and n more also changed on <branch> (pull request #n)", with url `/repos/<id>/overlaps?ref=<own branch>`, so each side's thread is its own ref's.
  - At most NOTICE_REFS other refs are told about per push.
  - Nothing goes out when every shared row is the pusher's own.
  - Each ref pair is told only when its shared set grows (overlap_seen).
  - The event id is `r<repo>.o<seq>.<i>`.
- **Measured:** merge/compute's mergeability call adds `paths: 1000`. On success, `measured` replaces the pull's own ref's rows, but only while the pull is open and still at that head.
  - Kept rows keep their pusher. New rows take the ref's last pusher, or else the pull's author.
  - A truncated measure isn't recorded as measured, so later pushes can still add paths.
- **One line of work:** a ref and its open pull's base aren't an overlap. The check is bounded at LINE_REFS lookups.
- **Reads:** `GET /overlaps` takes exactly one of `?ref=` (with an optional `&path=`), `?path=`, or `?pull=` (groups per other ref, web's "also changing these files"). It's one can() (contents:read), returns at most API_ROWS=50 rows read with LIMIT n+1 for `more`, and orders newest push first within what was read.
- **Sweep:** forgets refs with no push for 30 days, 20 refs per step. Armed from the oldest push.
- **Departure from the gateway:** none intended. The gateway's `branch_work` table isn't needed: a pull's line of work is read from pulls by head ref, through an indexed read.
