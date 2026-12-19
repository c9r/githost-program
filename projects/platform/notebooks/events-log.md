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
(a label, not a property). `account` is ready for you (events-2): an agent stopped or failed, a plan notice and a
database near its cap are each the person's to act on.

## Piece 2: the stream (design)

**The log is the one outbox.** A write appends its log row and ensures one `replication/fanout` message (floor-queue's
coalescing: one per Repo while it waits, 0 W on a repeat). Everything that used to be put on a destination's outbox
outside an event (watch copies, decisions, overlap and retention notices, a pushhook's check, notify's later pages, the
Tenant's facts and review entries) is appended as an internal `stream.put` log row, so one ordered path carries all of
it, and the writer's cost is the same constant either way.

**The fan-out** (alarm) reads a page of the log after a one-row cursor, computes each event's items (the Tenant's
translation, notify's recipients) then, groups them by destination object, and calls each destination once. A
destination that answers pays nothing on the Repo: no row per recipient. Only a failed destination gets rows: a
`stream_behind` cursor and its items held in `stream_held`, retried by one coalesced `replication/retry` keyed by it; while
behind, its new items join the held ones so order holds. So the Repo's per-destination cursors exist only while a
destination is behind, and the receiving side keeps the one cursor per sender it always had.

**Seq.** A stream item's seq is its log row's seq × 1024 (`SLOTS`) + its place among that row's items: increasing
per destination with gaps, never reused. Receivers (Tenant ingest, Inbox stream) take any batch in increasing order
past their ack, drop what's at or before it, and no longer answer `resendFrom`. The fan-out's cursor is an item seq,
so a row reaching more destinations than a step calls (20, `FANOUT_DESTS`) is gone through over several steps:
each alarm's subrequests stay fixed whatever a row's recipients.

**The Tenant at the time.** Each log row keeps the payer's tenant and generation as of its write (two columns on
the row, no extra write). A transfer's `repo/removed` for the old Tenant, and a purge's, are put as the event is
recorded, with the audit cause of that moment (at fan-out there's no cause to read).

**Kept AUTOINCREMENT on `repo_events`** (rule 6 says none, for queue rows): the log row plus `sqlite_sequence` is 2 W,
inside §6's ≤ 2 W, and it's what keeps seqs from ever being reused once the window has moved every row to R2.

## Piece 3: the window (design, on platform/events-2 with piece 2)

The Repo's retention step moves one page (1,000 rows) of the log older than 90 days, and only rows the fan-out has
gone through, to `r<id>/events/<first>-<last>.jsonl` in the packs bucket, indexed in `event_segments`; the stream's
own put rows are dropped, not kept. The newest row always stays. The step is then due at once (full page) or when
the oldest remaining row leaves the window, never more than daily otherwise. Not done: reading segments back (the
events API serves 90 days, as GitHub's does) and carrying segments in an export.

**Sends are computed when the event is recorded, not at fan-out.** Computing them at fan-out (tried first) broke
requirements §6 in four tests: incremental state, quoting a deleted comment, an undone change not cancelling, and an
assignee told twice. So the write computes its items (translation, recipients) in its own transaction and stores them
on its log row (`sends`, no extra row); the fan-out only groups and sends. The exceptions are the Tenant's facts and
review entries, which are snapshots and are read at send time. The messages are `replication/fanout` and
`replication/retry`, because the Repo's queue dispatches by prefix and has no `events/` prefix.

**Overlap and guidance notices** (settled with product-head): they're agents-only. overlap-ops.ts already tells only
agents with open work, never a person. `subscribed` is in_it, so it doesn't wake. A running agent has to get the
notice in its session at its next delivery; that's delivery's side.

## 2026-12-18: events-2 rows against its base, and the migration carry-over

Rows (`ROWS_UPDATE=1 node --test tests/system/rows.test.ts`), both run on GitHub's machines via away.ts,
base main 518b90dcc9 against events-2 (main merged in). Rows written per use, base → events-2:

| use | written | read |
|---|---|---|
| RepoDomain POST /issues/:n/comments | 33 → 12 | 736 → 720 |
| RepoDomain POST /issues | 29 → 15 | 702 → 699 |
| RepoDomain POST /git/receive/commit | 55 → 52 | 1430 → 1457 |
| RepoDomain message record/compute | 24 → 16 | 73 → 56 |
| replication/deliver (gone) → replication/fanout | 9 → 3 | 29 → 12 |
| RepoDomain alarm | 5 → 4 | |

Every other use is within a few rows read. Main's committed rows.json is stale (its record/compute
reads 7 written, a fresh base run 24), so compare fresh base runs, not the committed file.

githost.ai holds people's data, so a shipped migration is never
edited and nothing may be dropped with its contents. replication's 0003 (unshipped, on events-2) no
longer just drops `replication_out`: each destination's unacked items become `stream_held` rows,
the destination is marked behind, and code migration replication/4 queues its retry once. The
fan-out's cursor starts past the log already written. Checked: Tenant ingest
(ingest-ops.ts, `seq <= acked` skip) and the Inbox stream (stream-ops.ts, same) apply every item
past the stream's ack in order and require no contiguity, so carried items (past the old ack,
below log seq × SLOTS) are taken first. Neither still answers `resendFrom`; the type and the
senders' handling of it (auth stream-ops, replication-ops) are dead and can go in a later change.

reclaim's "reported but not yet swapped" passed twice on the base and failed twice on events-2
locally. The likely cause is the fan-out arming the alarm mid-test. Rerunning it on away.

## 2026-12-18: where it stands

**events-1** (152001193e, the reasons table) lands with platform/train-1. No migration.

**events-2** (platform/events-2, ea2f6f19e3) merges cleanly with the train. Before it lands: typecheck, the reclaim,
replication and words tests, the rows suite on the merged commit, and the walk. All but rows are queued as one turn.

- **Reclaim's "reported but not yet swapped" raced the alarm.** A report queues its swap due at once, and the queue
  dump on events-2 showed the Repo's alarm already draining when the report came, so the swap ran before the test
  looked. Swapping promptly is right. The test now records the report and takes the swap off the queue in one
  synchronous step. Why main usually won isn't shown: probably because main's delivery waits on a call there, where
  the fan-out only holds items for a destination it knows is behind.
- **An upgraded repository would have stalled.** Main queues a `replication/deliver` per pending delivery, and events-2
  has no receiver for it. A queued type without a receiver throws, which holds its lane with backoff, and the fan-out
  and retries share that lane. Migration replication/4 now deletes them; what they were for is carried over as held.
  Every test started from a fresh object, so none saw it. replication.test has one that starts from the old tables.
- **The walk is an upgrade:** the train's code killed (SIGKILL) during a burst of comments, then events-2 on the same
  storage: nothing lost, nothing twice, nothing left held.

**Next, in order, and what's settled about each:**

1. **Webhook events.** The log already records `issues.label_*`, `issues.milestone_*` and `protection.*`, so `label`,
   `milestone` and `branch_protection_rule` need only the mapping and GitHub's body (github-shapes' webhooks.ts, the
   Repo's webhooks-body.ts). They land first, on platform/webhooks-1, which doesn't need events-2. `member` isn't
   recorded: collaborators change in the owner's Tenant, which tells the Repo nothing, so it needs that path.
2. **Messages' storage** (MECHANISMS.md §6). A copy in both ends' Inboxes, 90 days in rows and then R2, and a `send`
   use in rows. People and agents use `send` for quick questions and coordination, so it stays throughout: the Tenant
   timeline's copy goes only once the Inbox copy serves what the agent page reads from it. delivery wakes the
   recipient, carries the message, raises the cap to 20 and writes the heard mark on the sender's copy.
   Readers: the two ends, and the chain above each end that's an agent, as it stands when they ask; full credentials
   only; the same 404 for anyone else. Each copy holds the whole message, so a read checks one Inbox's account and
   its chain: the caller's own Inbox, or for an agent's copy the chain as its home Tenant has it now (ChainSql in the
   Inbox is the chain as the agent's credential last said it, and can lag). Not auth's requireReader, which refuses
   anyone who isn't an agent. transcript-guard adds a message to transcript-private.test.ts.
3. **Path watches' match,** paged off the push's event (≤100 watches a page, ≤5 pages), with
   `GET notifications/threads/:id/subscription`. decisions-out keeps the rows and caps.
4. **Repository watching's fan-out.** parity-land builds `repo_subscriptions (account_id PRIMARY KEY, at)` and the REST;
   the fan-out pages it 100 at a time by key, as `subscribed`. The Repo holds it, not the Inbox, because recipients are
   worked out in the write's transaction. An issue_subscriptions row with `subscribed` 0 wins. The fan-out doesn't check
   read access: the Inbox's settle asks the Tenant for the reader's role on a repository that isn't public, and holds
   or drops the line without one (slots-ops.ts).
5. **/users/{u}/events and /orgs/{o}/events.** The log is per repository, so these need an index by actor whose reads
   stay bounded. The design comes first.

## 2026-12-18, later: the landing tree, webhooks, and Home's two reads

Branches now: `one-event-log` (was events-1 and events-2), `webhooks-labels-milestones-protection`, and
`home-ready-and-visits` on top of both. The entries above use the old names.

**Rows on one-event-log against main** (both on GitHub's machines, written): a comment 33 → 12, an issue 29 → 15, a
push 54 → 51, the fan-out 3 a message where a delivery was 10. Nothing else of the 41 uses moved beyond a few rows read.

**Webhooks.** Three tests failed and the code was right each time. Naming an unknown label on an issue makes it, so
`label created` is told between the issue's own events. And the tests deleted things at 1970 times: the aspect's clean-up
then purged the row before its delivery was prepared, and the body fell back to the raw event. Date what a test deletes now.

**Home's read 4, what's asked of you** (`GET /api/v3/user/ready`). An ask is columns on its slot, derived from the facets
in the same row write, with a partial index over the live ones.

- **SQLite doesn't skip with `(ask, repo_id) > (?, ?)`** on a three-column index: it starts at the group it should pass and
  reads it all (`.scanstats on`: 60 rows for 60 asks). Two seeks, the next repository of this kind and else the next
  kind, read one row each. The plan says `SEARCH` either way, so only a count of rows shows it; the cost test did.
- **One function answers the api route and the page** (`readyForYou` in @githost/rest). The architect asked for the check
  in the api route with the page using that route; web has no binding to api and calls @githost/rest itself, so sharing
  the function is the same check with one call fewer. The Tenant takes web's `reach` claim too, and bounds every
  caller but repo's own `authorize` to what its viewer may see (it named api before, so a new caller would have been
  unbounded).
- **At most 7 owners a read:** 8 would have made it api's most expensive route (13 subrequests; the ceiling is 12).
  `more` says some were left out. A Tenant that doesn't answer fails the read.
- **What was asked before the columns existed** is read off the same facets by a migration. A review given left no mark on
  the request then, so a request stands only when nobody has reviewed since: it can miss one, never offer an answered one.
- Not in it yet: runs waiting for approval (the Inbox's `decisions`), and a team's review request, which tells no member.

**Read 5, the visit.** The middleware's unread count becomes `POST /visit` when someone opens a page: a document request,
not a prefetch, a post or an island. `Astro.locals.visit` is null when it's unknown.

**Next:** land the first two together once the walks pass on GitHub's machines (an upgrade from what's deployed, cut off by SIGKILL;
and a real receiver hearing eleven webhooks), then Home's reads, then read 6. After that the order above, from 2.

## 2026-12-18, evening: checked, and waiting its turn on main

Branches, each on the one before: `landing` (the log and the webhooks), `home-ready-and-visits`, `team-review-requests`,
`home-landed`. They go to main in that order, after floor-schema's train and floor-queue's queue change. The log's
migration drops tables older code reads, so its upgrade walk runs again from a server that has the queue change first.

**The upgrade walk passed:** a server killed with four deliveries owed sent all four after the upgrade, the feed held
three rows for three comments, and nothing was left held, behind or queued. **The webhooks walk passed:** a real receiver
had 11 of 11 signed deliveries. **Home's walk passed** its 11 checks, the standing asks surviving the upgrade among them.

**What checking found in Home's asks, all fixed with a test:**
- Asking someone else to review marked the asker as asked too. `NotifyState.actorChange` takes who's named.
- Edited words didn't reach the copy of a person who was asked and did the editing. Copies now go to everyone asked whom an
  edit can reach. Someone asked through a team gets no words, since an edit couldn't find their copy to correct it.

**A wiki sends nothing.** Its log is its own (wiki/wiki.ts): the Tenant doesn't list it, and its edits are its parent's to
tell. In the old shape the notifying came after the recorder's wiki check. Here `sendsOf` does both before it, so the check
is in `sendsOf` and in `put`, the two ways anything gets onto the log for sending.

**Read 6, what was merged** (`home-landed`). One row per outcome (an issue closed by a merge, else the pull, else a
repository's direct pushes), holding its counts by quarter hour as JSON, kept nine days.
- **Why not a row per day:** a reader's day starts at their own midnight, and every zone's offset is a multiple of a
  quarter hour. So quarters add up to anyone's day and UTC days don't.
- **json_each's rows count as rows read** in a Durable Object's SQL. Adding the quarters up in SQL took a merge to 19 rows
  read; adding them in code takes 6 read and 3 written, flat however long the history.
- Pages and the API say "merged" and "pushed", never "landed", which stays a name in the code.
- The route (`GET /user/home/merged`) uses the owner bounds in agents-routes' Home totals, so it lands after those.
- Goals aren't in it: they wait for agent-life's goal record.

**Merging main into a chain of branches:** tests/parity clashes every time, because its citations move. Take the incoming
side of the clashing parts only, then `node scripts/parity-repoint.ts`. Taking a whole file from one side lost main's rows.

**Filling read 6's tables happens outside the migration.** The first version scanned the feed in the migration: it has no
index by time, so the cost grew with the feed, and a migration that throws leaves the account's object answering nothing.
Now the migration notes the feed's last seq, and `landed/fill` messages count back from there, 500 events each, until a
page is older than nine days. A page that fails is the queue's to retry, and reads say `partial` until it's done.

Timed on GitHub's machines on a feed of 300,000 events, all of them inside the nine days and 120,000 of them landings, far
more than any account has: the migration took under a millisecond, a page 58 ms on average and 122 ms at worst, and all
601 pages 35 s, between which the account answers as usual. A test makes a page fail, and the account still answers.

**A blocker's hint names people by id** (`fix/blockers-name-who`). The merge gate runs in the Repo, which holds no logins,
so its hints had lost who reported a check and who owns the code. The blocker carries ids, and the API and MCP add logins.

**Home's stops and spend are on main** (ce17401d4a), so `home-landed` now holds the route for what was merged as well.

**A git clean-up replaced this clone's shared pack with private copies of 2.8 GB.** `gc.auto 0` and a `.keep` beside the
shared pack prevent it. `cp -c` of the shared pack, then `git repack -a -d -k`, undoes it.

## 2026-12-18, night: restores, the queue's rows, and collaborators' webhook

**A restore and the log.** The log is now the outbox too, so a repository restored from a backup must not send again what it
had sent, and must not lose what it hadn't.
- What hasn't gone out is held before the restored rows are written (`ReplicationOps.holdUnsent`, in restore-ops.ts).
- An export leaves out what each event was going to send, and a restored event has no payer of its own.
- The log's numbers go on from the highest ever used, the old outbox's included. A destination accepts a gap in them and
  refuses a number it has seen.

**Rows read/written, measured on GitHub by the `rows` suite** with the event log and the cheaper queue together, against the
queue alone:

| | queue alone | with the event log |
| --- | --- | --- |
| a comment | 70 / 30 | 56 / 11 |
| an issue | 57 / 27 | 50 / 14 |
| a push's commit | 108 / 47 | 110 / 42 |
| `record/compute` | 49 / 15 | 38 / 7 |
| the Inbox's settle | 27 / 11 | 17 / 5 |
| sending (`replication/deliver`, now `replication/fanout`) | 27 / 9 | 9 / 3 |

**The upgrade walk** kills a running githost with deliveries still owed, starts the new code on the same storage, and looks
for them. Four were owed, and none were left after. It ran on an earlier merge of both changes, so it runs again on the one
that lands.

**`member`, GitHub's webhook for collaborators** (`feat/member-webhook`).
- The Tenant owns who collaborates, and a webhook goes out from its repository. So the Tenant queues a message in the
  same transaction as the change, and it makes one call to the Repo, which records one event.
- The Tenant repeats a call whose answer was lost, so the Repo looks for the same change in its newest 100 events. Past
  that, a webhook could come twice, as GitHub's may.
- It goes to no feed. Who collaborates is for people with a role in the repository, and a feed reaches more than them.
- An invitation sends nothing until it's accepted.
- `tests/api/repo-hooks.ts` sends `label`, `milestone`, `branch_protection_rule` and `member` to a receiver and checks each.
  It was written tonight and hasn't run yet.

**An API run's failures were lost to `tail -250`.** Print every FAIL line first, then the end of the log.

**`git add -A` after a merge that stopped commits its conflict markers.** Look at `git diff --name-only --diff-filter=U` first.

## 2026-12-19: Home's "what merged", reshaped to Home's row budget (settled, builds after the event log)

architect set Home's first screen at 650 rows for 4 owners, and "what merged" gets at most 25 an owner. The branch keeps
a row per outcome with its nine days of quarter hours, which fits. Its read doesn't: 41 outcomes to find 20 the reader
sees, a repository row each for the total, a rank check per repository (json_each counts its rows too), and a title
read per outcome. That's well over 100, estimated, not measured.

Settled with architect, design-chief, home-feed and platform-head:
- **An owner the reader owns** (always Home's case; Home reads only owners the person owns, `whose.ts`): the owner's
  total row plus the newest 10 outcomes straight from the index, whether there are more, and each title kept on its
  row, written by the rename event. About 1 + 11 + a few rows.
- **A member's Home:** what their own agents merged in that organization, at most 10, and whether there are more.
  Nothing else of the organization's, and no total. "Their own agents" are the ones Home already reads for that
  organization (the Tenant's creatorId read, keyed as the listing's creator read is), and "what they merged" means
  pulls they authored, not whoever merged them, which is often a person or the queue. An index on the outcome rows by
  (author, newest): 10 rows a read, one more index entry a merge. A member's organization counts toward Home's 3 owners.
- **Anyone else reading the route:** a total over the repositories they can see, at most 10 of them. At the cap it
  says "in 10 of the 30 repositories you can see", counted from what they see.
- **No `partial`.** The branch's flag was set when more of the owner's repositories had merges than one read covers,
  hidden ones included, so it revealed activity in repositories the reader can't see. It goes.
- "Merged", never "landed", wherever people read it.

## 2026-12-19: the event log's checks before it lands

- **The gate refuses `as unknown as`** (scripts/sources.ts). The branch-rule webhook had two; it now checks the recorded
  rule's shape.
- **Every queued message type the rows round reaches declares `rows`.** The fan-out's: 60 read, 40 written, from what a
  step can do at most (33 log rows, the cursor, the repository, 20 destinations behind).
- **`collab`'s repository events check missed one quick review request, twice.** `api/2` passes on main. floor-queue
  proved the queue keeps a rerun asked for while a message runs (`queue-rerun-requests.test.ts`), so that isn't it. The
  fan-out now reads where the log ends after its calls, not from its page, and a test writes mid-call. A probe is
  timing when the review events show.
- **A script run under `bash -e` quits on the first failure.** `away.ts` runs commands that way, so print the failures
  before the command that fails, or start with `set +e`. And `away.ts` keeps a log only of a job that fails.

## 2026-12-19: the event log is on main (7517a6d423)

- **How it went in.** `land.ts --away` passed everything of this change's on GitHub several times, but main moved under
  it each time, and each re-merge brought new conflicts or new tests reading the old outbox. The last run's checks
  failed only on main's own failures: rows-declared for `/reach/compare` (access-set), the web suite's unrequested
  upload page (repo-actions), and two unlisted migrations. platform-head allowed a plain fast-forward of the merge
  after `check.ts --types` on that exact commit, which passed.
- **What main kept adding that touches this change:** tests that read `replication_out` (overlaps, record,
  subscriptions, default-checks), new outbox users (`recordChecks` for default-branch checks, notify's rewrite pages),
  new protection-rule moves (a moved rule's old pattern now records its deletion with its settings), and new migrations
  missing from `recorded-migrations.json`. Each re-merge: grep `replication_out\|ReplicationSql.append`, typecheck
  src and test, and add any key the recorded-migrations test names.
- **Not walked again.** The upgrade walk passed on an earlier merge of the same change. This exact merge wasn't walked.
- **Next:** `feat/member-webhook`, then GET /ready, which replaces Home's and Notifications' `feed/pull` reads. Agreed
  with inbox-page before it lands: `since`, `?limit=` (at most 20), kinds "incident", "notice" and "failed" besides the
  asks, an optional `times`, ordered incident → gone wrong → asked by name → waiting on you, longest waiting first. Still
  to settle: a pull request by one of the reader's agents that waits on the reader has no ask unless a review was
  requested.
