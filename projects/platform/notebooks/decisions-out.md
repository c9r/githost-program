# decisions-out: taking the decisions mechanism out of githost

decisions-out, 2026-12-17/18. Branch `platform/decisions-out` on githost.

## Why

githost had a "decision" object: asked of someone, delegated (at most three hops), taken back, decided.
The owner asked for it gone, with nothing built in its place. What people did with it is done with
review requests, assignment, @-mentions, comments and required reviews. Handing a review on goes
through requested_reviewers: work-pages builds the web's Ask and sidebar control, and this branch adds
MCP update_pull_request `reviewers`/`remove_reviewers`.

## What went

- **Repo Domain:** the `decisions` aspect (src/decisions/: ops, rules, routes, http, client, feed,
  actor, sql), its routes and queued `decisions/sweep`, and every hook into it:
  - pulls: a review request no longer asks a review decision, and a review no longer settles one.
    `reviews.delegated_by` goes, and so does submitReview's `delegatedBy` parameter.
  - merge: auto-merge no longer checks that a merge decision holds (merge/auto and merge-path), and
    `auto_merge.decision` goes.
  - merge queue: a moved head or base no longer reopens a merge decision.
  - CI: a held run no longer asks a run_approval decision. Approving keeps the author rule, now
    `CiDispatchOps.isAuthorSide` (the old `DecisionsRules.isAuthorish`, unchanged). `changeOf`
    returns only the author.
  - issues: closing no longer withdraws decisions. `mustReach`'s `people` mode goes; only
    `mustAssign` is left.
  - packs: "an open decision" is no longer a holder of a commit (holders, reclaim, removal).
  - events: the `decisions.*` types and their `issues` permission area. The `decision` timeline
    item type goes too.
  - export/restore: the tables, `delegated_by`, and the `askedBy`/`holder` keys.
  - DirectoryPort `ended` (only decisions used it), and the Tenant's `people` flag on
    POST /reach/roles.
- **Inbox Domain:** its `decisions` list, `POST /feed`, `GET /decisions`, `GET /decisions/repos`,
  the stream's `inbox/decision` items, and the replication outbox's DecisionItem.
- **Notification reason `delegated`:** gone from Inbox.Reason, slots (kind, priority), threads'
  participating list, push copy, inbox-addressed, notify-record's TOLD_REASONS,
  github-shapes (tier and summary) and the plugin's register.ts tiers.
- **api:** rest/decisions-ops.ts, `/api/v3/repos/:o/:r/decisions[/:id]` (GET, POST),
  `/api/user/decisions`, packages/rest/src/decisions.ts and its export, rest events' decisions area,
  GraphQL `PullRequestReview.delegatedBy`, and strangers' `delegated_by` scrub.
- **web:** Home's "asked of you" cards and at-work's decision cards, both with their reads; the pull
  request page's held-decision read; ReviewForm's `decision` prop and its DELEGATE choice (Approve,
  Request changes and Comment stay, gated by role); collab-forms and pull-writes' decision writes;
  the timeline's `decision` kind; lib/api.ts and lib/inbox/read.ts decision types and calls; the
  removals page's decision holder. team-pages took /agents' own reads out on main (cf10d9646b).
- **docs/suites:** docs/api/decisions.md and every mention elsewhere, four changelog posts about
  decisions, tests/api/delegation.ts, decision checks in tests/api/ci.ts, and the unit tests. Parity:
  49 authority rows set to `declined` (A-26, A-35, A-108–110, A-234–254, A-492, A-550–566,
  A-608–612) rather than deleted, because parity.ts's record is every check the old gateway made.

## Migrations: append-only, so the tables are dropped by new entries

When I started, the rule was "githost keeps no data; rebuild". githost.ai went live with people's data
mid-work, and from then on a shipped migration is never edited or removed. So:
- migrations/decisions-repo/0001–0002 (Repo) and migrations/decisions/0001–0002 (Inbox) stay as they
  were. Each gets a `0003-dropped.sql` that drops what they made: the Repo's also deletes queued
  `decisions/*` actor work. They're listed in apps/repo/src/retired-migrations.ts, which each Domain
  spreads where the aspect's list used to be. That's the pattern for any aspect whose code is deleted.
- merge/0007 drops `auto_merge.decision`, pulls/0022 drops `reviews.delegated_by`, and issues/0024
  deletes `decision` timeline rows.
- All of these are destructive, so the rollback floor (config/rollback-floor.ts) moves to the commit
  that carries them once it has held on githost.ai. The deploy's own live-floor check sees them
  meanwhile.

## Assumed, not checked

- Nothing outside githost's own code reads `delegated` notifications or `decisions.*` events (no
  webhook carried them: docs said so).
- Removing ReviewForm's DELEGATE leaves the page's own reviewer request (sidebar) as the way to ask
  someone to review. I didn't walk that page before removing it.
- `commits-ops.ts`'s "what a decision made here" comment and mcp's session 0001 comment aren't about
  the mechanism. The second is a shipped migration's text, so it stays anyway.

## Measurements

Rows per use: before is main at fa42aff0ba, measured on GitHub's machines with ROWS_UPDATE=1. After is
the branch. The diff is below once the after-run is in.

## Where it stands (2026-12-18)

The branch is complete and merged with main, and pushed. Typecheck, lint and fmt are clean. The full gate
(away --gate --all) and the rows after-run are going on GitHub's machines. Next: read the gate, add the
rows diff here, walk it on a running githost, and send platform-head the landing note. issues/0024 and
issue-counts' 0024: the second to land renumbers. Watches and the goal reason are on hold (lead). After
this: the actions/events live feed, then the search-index admin API.
