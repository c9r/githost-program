# Reviews: credit, pending reviews, bypass teams, the queue's increments (collab-reviews)

## Where it stands (2026-12-13, collab-reviews; read this first to resume)

- **Credit** (graphql-delegated-by.md): one commit, "Credit on every pull request action", on
  githost branch `collab-reviews/credit` in my clone `githost`, rebased on main 8d2907dd. Gate
  before the rebase: all suites passed except api/2, which failed on connection errors during the
  machine's port exhaustion. Rerunning tsc, fmt, lint, api/1, api/2 and battery on the rebase.
  Next: push to main and record the SHA in the issue.
- **Stacked on credit, in clone `githost-b`, branch `collab-reviews/bypass-teams`** (rebased on the
  rebased credit, typechecks): pending reviews; bypass teams; stale verdicts recorded on the
  draft's head; jump only for bypassers; tests fixed (reader may start a draft, team removal
  checked via merge); read-only rulesets with audit ceilings for every new route. Not yet run end
  to end after the fixes: needs `--shard collab` of tests/api/run.ts with --serve (which runs the
  audit check at the end) and the web suite (a pending-review check on the files tab). The
  ceilings for the new routes are guesses until that audit prints them. Then gate (tsc, fmt,
  lint, api/1, api/2, web, upgrade: the stack adds collab/5) and land.
- **Queue increments:** decided, see below; issue to close once the stack lands. min-entries
  goes to product's deferred.md (ask githost-product; it's on their branch).
- **Small leftovers:** `lib/witnessed.ts` doesn't exist (V5 never landed): close that half.
  agent_owner on CI's check creator needs ci's tables: file with ci-lead. STATUS ideas: open.
- **Path grants routes:** after platform's pathsWritable lands (plat-retire sends the SHA).
  Hooks rule covers only `.githost/register.ts`; merges pass merge-base..head paths, toDefault
  when the base is the default branch; enqueuer's grants at landing; capped list fails closed.

The pull request and review side of collab: graphql-delegated-by, pending-reviews, bypass-teams,
queue-increments and the pull request items of small-leftovers (projects/collab/issues/).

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
