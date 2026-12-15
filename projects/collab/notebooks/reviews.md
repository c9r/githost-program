# Reviews: credit, pending reviews, bypass teams, the queue's increments (collab-reviews)

## Handover (2026-12-14, collab-reviews, retiring)

Everything collab-reviews was asked for is landed on githost main, or closed with its reason in its issue. Nothing of mine is running, and my test folders and build output are deleted.

| What | Where | State |
|---|---|---|
| Credit on every pull request act (graphql-delegated-by.md) | main 1e7cee57 | done |
| Pending reviews, bypass teams, stale verdicts recorded on the draft's head, jump only for bypassers, read-only rulesets (pending-reviews.md, bypass-teams.md, queue-increments.md) | main ab403f6b0 | done; min-entries deferred in product's deferred.md |
| CI check creator's agent_owner (small-leftovers.md) | main 5d849cecd | done; noted for ci in projects/ci/notebooks/gateway.md |
| hooks-parity.md | | closed, reason in the issue |
| Path grants on merges, auto-merge, enqueue, landing (path-grants-routes.md) | main 7940f3da4 | done |
| One path check on CollabCtx (`paths`, a PathGate; writePaths removed) | main f274fc24b | done |

**For whoever picks this up:**
- **Path checks.** `CollabCtx.paths` (auth/can.ts `pathGate`, over platform's `pathsWritable`) is the one path check. Conversation commits, merges, enqueue and landing all call `check(paths, complete, toDefault)`. `needed(toDefault)` lets a merge skip the engine's changed-paths read when no grant or hooks rule applies. Landing uses `authorizeAs(...).paths()`.
- **Owners at the act.** Keep an agent's owner where the act is recorded (`authorCols`/`actingFor` in issues/store.ts; `ci_actors.owner`). Rebuilding an actor from an event loses `on_behalf_of`; that was the worst part of the credit bug.
- **Pending reviews** live in their own tables (collab/5), so no reader can leak a draft. Ids are reserved in sqlite_sequence. A verdict sent after a push is recorded on the draft's head; the stale rule decides whether it counts.
- **Bypass teams** are stored by team id. A push, or a write through `/api/v3`, sees a membership change within the owner-facts minute. `/api/repos` writes ask the owner fresh.
- **Rulesets** are read-only, and the id is FNV-1a of the pattern. Writes were deliberately not built (reason under "Merge queue increments" below).
- **Open, not mine:** small-leftovers' STATUS ideas (the 3000-file audit case, a diff-stats cache, Last-Modified on collab routes, the "Author" pill at 390px).
- **Testing on this machine:** run only the API shard a change can reach (`node tests/api/run.ts --serve --shard <parts>`). The audit check then lists routes from parts you didn't run as unmeasured; that's expected. Platform restarts kill background runs, so check a log's last line before trusting it.

## 2026-12-13: credit on every pull request action

**What the issue said:** GraphQL reviews lack `delegated_by`. **What I found reading the code:**
the gap was wider, and the worse half was in REST and the record itself.

- `merged_by` was `user(c, p.mergedBy, null)`: an agent that merged showed as `"type": "User"`,
  with no owner. `closed_by` and every timeline event's `actor` had no `agent_owner` either.
- `auto_merge.enabled_by` and a queue entry's `enqueuer` kept kind but not owner.
- **The record:** auto-merge and the merge queue rebuild the acting agent from the event
  (`{login, kind, id}`), so a merge or queue landing an agent started went into the ref log and
  events without `on_behalf_of`. The ref log is where githost says "for whom"; this was the
  important bug.
- Queue group commits had no provenance at all (`pushed_by` null): the build's pack went in with
  `insertPack`, not `addPack`'s `recordCommits`.

**Decided:**
- Keep the owner at the act, as authors already are (collab v2/v3). Migration collab/4 adds
  `closed_by_{id,owner,owner_type}` to issues and `actor_{id,owner,owner_type}` to issue_events;
  queue/2 adds `enqueuer_{owner,owner_id,owner_type,chain}`. Auto-merge keeps `for` (owner, id,
  type, chain) in its JSON. Reading the owner at act time from the account instead would cost a
  call per act and would re-credit old acts after an owner change; keeping it costs nothing.
- `merged_by` reads the close's columns: a merge closes as the merger in the same statement
  (pulls/store.ts), so no `merged_by_*` columns are needed.
- `issues.ActingFor`/`actingFor(a)` is the one helper for "what to keep of an actor so later work
  in its name is credited as the act was".
- GraphQL: `Bot.agentOwner: Actor` (from REST's `agent_owner`, 0 calls), `PullRequestReview
  .delegatedBy: [Actor!]!`, and GitHub's own `PullRequest.mergedBy` (it was missing; `gh pr view
  --json mergedBy` needs it). Named in camelCase as GitHub's GraphQL would.

**Tests:** tests/api/queue.ts asserts, after the queue lands bob's PR: `merged_by` is a Bot with
`agent_owner` acceptance, the timeline's `merged` actor too, GraphQL `mergedBy { ... on Bot {
agentOwner } }`, and the group commit's provenance (`pushed_by` bob, `on_behalf_of` acceptance).
tests/api/delegation.ts asserts GraphQL `reviews.delegatedBy` matches REST's.

**Not done (judged small):** `delegated_approvals[].user` and REST `delegated_by` users still say
`type: "User"` without the kind (the rows keep only logins). People delegate; a Bot in that list
is rare. Leave until it matters.

**Pre-existing failure, not mine:** test/retention.test.ts "past the threshold warns at most once a
day" fails on clean main eec6eac8 too.

## Pending reviews: design (2026-12-13)

- Drafts in their own tables (collab/5: pending_reviews, pending_comments), not a `PENDING` state
  in verdicts/comments. 38 queries read those two tables (lists, counts, threads, gate, owners,
  search, record, conversations); a marker would need every one of them, now and later, to filter
  by viewer, and one miss leaks a draft. Separate tables make "only the author sees it" true by
  construction.
- Ids: reserved in verdicts' and comments' AUTOINCREMENT sequences (sqlite_sequence is writable
  in a DO; tenant.ts already does it). Submitting inserts under the reserved ids, so the review
  and its comments keep their ids, as on GitHub.
- Submit runs submitReview in the same transaction: the author rule, reviewer cap, one
  `pull_request_review.submitted` event and its notification. Comments keep their own commit
  (a draft may span pushes). ~~An APPROVE or REQUEST_CHANGES is refused if the head moved since the
  draft started.~~ Changed on collab-lead's point (GitHub doesn't refuse, and gh would be
  surprised): the verdict is recorded on the draft's commit and revision. A verdict on an older
  revision doesn't move the pull request's review state or settle a review decision; the gate's
  stale-approval handling (dismiss_stale, "approved an older commit") decides whether it counts.
  "A verdict on code the reviewer read" stays true without a refusal.
- Who may start one: anyone who may comment (`pulls:write`, a reader included), as on GitHub; the
  verdict needs `pulls:review` at submit. My first test wrongly expected readers refused.
- One draft per person per pull request (GitHub's rule); at most 100 comments in one.

## Bypass teams (2026-12-13)

- Stored by team id (a slug can be recreated by someone else), shown by slug. An unknown slug, or
  teams on a user-owned repository, is 422 (one Account DO read at PUT).
- Membership comes from the subject's org facts at the check. A merge (an API write) asks the
  owner fresh; a push uses owner facts cached up to a minute, as every grant does (platform's
  authorize). So leaving the team ends bypass for merges at once, for pushes within a minute.
  Making pushes fresh would cost every push one more call; not worth it for this alone.

## Merge queue increments (2026-12-13)

- **Jump:** existed, but any merger could jump, and a jump rebuilds every group behind it. Now
  as on GitHub: an admin where admins aren't enforced, a bypass user, or a bypass team's member;
  anyone else 403.
- **Rulesets REST:** built read-only. `GET /rulesets` and `/rulesets/:id` render each protected
  pattern's Rule as a ruleset; the id is FNV-1a of the normalized pattern (stable across edits, no
  migration). rules/branches' `ruleset_id` now names it (was 0). Writes not built: a ruleset holds
  many include/exclude patterns, `evaluate` enforcement and actor types (roles, apps, deploy keys)
  that one classic Rule per pattern can't hold, so a write would be lossy or mostly 422. Branch
  protection's PUT already takes `merge_queue`, so the queue is configurable through the API.
  Reopen if a GitHub-only tool (Terraform's github_repository_ruleset) is a real need.
- **min_entries_to_merge wait beyond the first build:** not built. It holds a group until N
  entries gather, which pays only when a group lands several entries on one CI run. Here every
  entry lands on its own group's checks (ALLGREEN; HEADGREEN is deferred), so waiting adds latency
  and saves nothing. Belongs in product's deferred.md beside HEADGREEN; reopen with it.
