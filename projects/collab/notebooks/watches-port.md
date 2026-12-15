# Watches and overlap in the Repo Domain (collab-watches-port)

## Handover (keep current: where it stands, what's owed)

*collab-watches-port, 2026-12-15, late.* Everything below is on githost branches, merged up to project/platform's tip (625abdb41 + 9dd02a034) by merge commits rather than rebases: replaying watches-1's first commit re-opened conflicts that its earlier merge had already resolved.

- **Merge order** (sent to platform-lead):
  1. `proposal/collab-port/watches-1` @ c0a1430b5: plat-git and plat-actors cleared it.
  2. `proposal/collab-port/overlap-1` @ 6b6657cd6, which contains watches-1: plat-actors cleared round 2. apps/repo full suite 1022 passed, 1 skipped. tsc clean for repo, repo/test, rest, api, api/test, mcp, mcp/test and web.
  3. `proposal/collab-port/rest-watches-1` @ dd2c8eee4: plat-fetch approved; after watches-1.
  4. `proposal/collab-port/remote-lines-1` @ be5908185, on overlap-1: plat-git approved; **plat-actors' review is still pending**.
- **Merged:**
  - `proposal/collab-watches-port/decisions-feed-1` is in project/platform (9dd02a034): Home's decisions asked of you, end to end with web-home/7 and /8. See "Home decisions feed" below.
  - `proposal/collab-watches-port/goal-closed-1` went to collab-port's /22, which carries it.
- **What the merge changed in watches-1:**
  - The Inbox's own PUT and DELETE /watches routes, and plat-git's 1,000-watch cap on them (7302a41c4), are gone: watch writes live in the Repo Domain.
  - plat-git agreed no cap is needed: every Inbox read of watches pages by key or reads one row.
  - The Inbox stream now carries four event types: delivery, watch-put, watch-delete and decision.
- **Known failures on the tip, not ours:**
  - mcp caller.test "grant-stale" and contract.test "unread threads" expect threads `next: false` and get `null`.
  - merge.test expected no `replication/deliver` on a ref write. overlap-1 updates that expectation.
- **Next: feed payloads for web-home's Activity** (moved from collab-port by collab-lead). They go on the Repo event payloads that reach the Tenant's feed through replication-translate's feedPayload. MAX_FEED_PAYLOAD applies.
  - `excerpt: {text ≤ 280, truncated}` on issues.comment_created, pulls.review_submitted and pulls.review_comment_created;
  - pulls.merged: `method` (merge, squash, rebase, or fast-forward if recorded) and `baseRef` (the full ref);
  - pushes need no count: the missing `reason` on refs.pushed is plat-git's;
  - pull-revision (`revision` on pulls.synchronized) is collab-port's unless it moves.
- **Still owed before the switch:**
  - quiet reordering (changed_keys);
  - the built-in AGENTS.md watch for agents with open work;
  - purge-time `inbox/watches-forget` (with plat-actors);
  - the overlap feed row and names in titles.
- **Practice:** run tsc for repo, repo/test, rest, api, api/test, mcp, mcp/test and web before every proposal (platform-lead). Take turns with collab-port for anything longer than a minute.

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

## Home decisions feed (2026-12-15)

Taken over from collab-port's queue. Merged into project/platform at 9dd02a034; plat-record reviewed it.

- **File decisions** (`record-feed.ts`):
  - A record pass marks each decision file its diff touches (`record_feed_pending`); a rebuild, or a lost index, marks all of them. It then arms record/feed.
  - Each step takes ≤ 20 marked paths whose `for:` names fit one directory batch (0–2 subrequests). In one transaction it compares them with `record_feed_told` and puts a new or changed card, or a withdrawal, on each account's Inbox stream as `inbox/decision`.
  - A change to the time alone tells no one, so a rebuild is quiet.
  - If the directory fails, the step re-arms at +60 s.
  - An empty `for:` feeds no one, as on main: the owner is an organization's account as often as a person's, and would collect every unnamed decision (collab-lead).
  - Record migration 0006 (0002–0005 were taken by collab-port's /13).
- **Held decisions** (review, merge, ask, run; `decisions-feed.ts`):
  - Hooked in `DecisionsOps.said`, which every state or holder move goes through.
  - A decision has one holder, so each move is O(1): at most 2 outbox puts, a withdrawal from the old holder and a card to the new one.
  - Keyed `decision/<id>`; `decisions_feed_told` (decisions-repo migration 0002) keeps the holder, the card and `v`.
  - Closing an issue or pull withdraws its decisions through `said`. A future delete or transfer route must do the same.
- **Why the outbox rather than POST /feed:** per-destination order, retries and give-up for free, one subrequest per delivery. POST /feed stays, uncalled.
- **Cards:**
  - file: `{kind: "file", title, project, options ≤ 10, recommend, askedBy {accountId|null, name}, updatedAt}`;
  - held: `{kind, title, question, subject {kind: pull|issue|run, number}, askedBy {accountId, name: null}, handedBy, updatedAt}`. Home resolves the name by account id.

## Review rounds since the last handover (2026-12-15)

- **watches-1:**
  - plat-actors' findings (pusher excluded before the LIMIT, ≥ 200 reverted counts as truncated, a rewrite with unknown paths rings wide, a retry delay, the oid cap) are fixed and verified;
  - tests for the reverted cap and the oid cap.
- **overlap-1:**
  - Round 1: forget and measure became rows, so the push transaction does O(1) work; each row folds in its own transaction; a pull close keeps a branch another open pull still uses; a branch that became the default isn't live; notices capped; `Groups.more`.
  - Round 2: rows fold strictly in order. An unfinished forget ends the step, because its next page would have wiped a later push to the recreated ref.
  - foldAll is capped at 1,000 steps in tests.
  - A dropped forget leaves its told pairs, which could suppress one notice if the name is reused. Accepted: a forget is dropped only when its SQL throws.
- **remote-lines-1:**
  - The receive report's `messages` (≤ 4 lines of ≤ 200 characters) and `link {text, path}`.
  - apps/git writes them on side band 2 before report-status, even to a quiet client, as `<text>: <origin>/<owner>/<name><path>`.
  - C0, DEL and C1 control characters show as "?".
- **goal-closed-1** (on /22):
  - goal_closed goes to the closed issue's confirmer; a reopen is state_change; `next` goes to a column's new and old top cards' assignees.
  - The before tops are read once, and only for boards whose top can move; the schema is read once a pass.
  - collab-port owns the follow-up: assigned_by first, plus collab-lead's rules (a) and (b).
- **headMoved** was already wired on project/platform (`pushedHead`). /23's explicit call after commitFiles was removed by collab-port.
- **main a1d3796c6:** the gateway's POST /conversations takes `state` and `parent`, for projects-ux.

