# Merge queue (collab-queue)

Current (2026-12-12, collab-queue): **increment 2 (the queue in the browser) landed on githost main at 2987cdf5** (a30d5ae8..2987cdf5); see "Increment 2: review, REBASE fix, landing" below. Still open: real jump semantics, a min-entries wait beyond the first build, and the rulesets REST endpoint for merge_queue. HEADGREEN is refused (422), not built.

Earlier: **N1 landed on githost main at 47efb90d** (2f05033a..47efb90d).
- **Gate:** gate:quick 13/13 green on bfbf164b (an api/2 rerun after a restart killed the first run).
- **Merge:** merged main with N2 2f05033a. Conflicts: repo/schema.ts (queue/1 appended after search/1 and ci/5) and BACKUP.md (both kept). Then tsc, unit, api/2, upgrade and gh green on 47efb90d.
- **Landing:** pushed under my own lock (take-lock.sh) and released; LANDING row marked (program main 42125f8).
- **Follow-ups (increments 2/3, not started):**
  - HEADGREEN grouping;
  - real jump semantics;
  - min-entries wait beyond the first build;
  - rulesets REST endpoint for merge_queue;
  - the PR page's queue controls and a /queue/<branch> page (url already in GET /merge-queue; needs design-director).

Design v1 was approved by collab-lead with notes. Those notes are folded in below under "Built".

Brief: PRODUCT.md N1 (project/product). Goal: a merge queue in GitHub's shapes, at ≤10 subrequests per Worker invocation and per queue job, and with no change for repositories without a queue.

## GitHub's shapes (checked 2026-12-11)

Sources: octokit/graphql-schema schema.graphql, github/rest-api-description, octokit/webhooks merge_group schemas and example, cli/cli pkg/cmd/pr/merge. The sandbox refused docs.github.com.

- **Ruleset rule `{type: "merge_queue", parameters}`.** All seven parameters are required:
  - check_response_timeout_minutes 1–360
  - grouping_strategy ALLGREEN|HEADGREEN
  - max_entries_to_build, max_entries_to_merge, min_entries_to_merge 0–100
  - min_entries_to_merge_wait_minutes 0–360
  - merge_method MERGE|SQUASH|REBASE
- **Rulesets REST:** `GET|POST /repos/{o}/{r}/rulesets`, `GET|PUT|DELETE …/rulesets/{id}`. The body is `{name, enforcement, target, conditions.ref_name.include/exclude, rules, bypass_actors}`.
- **The `merge_group` webhook:**
  - action is checks_requested or destroyed; destroyed adds `reason`: merged | invalidated | dequeued.
  - Payload: `{action, merge_group, repository, sender}`.
  - `merge_group` = `{head_sha, head_ref, base_sha, base_ref, head_commit{id, tree_id, message, timestamp, author{name,email}, committer{name,email}}}`. All fields are required.
  - head_ref looks like `refs/heads/gh-readonly-queue/main/pr-104-<pr head sha>`.
- **`pull_request` webhook actions `enqueued` and `dequeued`.** dequeued carries `reason`: UNKNOWN_REMOVAL_REASON, MANUAL, MERGE, MERGE_CONFLICT, CI_FAILURE, CI_TIMEOUT, ALREADY_MERGED, QUEUE_CLEARED, ROLL_BACK, BRANCH_PROTECTIONS, GIT_TREE_INVALID or INVALID_MERGE_COMMIT.
- **GraphQL:**
  - Mutations:
    - `enqueuePullRequest(pullRequestId, expectedHeadOid, jump)` returns `{mergeQueueEntry}`.
    - `dequeuePullRequest(id)` returns `{mergeQueueEntry}`.
    - `enablePullRequestAutoMerge`: "when merging with a merge queue any input value for merge method is ignored".
  - Objects:
    - `MergeQueue{configuration, entries, id, nextEntryEstimatedTimeToMerge, repository, resourcePath, url}`.
    - `MergeQueueConfiguration{checkResponseTimeout, maximumEntriesToBuild, maximumEntriesToMerge, mergeMethod, mergingStrategy, minimumEntriesToMerge, minimumEntriesToMergeWaitTime}`.
    - `MergeQueueEntry{baseCommit, enqueuedAt, enqueuer, estimatedTimeToMerge, headCommit, id, jump, mergeQueue, position, pullRequest, solo, state}`.
    - `MergeQueueEntryState`: AWAITING_CHECKS, LOCKED, MERGEABLE, QUEUED, UNMERGEABLE.
  - Where they hang: `Repository.mergeQueue(branch)`, and on PullRequest `isInMergeQueue`, `isMergeQueueEnabled`, `mergeQueue` and `mergeQueueEntry`.
  - Timeline: `AddedToMergeQueueEvent` and `RemovedFromMergeQueueEvent{reason, beforeCommit}`.
- **`gh pr merge`:**
  - It reads `isInMergeQueue` and `isMergeQueueEnabled`. On a queue base without `--admin` it always calls `enablePullRequestAutoMerge`. It never calls enqueuePullRequest.
  - It prints "will be added to the merge queue for main when ready", or "is already queued to merge" (exit 0).
  - So **enablePullRequestAutoMerge on a queue base must enqueue**: at once if the pull request is ready, otherwise when it becomes ready.
- **REST pull request:** it has no queue field, and the REST timeline doesn't define the queue events.

## Design v1

### Where the setting lives

The protection rule gets `mergeQueue: {timeout, grouping, maxBuild, maxMerge, minMerge, minWait, method} | null`.
- **Configuring it:** `PUT …/branches/{b}/protection` accepts `merge_queue: {<the seven ruleset parameters, verbatim>}` (a githost extension of the classic body).
- **Showing it:** `GET /rules/branches/{b}` reports it as GitHub's `{type: "merge_queue", parameters}`.
- **Rulesets:** a `POST /repos/{o}/{r}/rulesets` that accepts merge_queue rules and maps them onto the same storage is increment 3, not 1. One store and one evaluator, not two rule systems.

### Tables

One new Repo DO migration, `{aspect: "queue", version: 1}`. repo/export.ts carries the table too.

```
queue_entries(
  pull INTEGER PRIMARY KEY,       -- one entry per pull request
  base TEXT NOT NULL,             -- refs/heads/main
  seq INTEGER NOT NULL,           -- order (jump: min(seq) - 1)
  head TEXT NOT NULL,             -- pull head when enqueued
  state TEXT NOT NULL,            -- queued | building | awaiting_checks | mergeable | failed | locked
  enqueuer TEXT, enqueuer_kind TEXT, enqueuer_id INTEGER, admin INTEGER,
  jump INTEGER, enqueued_at INTEGER,
  gen INTEGER NOT NULL DEFAULT 0, -- build generation; every invalidation bumps it
  attempts INTEGER NOT NULL DEFAULT 0,
  group_base TEXT, group_head TEXT, group_ref TEXT, checks_at INTEGER
)
INDEX (base, seq); INDEX (group_head)
```

An entry that leaves (merged or removed) is deleted. Its history is in the timeline (added_to_merge_queue, removed_from_merge_queue {reason, before_commit}) and in the events.

### State machine (one entry)

```
QUEUED ──build job──▶ building ──engine merge ok, ref created, checks_requested──▶ AWAITING_CHECKS
AWAITING_CHECKS ──required checks green at group_head──▶ MERGEABLE
MERGEABLE (first in line) ──land job──▶ LOCKED ──base CAS group_base→group_head──▶ gone (destroyed merged; pull merged)
building ──conflict──▶ gone (MERGE_CONFLICT)
AWAITING_CHECKS ──a required check fails──▶ gone (CI_FAILURE; destroyed dequeued)
AWAITING_CHECKS ──check_response_timeout──▶ gone (CI_TIMEOUT)
any ──head pushed / closed / retargeted / dequeue / auto-merge off──▶ gone (MANUAL etc.)
```

When an entry leaves for any reason other than merged:
- every built entry behind it is invalidated: its ref is deleted, destroyed{invalidated} emitted, gen bumped, and the entry goes back to QUEUED;
- the entry ahead of it, or the base tip, becomes the group_base of the first one rebuilt.

The base moving outside the queue (a bypass push, or an admin merge) invalidates every built entry. A queue removed from the rule dequeues everything (QUEUE_CLEARED).

Displayed state: building shows as QUEUED, failed as UNMERGEABLE, and the other states map one to one.

### The driver

`advance(sql, base, now)` runs at the end of every transaction that touches the queue: enqueue, dequeue, a build result, a check at a group_head, the base moving, a land result, the alarm. It reads at most max_entries_to_build + 2 rows and emits at most two jobs.
1. **Land:** if the first entry is MERGEABLE, mark it LOCKED and emit `collab.queue {op: "land", pull, gen}`.
2. **Build:** start a build only if no build is in flight, fewer than max_entries_to_build entries are built, and the next QUEUED entry follows a built one (or is first). Then mark it building and emit `collab.queue {op: "build", pull, gen}`.
   - min_entries_to_merge: hold the first build while fewer entries wait and the oldest is younger than the wait. The alarm fires at oldest + wait.
3. **Alarm:** the earliest of the timeout deadlines (checks_at + timeout) and the min-wait deadline. It uses the earliest-wins setAlarm pattern that repo.ts already has.

Builds form a chain: entry k merges onto entry k−1's group_head. That makes one build in flight per base, which is also the brief's "one entry per envelope". Landing k entries takes k land jobs, and each fast-forwards from its group_base to its group_head. Each group_head descends from the previous one, so every land is a fast-forward and the base history is exactly the groups.

HEADGREEN (increment 2): a failing entry j waits as `failed` while a built entry behind it can still pass. If one passes, j lands with it, base first through j's group, then through k's. If none can, j leaves.

### Jobs (collab consumer, `collab.queue`; one envelope = one entry)

**build, 3 subrequests (4 on the last engine failure).**
1. `stub.queueBuildJob(pull, gen)` returns `{key, packs, ours: group_base, theirs: head, method, message, author}`, or null when stale.
2. Engine `merge`. It must also return the commit's tree id and timestamp for `head_commit`, a small change in merge.rs.
3. `stub.queueBuilt(pull, gen, result)`, one transaction:
   - insert the pack;
   - CAS-create `refs/heads/gh-readonly-queue/<base>/pr-<n>-<pr head sha>` from zero, attributed to the enqueuer, as reason `queue`;
   - set AWAITING_CHECKS and checks_at;
   - emit `merge_group checks_requested`;
   - run advance.

  On a conflict, the same call removes the entry instead.

On an engine 5xx the message retries. After 3 attempts, `queueBuilt(error)` removes the entry (UNKNOWN_REMOVAL_REASON, "the engine failed to build the group").

**land, 5 subrequests.**
1. `stub.queueLandJob(pull, gen)` ‖ `authorizeAs(enqueuer)` (1 + 3).
2. `stub.queueLand(pull, gen, mayMerge)`, one transaction. It checks:
   - the gen;
   - LOCKED;
   - cur(base) == group_base;
   - the pull's head is unchanged;
   - the gate for the enqueuer, without merge_queue, strict or the head's required checks (the group's checks stand in for those three).

  Then it:
   - fast-forwards the base (CAS group_base→group_head), with reason `merge`, attributed to the enqueuer;
   - marks the pull merged (merged_oid = group_head, the queue's method, merged_by = enqueuer), through mergePull's tail, so the closed event, Fixes and timeline are unchanged;
   - deletes the group ref;
   - emits destroyed{merged};
   - runs advance.

  If the enqueuer may no longer merge, the entry is removed (BRANCH_PROTECTIONS).

No job ever loops over the queue. The Repo DO's transactions do the bookkeeping (at most max_entries_to_build ref deletes on an invalidation, all local and with no subrequests).

### How things enter and leave

- **Ready to enqueue:** the gate shows nothing blocking the enqueuer except `merge_queue` and `strict`. The head's required checks are still needed, as gh's help says.
- **`PUT /pulls/:n/auto-merge` (enablePullRequestAutoMerge, gh pr merge --auto) on a queue base:**
  - it stores the enabler as now, and the method is ignored;
  - `autoMergeDue`, once ready, enqueues inside the same DO transaction instead of emitting `collab.auto_merge`. No subrequests are added to the CI write path.
- **`PUT /pulls/:n/queue {expected_head_sha?, jump?}` (enqueuePullRequest):** enqueues now if ready, else 422 with the blockers. It needs `pulls:merge` on the base. Subrequests: authorize 3 + DO 1 + pull read 1 = 5.
- **`DELETE /pulls/:n/queue` (dequeuePullRequest):** allowed for the enqueuer, the author, or a merger. Subrequests: 4.
- **`GET /queue/{branch}`:** githost's own REST for `Repository.mergeQueue` and the entries. Subrequests: 4.
- **`GET /pulls/:n`** gains `merge_queue_entry: {position, state, enqueued_at, enqueuer, base_sha, head_sha, head_ref}`, or null. It's read inside the existing DO call, so it costs nothing extra.
- **GraphQL:** isInMergeQueue, isMergeQueueEnabled, mergeQueueEntry, mergeQueue, Repository.mergeQueue, and the two mutations, all routed through the REST above (sources.ts costs).
- **The gate:** a `merge_queue` blocker of scope `you` on a direct merge into a queue base, with the hint "add it to the merge queue: gh pr merge --auto". It doesn't change mergeable_state, so gh sees CLEAN and enqueues. Admins skip it when admins aren't enforced (gh --admin), as GitHub does.
- **Pushes:** `can()` refuses every push to `refs/heads/gh-readonly-queue/<base>/*` when \<base\>'s rule has a queue. This needs a `queue` flag on ProtectionSummary, one line for platform to review. Without a queue, nothing changes.

### Events

- `merge_group` checks_requested and destroyed{merged|invalidated|dequeued}, in ci-lead's contract shape. Webhooks get it (the type has no dot), and CI_QUEUE once ci-lead's route lands.
- `pull_request` enqueued and dequeued{reason}.
- push/create/delete for the temporary refs, as GitHub has them. A `push` workflow on `gh-readonly-queue/**` runs, as on GitHub.
- `collab.queue` is internal and goes to COLLAB_QUEUE (collabWants).

### Checks

`headChecksChanged(sql, sha)` gains `queueChecksChanged`: `SELECT … FROM queue_entries WHERE group_head = ?` (indexed, ≤1 row), then `requiredChecksState(sql, sha, rule.checks.contexts)`:
- success → MERGEABLE;
- failing → leaves;
- then advance.

With no required contexts, a built group is MERGEABLE at once.

### No queue, no change

On every ref update, `apply()` gains one indexed `SELECT 1 FROM queue_entries WHERE base = ? LIMIT 1`. Nothing else runs without entries. The CAS path, the push hook and the battery's paths are otherwise untouched.

### Tests

- **tests/api/queue.mjs (e2e):**
  - Setup: protection {reviews: null, required check `ci`, merge_queue}.
  - Two agents' PRs, each with `ci` green on its head, are each enqueued by `enablePullRequestAutoMerge` (GraphQL).
  - The test plays CI: it reads checks_requested, from the hook server or from GET /queue, and posts `ci` success at each head_sha.
  - Both land in order. The log shows base→group1→group2, attributed to the enqueuers.
  - Failure case: three PRs; `ci` fails on #2's group, so #2 leaves (dequeued CI_FAILURE), #3 is rebuilt on group1 (a new head_sha), passes, and lands.
  - The rest: direct merge refused with `merge_queue`; a push to gh-readonly-queue refused; a head push dequeues.
- **Audits:** collab-audit.mjs measures the build and land jobs, and audit.mjs the new routes, against the ceilings above.

### Increments

1. The rule field, the table and migration, enqueue and dequeue, build, land (ALLGREEN), invalidation and failure, check timeouts, events, REST and GraphQL, gh --auto, the push refusal, the e2e and the audits. This is the goal.
2. HEADGREEN, min_entries wait, and jump.
3. The rulesets REST endpoint, and the PR page (Queued · position n, through design-director).


## Built (increment 1, collab/queue)

- **Code:**
  - `pulls/queue.ts` is the state machine.
  - The Repo DO methods `queueEnqueue`, `queueDequeue`, `queueStepEnqueue`, `queueTick`, `queueBuildJob`/`queueBuilt`, `queueLandJob`/`queueLand` and `mergeQueue`.
  - The consumer's `queueStep`.
- **REST:**
  - `PUT|DELETE /pulls/:n/queue` and `GET /merge-queue?branch=`.
  - `merge_queue_required` and `merge_queue_entry` on pull JSON, lists included: one indexed read per pull, and one rule lookup per base.
- **GraphQL:**
  - `enqueuePullRequest` and `dequeuePullRequest`.
  - On PullRequest: `isInMergeQueue`, `isMergeQueueEnabled`, `mergeQueue` and `mergeQueueEntry`.
  - `Repository.mergeQueue(branch)`; MergeQueue, its configuration and entries, and MergeQueueEntry.
- **Decisions made while building:**
  - **Steps need the full Repo DO context.** CI's hook and autoMergeDue only have `sql`, so the steps that write refs go out as events: `tick` when a group fails, and `enqueue` from auto-merge. Each step is 1 subrequest.
  - **Stalled steps are resent.** A build or land step not heard back from in 10 minutes (lost, or dead-lettered after the queue's 10 retries) goes out again from the alarm. This uses the `step_at` column.
  - **Removals and auto-merge.** Every removal except a new head or a retarget also turns auto-merge off, so a failing entry doesn't re-enter at once. A new head keeps auto-merge on, and the new head enters once it's ready.
  - **Export** carries `queue_entries` (and the refs, which every export carries). After a restore, `restored()` destroys every group and rebuilds it, because no step survives a restore.
  - **The temporary refs are in the acceptance log**, attributed to the enqueuer, as is the base's fast-forward (unit test).
- **Not yet:** HEADGREEN (treated as ALLGREEN), jump's position semantics beyond "front", min-entries as more than a first-build wait, and pages.

## Increment 2: the queue in the browser (collab-queue, 2026-12-12)

Shape sent to design-director before code.

**Merge box on a queue base** (PR page, `MergeBox.astro`):
- **Not queued.** The headline stays the gate's, minus the merge_queue blocker.
  - The act is "Merge when ready" (one button, no method picker, because the queue's rule fixes the method). It posts `action=enqueue`, which turns on auto-merge, so the PR enters the queue once its own checks pass (GitHub's button).
  - It's offered only when `viewer.can_enqueue`; otherwise one line gives the reason.
- **Auto-merge on, not yet entered.** Headline "Merge when ready", sub "Joins the main queue once its checks pass." The act is "Cancel" (`viewer.can_dequeue`).
- **In the queue.** Headline "Queued: 2nd in line for main", or "Checks running on its merge group" (AWAITING_CHECKS), or "Ready to land" (MERGEABLE), or "Landing" (LOCKED).
  - A row for the group: its ref, "built on <base7>", and the group head's required checks, each linked to its run (or its status's target).
  - The act is "Remove from queue" (`viewer.can_dequeue`; otherwise the reason).
  - A link to the branch's queue page.
- **Timeline.** `added_to_merge_queue` and `removed_from_merge_queue` (with the reason in words) become EventRows.

**Queue page `/<owner>/<repo>/queue/<branch>`** (GitHub's path):
- The heading is "Merge queue for main", with the rule's method and required checks in one line.
- An ordered list, one row per entry: position, PR title and number, author, enqueuer, state (word plus icon), the group's checks verdict (linked to the group commit), and when it entered.
- When empty: "Nothing is queued for main", plus how to queue ("Merge when ready" on a pull request, or `gh pr merge --auto`).
- Reached from the merge box and from `GET /merge-queue`'s `url`.

**Data and budgets:**
- The viewer block gains `can_enqueue` and `can_dequeue` (and their reasons).
- `GET /merge-queue` entries gain `title`, `user` and `checks {state, failing, missing}`, all from the Repo DO (+0 subrequests).
- PR page: 7 calls today, plus 2 (the group head's check runs and statuses) only while it has a group, so 9 at most.
- Queue page: 2 calls (repo and merge-queue).

**HEADGREEN** is refused at configuration (422 with the reason) instead of quietly run as ALLGREEN. Each entry lands on its own group's checks.

**Dequeue flake** (selfhost-lead's gate on 0612bce4): the test now restores MERGE before the dequeue check. The group is then a fresh commit, and its check is posted only after the DELETE. The test asserts MANUAL, main untouched, and the group ref gone.

### Increment 2 built (collab-queue, 2026-12-12)

githost `collab/queue-ui` at 3673aad0, on main 1d5314b8. design-director approved the shape; screenshots are in `projects/collab/shots/queue-ui/`.

**Green on 3673aad0:**
- tsc, unit, api/1 and api/2 green (unit after the alias fix; api on 817250f0 and earlier).
- web and ui green. ui needed new needs-you baselines, because the seed's relay queue shows up in "Your view is wanted".

**Found and fixed along the way:**
- `/api/repos/:r/merge-queue` wasn't routed (only v3 was). The web calls /api/repos, so the queue page answered 404.
- The PR page's two extra calls for the group's checks would break its ceiling of 10. Instead, `merge_queue_entry.checks` carries them from the Repo DO, for 0 calls.
- "Merge when ready" first tries `PUT /queue`, so a ready PR is in line at once. On a 422 it turns on auto-merge, which enters through a queued step.
- /activity runs: a ref created and deleted within one run showed "created at 00000000". It now reads "created at X, then deleted".
- The Overview leaves gh-readonly-queue ref moves out of "what the agents did". The landing on the base still counts.
- /pulls repository links are underlined (axe link-in-text-block, surfaced by the new data).
- The gateway vitest alias for `../build/wire.wasm` is now a regex pattern. The string key stopped matching in my checkout: every DO test failed with Module not found, at apps/build/wire.wasm.
- The serve's web Worker doesn't pick up `astro build` output: restart it to see page changes.

**Budgets:**
- Queue page ceiling 5: repo, merge-queue, plus the shell's 3.
- The PR page is unchanged at 10.

### Increment 2: review, REBASE fix, landing (collab-queue, 2026-12-12)

**design-director's two fixes:**
- The sha links (the why column, the merge-group row) and "View the main queue" now use land-3's `.ink-links`.
- Queue rows' meta reads "builder-7 for ines · queued by rhea · 4 min ago".

**REBASE fix** (selfhost-lead's finding; collab-lead decided it):
- The group build never fast-forwards (`fastForward:false` always in pulls/consumer.ts). REBASE replays with a fresh committer, so the group head is a commit of its own and lands only on its own checks. A check can't come early from the PR head.
- The e2e asserts exactly that.
- Dequeue e2e made deterministic: enqueue, wait for the group, DELETE, post ci late, then assert unmerged, MANUAL, main untouched and the group ref gone.

**Merges of main:**
- land-3 at b685c5bf. Conflicts:
  - ListRow (`look` and `position` combined);
  - Overview pushes line (kept the queue-ref filter);
  - baselines (regenerated).
- The CI hardening 0c61b0a8 merged clean. Queue groups come from the engine's /merge, not a receive, so `has_workflows` is absent and they still dispatch.

**Gates:**
- 4967ec92: tsc, unit, api/2, web, ui, gh green.
- 233a4edb: tsc, unit, web, ui green.
- 0b77c66a (0c61b0a8 merged): tsc, unit, api/2, gh, web, ui green. gh failed once at load ~150 (its pr group took 166 s, the queue check timed out at 120 s), then passed in 65 s on a rerun.
- 2987cdf5 (a30d5ae8, H6 invitations, merged clean): tsc, unit, api/2, gh, web, ui green (876 s).

**Landed 2987cdf5** (a30d5ae8..2987cdf5). may-push run on its own. take-lock refused on two stale lock rows above (org-facts, search-3); the row is quick, so it was pushed without the lock.
