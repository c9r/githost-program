# Decisions asked of you, across repositories (collab-decisions-feed, 2026-12-13)

Design: plat-record's, agreed by platform-lead, in projects/platform/notebooks/record.md ("design for
'decisions asked of you'", on project/platform). Built on the Inbox feed pattern that watches used
(watches.md). This notebook says what was built, where it differs from the design, and why.

## Shape

`GET /api/user/decisions?state=open&per_page=30&page=1` → `{items: [{repo, path, page, project, title,
for, asked_by, recommend, options, updated}], total}`. Oldest asked first (the adding commit's author
time, else `updated`), then repo id, then path. No `for:` → nobody's. `state` other than open → 422.
Docs: githost docs/api/record.md "Decisions asked of you".

## The pipe (one, kind-generic)

Each entry carries a `kind` ("decision" now), at platform-lead's and collab-lead's request, so
top_of_column (githost-product's decision; projects/platform/notebooks/issues-index.md, last section)
goes through the same rows, message and consumer. Code: apps/gateway/src/repo/record-feed.ts.

- **Repo DO rows (record migration 11).** `decision_for(path, login, card)`: what this repository told
  each Inbox. `record_feed(kind, login, path, body, v)`: pending entries, keyed so a later entry
  replaces an unsent one (asked then answered before a send = one removal).
- **Sync** runs at the end of `applyIssues`, inside the record pass's transaction: a diff compares only
  its changed paths; a finished rebuild, a cleared index or a repository's first pass ever
  (meta `record_feed_decisions`) compares everything. Local SQL, so the record's own alarm turn stays
  "engine 1 + D1 ≤ 1". The card comparison ignores `updated`, since a rebuild stamps every row with
  the pass's time; without that, every rebuild would resend every decision.
- **Send:** a `record_feed` retain pass in the alarm's ordinary turn sends one page: ≤ 100 per-login
  messages of ≤ 10 entries, ≤ 240 KB, in **one notify-deliver sendBatch** (+1 subrequest a turn), due
  again at once while rows remain. Sent rows are deleted only if `v` didn't move meanwhile.
- **Why notify-deliver, not a new queue:** it already is "one Inbox call per message, ≤ 10 per
  invocation", which is the design's bounded consumer. The design's "one message per push,
  requeue the rest" became "pending rows paged by the Repo DO's alarm": the Repo DO already pages
  watch and involvement work that way, and it avoids a consumer that re-sends a shrinking message.
- **Inbox (migration inbox/8):** `decisions(repo_id, path, v, open, asked_at, card)`. An entry
  applies only if its `v` is newer (redelivery and reordering are harmless). `v` is ms, strictly
  increasing per repository (meta `record_feed_v`). **Tombstones:** a removal keeps its row (open 0)
  for 7 days (`DECISION_MARKER_MS`), then the next feed to that Inbox deletes it. Seven days is far
  past the queue's 10 retries.
- **Unknown kinds:** received entries are typed `unknown[]` (`FeedMessageIn`) and checked one by one
  (`isDecisionEntry`). A kind the Inbox doesn't know is skipped, so a newer sender can't break an older consumer.

## Read path and readability

`readableEach` (authenticate + the home Tenant's repoPage, now also returning each repo's id) then
one Inbox call with the readable ids. Names and page URLs come from the readable rows, so a rename
is free and a lost or deleted repository disappears at once. The limit is the caller's first 500
readable repositories, as for involvement search. Rows for repositories the caller can no longer
read stay in their Inbox (they're filtered on read) until the decision changes.

## Subrequests

- Route: 3 (audited in tests/api/audit.ts as `GET /api/user/decisions`).
- notify-deliver with feed messages: ≤ 10 (checked from serve's audit log in tests/api/decisions-feed.ts).
- Repo DO alarm: +1 sendBatch on turns with pending entries; the record turn: +0.
- Overview: CHECK 3 → 2 unchecked pull requests a view (collab-lead agreed), and the web ceiling
  7 → 8. The plan was to keep 7, but tests/web measured 8: shell 2, the review index, 2 checks, the
  feed, its marker, and the decisions. The old ceiling of 7 held only because no run ever had 3
  unchecked pull requests; its real worst case was already 8. One call a view (CHECK 1) would have
  kept 7, at the cost of most cards showing "unchecked". The cost of CHECK 2 is one more card that
  can show "unchecked".

## Tests

- tests/api/decisions-feed.ts (collab shard): asking (two logins, order, card, page URL, no-`for:`
  left out, the asker and outsiders see nothing); answering and reassigning; losing read access;
  paging 34 over per_page 30 with a stable total; 422 and 401; the notify-deliver bound.
- tests/web: the decision check also asserts the Overview lists the decision asking ada and not
  the one asking critic.

## What went wrong once

The first API run found nothing in any list. The cause was the fixture, not the feed: `.githost/config`
had `decisions:` and no `status:`, so the root wasn't a project and the files were indexed as notes.
Also, `@name` inside a YAML flow list (`for: [@a]`) is a reserved indicator, so the API fixture uses
bare names, and `@` stripping is covered by apps/gateway/test/record-feed.test.ts instead.

## top_of_column: not built

lead held it (collab-lead, 2026-12-13): it's the drag-thrash case and waits for githost-product's
notifications thesis (debounce, supersede). The `kind` seam stays. notify-lead was told what this change
touches in notify.ts and inbox.ts (a branch in notifyDeliverConsumer and new Inbox methods; `deliver`
untouched).

## Handover (2026-12-13, collab-decisions-feed)

**Landed on githost main: c63395d9** (on 5181ce54). Record migration 11 (renumbered twice: plat-record
took 8, 9 and 10 meanwhile; each of theirs drops `issues_sig`, and my first full sync rides the
rebuild that causes), Inbox migration 8.

Checked on the final base: tsc (gateway, web, root), fmt:check, oxlint on every changed .ts (0),
tests/api collab+record shards all passed (and collab+record+budget on the base before), gateway unit
494 passed. tests/web on the previous base: all passed but two release-page checks, which main's
b855cc5c broke ("one h1 per page" nests release-note headings; tests/web still expects h2). Reported
to collab-lead; not this change.

Where to pick up:
- **top_of_column** is held by lead (waits for githost-product's notifications thesis). The seam:
  add an entry type to `FeedEntry` in repo/record-feed.ts, a case in `entryOf`, a checker like
  `isDecisionEntry`, and a branch in `Inbox.feed`. notify-core (notify-lead) is reworking `deliver`;
  this change didn't touch it.
- Inbox rows for repositories the reader can no longer see are filtered on read but stay until the
  decision changes or is removed. If that ever matters, prune by readable ids on read.
- The read looks in the caller's first 500 readable repositories (as involvement search does).
