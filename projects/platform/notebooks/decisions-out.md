# decisions-out: taking the decisions mechanism out of githost

decisions-out, 2026-12-17/18. Branches on githost: `held-run-notice`, then `refactor/no-decisions`.

## Why

githost had a "decision" object: asked of someone, delegated (at most three hops), taken back, decided.
Everything it carried has a simpler home that people already know: a review request, an assignment, an
@-mention, a comment, a required review. Two ways to ask for the same thing meant two places to look
and two sets of rules to learn, so the second one goes and nothing is built in its place.

**Handing a review on** is requested_reviewers: ask the next person, then withdraw your own request. In
that order, because a refused new reviewer must not leave nobody asked. Where each half is:
- MCP: update_pull_request `reviewers`/`remove_reviewers`, on main (0529e89f45).
- Web, the pull request's sidebar: the Reviewers control, on main.
- Web, the review form's "Request a review": on main (70648b66e1).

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
- merge, issues and pulls each change by an aspect of their own, starting at 1, listed right after the aspect
  whose table it changes: `merge-decisions` drops `auto_merge.decision`, `pulls-decisions` drops
  `reviews.delegated_by`, `issues-decisions` deletes `decision` timeline rows. One each and not one for all
  three, because a restore remakes a table from the aspect that made it and reruns the aspects that only change
  it, so such an aspect may change one other aspect's tables only.
- All of these are destructive, so the rollback floor (config/rollback-floor.ts) moves to the commit
  that carries them once it has held on githost.ai. The deploy's own live-floor check sees them
  meanwhile.

### What the dropped data held

A review decision's note is the review's own body, kept in `reviews`. Only here: a merge decision's
question and answer, the notes on each hand-on, who decided and when, and `reviews.delegated_by`. The
Inbox's `decisions` rows are copies that only decisions-feed.ts writes, from a repository's own decision.

Before landing, count what's stored: rows in the three tables, events of this kind, and reviews whose
`delegated_by` isn't '[]' (the column is never null). Inboxes aren't in a backup; with no decision in any
repository there is nothing to have copied. The routes stay live until the removal does, so count just
before landing.

## Held runs: the notice that replaces the run_approval decision

`held-run-notice`, landing before the removal. A fork's run that waits for approval used to
ask `holdRun`'s owner id. For an organization's repository that is the organization's own account, so
nobody heard (docs/api/decisions.md said its first admin or writer did, which was wrong).

- It tells the people who administer the repository, by GitHub's reason `approval_requested`: at most 20,
  never an agent or an organization. Not every writer, so a large team isn't all asked at once; any writer
  can still approve.
- The ask is on the pull request, so several workflows and pushes are one line, and its page has the
  "Approve and run" button. One approval clears it for everyone told.
- The people told are kept on the run (`ci_runs.approvers`, the `approvers` aspect's column), so the approval reaches the same ones even
  if who administers has changed.
- Closing the pull request settles it too: it stops waiting for everyone told, for each held run of its head.
  Reopening needs nothing, since the new runs ask again. A held run can't be canceled (its status is already
  completed, so cancel answers 409).
- Walked on GitHub's machines, for a person's repository and an organization's: each administrator hears once,
  a writer and the author aren't asked, approving starts the run and clears the line for all, and closing a
  second pull request clears its line.

## Assumed, not checked

- Nothing outside githost's own code reads `delegated` notifications or `decisions.*` events (no
  webhook carried them: docs said so).
- `commits-ops.ts`'s "what a decision made here" comment and mcp's session 0001 comment aren't about
  the mechanism. The second is a shipped migration's text, so it stays anyway.

## Measurements

Rows per use: before is main at fa42aff0ba, measured on GitHub's machines with ROWS_UPDATE=1. After is
the branch. The diff is below once the after-run is in.

## Where it stands (2026-12-19)

Landed: the unread-delivery fix, and `judgedRank` (one rule for an account's role, asked alone or in a batch) on
its own, ahead of the review work that also uses it. The rest lands in this order: the notice, then the removal.
Each is carried onto main as its own commit, never merged.
- **The notice** is rebased on main, with its plugin lines (`approval_requested` in the "ready for you" tier)
  back in now that the plugin's register file is free. On GitHub it passed its walk and the repo suite. The
  two failures were main's own (a web page with no budget ceiling, a plugin session-goal check), in files it
  doesn't touch. After a large main move it's re-running its own check (`away.ts` with no command, as asked
  while GitHub's machines are full), then it lands.
- Landing waits on a fast-moving main and a slow git server (a fetch took over a minute under load), so a
  push lost the race several times; don't loop on it, try again once the load is down.
- **The removal** is one commit. Its api, mcp, rest and github-shapes suites and the plugin's tests pass. The
  repo suite failed mostly on one stray column in the reviews query, now fixed and running again. A test fills
  a repository and an inbox with decisions, upgrades them, and finds everything beside them as it was.
- **Before the removal lands:** a fresh count of what's stored, `-- carried:` lines in the drops, rows per use
  on the final commit, the API suites it touches (ci, collab, pulls, v3), and someone handing a review on in a
  browser (by MCP it's been done).
