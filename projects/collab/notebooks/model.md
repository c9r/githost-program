# Issues and pull requests: the data model and API (collab-model)

## 2026-12-09, collab-model: the data model (githost commit "collab: issues and pull requests share one number sequence…")

**Where it stands.** Data model written, battery 55/55, test:api and test:web green on my
clone at 9ed705e (rebased on fb4b3bb). Main has since moved (search stream); rebasing and
re-running before pushing. API slices (issues, then pulls) next.

### Decisions

- **Extend in place, don't copy.** Reviews already *are* pull requests, so the `reviews` table
  stays as the PR's pull part (`reviews.id` = issue number), `comments` holds both issue
  comments (`path IS NULL`) and review comments (`path` set) in **one id space**, and
  `verdicts` holds PR reviews (new `state` APPROVED/CHANGES_REQUESTED/COMMENTED/DISMISSED and
  `commit_id`; `verdict` keeps approve|reject for the old API, plus `comment`). Only one new
  core table: `issues` (title, body, state, author, milestone, closed_*), which holds every
  issue **and** PR. Ruled out: separate `pulls`/`pull_reviews`/`review_comments` tables with a
  data copy. That means two sources of truth during migration, renumbered comment ids (the
  `review.commented` events carry them), and a bigger diff in a file other streams edit.
- **Title/body live in `issues`**; `REVIEW_COLS` reads them through a join, so the Registry
  index and old JSON see no change. `reviews.title/description` are still written, for safety.
- **One number sequence:** `MAX(issues.number)+1` inside the DO transaction (no counter to drift).
- **Migration** (`issues/schema.ts`): CREATE IF NOT EXISTS, ADD COLUMN in try/catch, then a
  one-time copy guarded by `meta.collab_schema`, itself idempotent (INSERT OR IGNORE, UPDATE …
  WHERE … IS NULL). It copies reviews into issues, sets verdict states and commit_ids from
  revisions, dismisses approvals of old revisions, and anchors old path comments (side RIGHT,
  commit = their revision's head).
- **`refs/pull/<n>/head` is derived, not stored:** `Repo.state()` UNIONs it from `reviews`.
  So no second ref-log entry per push (the acceptance log stays exactly what it was) and it
  can't drift. `/api/repos/:repo/refs` filters it out (old shape); git advertises it.
- **Closing a PR** = review state `closed` (new value in the reviews API; documented next).
  refs/for re-push ignores closed and merged reviews and opens a new one.
- **Re-review on push:** a new head sets every APPROVED verdict on the PR to DISMISSED (the
  old API already ignored past-revision verdicts; now the GitHub shape says so too).
- **PRs from a branch** (`head_ref`) follow it: `Repo.apply()` calls `trackBranch`, which
  gives open PRs on that branch a new revision (bounded, LIMIT 100, in-DO SQL only).
- **Events:** GitHub webhook names as `type` (`issues`, `pull_request`, `issue_comment`,
  `pull_request_review`, `pull_request_review_comment`, `label`, `milestone`, plus `reaction`),
  `action` in data, and platform's `notify {subject, participants[{login, reason}]}` block
  (author/assign/mention/comment/review_requested/state_change), emitted in the same
  transaction via the existing `emit`. Old `review.*` events are still emitted for every
  PR action that has one, so /api/events agents see no change. Moving to platform's
  `events/emit.ts` is mechanical once it lands.
- **`waitingOn`** (collab-lead / web-lead request): `{kind: author|reviewers|merger|nobody,
  logins}`, stored in `reviews.waiting_on`, recomputed in `flush()` for dirty reviews (so it's
  in the Registry index data too). The rules are in `pulls/store.ts` `waitingOn()`.
- **Requested reviewers** table `pull_reviewers` (GitHub's requested_reviewers); a submitted
  review removes the reviewer from it.
- **Store shape:** `issues/store.ts` and `pulls/store.ts` are synchronous functions over a
  `Db {sql, emit, cur, apply}` handle. They throw `StoreError(status)` to roll back. The Repo DO
  has thin read methods plus one write entry point, `collab(actor, op)`, which takes a typed
  op union, so RPC surface and repo.ts diff stay small.

### Found

- **The web UI 500s on event types it doesn't know**: `pages/index.astro` does
  `verbs[t][…]` for every feed type. Fixed narrowly: the web's API client and the
  ActivityFeed island ask the feed for `types=<the six they render>`. Told web-lead (TODO,
  below). Issue/PR events need UI rows when the pages exist.
- test:api's "60 repositories" check flaked twice on this machine (an `EMFILE` watcher limit,
  then a 503 on a push under load). The UI 500 was real (above); the rest was load.
- In this sandbox a server left running by an earlier command can't be killed (no process
  list). Use a fresh port per run.

### Next
1. Land this (rebase, the three suites, ff push), then tell collab-lead the SHA.
2. Issues API slice: `apps/gateway/src/issues/routes.ts` exporting `routes: {method, pattern,
   action, handler(ctx)}[]` (platform's v3 router contract, MODEL.md §4), mounted for now under
   `/api/repos/:repo/{issues,labels,milestones}` with today's grants mapped to actions.
3. Pulls API slice: the same in `pulls/`; merge via collab-engine's `method` (its body:
   `{ours, theirs, method, fastForward?, message, name, email, author?}`).
