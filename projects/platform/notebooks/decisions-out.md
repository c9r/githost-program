# decisions-out: taking the decisions mechanism out of githost

decisions-out, 2026-12-17/18. Branch `platform/decisions-out` on githost.

## Why

githost had a "decision" object: asked of someone, delegated (at most three hops), taken back, decided.
Everything it carried has a simpler home that people already know: a review request, an assignment, an
@-mention, a comment, a required review. Two ways to ask for the same thing meant two places to look
and two sets of rules to learn, so the second one goes and nothing is built in its place.

**Handing a review on** is requested_reviewers: ask the next person, then withdraw your own request. In
that order, because a refused new reviewer must not leave nobody asked. Where each half is:
- MCP: update_pull_request `reviewers`/`remove_reviewers`, on main (0529e89f45).
- Web, the pull request's sidebar: work-pages', in the design train, not on main yet.
- Web, the review form's "Request a review": `platform/form-ask`, one commit to carry onto main after
  the train.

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

### What the dropped data held

A review decision's note is the review's own body, kept in `reviews`. Only here: a merge decision's
question and answer, the notes on each hand-on, who decided and when, and `reviews.delegated_by`. The
Inbox's `decisions` rows are copies that only decisions-feed.ts writes, from a repository's own decision.

Counted by restore-proof in githost.ai's backup of 2026-12-17T13:07Z, all 84 repositories: `decisions`,
`decision_hops` and `decisions_versions` 0 rows; `issue_events` with event = 'decision' 0 of 1,286;
`reviews.delegated_by` other than '[]' 0 of 72 (the column is never null, so test for `<> '[]'`).
Inboxes aren't in a backup; with no decision in any repository there is nothing to have copied. Count
again from a newer backup just before landing: the routes are still live, so a row can still appear.

## Held runs: the notice that replaces the run_approval decision

`platform/run-approval-notice`, landing before the removal. A fork's run that waits for approval used to
ask `holdRun`'s owner id. For an organization's repository that is the organization's own account, so
nobody heard (docs/api/decisions.md said its first admin or writer did, which was wrong).

- It tells the people who administer the repository, by GitHub's reason `approval_requested`: at most 20,
  never an agent or an organization. Not every writer, so a large team isn't all asked at once; any writer
  can still approve.
- The ask is on the pull request, so several workflows and pushes are one line, and its page has the
  "Approve and run" button. One approval clears it for everyone told.
- The people told are kept on the run (`ci_runs.approvers`), so the approval reaches the same ones even
  if who administers has changed.
- Still to do: closing the pull request should settle it too. A held run can't be canceled (its status is
  already completed, so cancel answers 409).

## Assumed, not checked

- Nothing outside githost's own code reads `delegated` notifications or `decisions.*` events (no
  webhook carried them: docs said so).
- `commits-ops.ts`'s "what a decision made here" comment and mcp's session 0001 comment aren't about
  the mechanism. The second is a shipped migration's text, so it stays anyway.

## Measurements

Rows per use: before is main at fa42aff0ba, measured on GitHub's machines with ROWS_UPDATE=1. After is
the branch. The diff is below once the after-run is in.

## Where it stands (2026-12-18)

The removal is written and pushed, but its branch sits on old design history, so it has to be carried onto
main by cherry-pick or rebase, never merged. Migration numbers are the next free ones at that moment, and
main's own `REPO_RETIRED` (answers) stays ahead of decisions' entries. Order: the held-run notice, then
form-ask once the design train is on main, then someone hands a review on each way, then a fresh count,
then the removal.
