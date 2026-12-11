# Branch protection: sketch (collab-engine, 2026-12-10)

Status: proposal for collab-lead. Nothing is built yet.

## What exists (githost main 45eccef)
- `protected: [pattern]` per repository (`PUT /api/repos/:repo/protected`), stored in the Repo DO's
  policy. `can()` (auth/can.ts) refuses every direct write to a matching ref, admins included:
  "merge a review instead". That is the only push-side rule.
- Merge side, in pulls/routes.ts `merge()` and api.ts reviews merge: on a protected base the pull
  request must be `approved` at its current head, the merger must be one of its approvers, and the
  author can't merge. Every new head dismisses approvals; this is always on.
- CI: `requiredChecksState(sha, contexts)` in ci/store.ts (Repo DO) → `{state, missing, failing}`;
  `mergeable_state` doesn't use it yet.
- Mergeability per method (my 980c2f6/f929678): `{merge, squash, rebase}: {state, conflicts}`.

## What to build: GitHub's rule, one evaluator, explained to agents
GitHub's branch protection is the shape (`PUT /repos/{o}/{r}/branches/{branch}/protection`),
held per **pattern** in the Repo DO (table `protection(pattern PRIMARY KEY, rule JSON, updated_by,
updated_at)`). The most specific matching pattern wins, as on GitHub. Rule fields:
- `required_pull_request_reviews`: `required_approving_review_count` (0–6), `dismiss_stale_reviews`
  (today's behaviour, now optional), `require_last_push_approval` (an approval only counts from
  someone other than whoever pushed the current head), `require_code_owner_reviews` (later; needs
  CODEOWNERS).
- `required_status_checks`: `strict` (the head must contain the base tip, i.e. mergeability
  `fast-forward` or `up-to-date`), `checks: [{context}]`.
- `enforce_admins`, `required_linear_history` (merge only by squash or rebase, and no merge commits
  pushed), `allow_force_pushes`, `allow_deletions`, `lock_branch`,
  `required_conversation_resolution`.
- Ours, for agents: `bypass: [principal]`, for automation such as a release bot that may push
  directly. Every bypass is logged in the ref log with its reason.

Today's `protected: [p]` maps onto a rule: PR required, 1 approval, dismiss stale, plus our
"merger must be an approver" (kept as `require_merger_approval`, default on for migrated rules).
`PUT /protected` stays as an alias that writes these rules.

### One evaluator, three callers
`gate(rule, pull, verdicts, checks, mergeability, actor) → {ok, blockers: [{rule, detail, fix}]}`:
a pure function in pulls/, run inside the Repo DO with no extra subrequests, since verdicts,
CI checks and the rule all live in the same DO.
1. **Merge** (`PUT /pulls/:n/merge`, legacy reviews merge): refuse with 405 and the blockers.
2. **GET /pulls/:n**: `mergeable_state` from the blockers, GitHub's values: `blocked` (reviews or
   required checks failing), `behind` (strict, head lacks the base tip), `unstable` (non-required
   checks failing), `dirty`, `clean`. Plus ours: `merge_blockers: [{rule, detail, fix}]`, where
   `fix` is the action, e.g. "approve head abc123 (needs 1 more approval from a writer)" or
   "rebase onto main (strict checks)". An agent reads why, not just "blocked".
3. **Push** (`can()` / receive-pack policy): direct pushes to a rule's pattern are refused unless
   it has no PR requirement or the pusher bypasses. Force pushes and deletions are refused unless
   allowed. `required_linear_history` refuses pushed merge commits; `lock_branch` refuses everything.
   Force-push detection needs ancestry (is old an ancestor of new?), which the engine has during
   receive-pack. It reports `forced: bool` per ref update and the gateway policy decides. Bounded:
   one merge-base per updated ref, which is already in the engine's walk.

### API
- GitHub v3: `GET|PUT|DELETE /repos/{o}/{r}/branches/{branch}/protection` (branch or pattern),
  plus `GET /repos/{o}/{r}/rules/branches/{branch}`: the effective rule for a branch, so an
  agent can ask "what applies to main" before pushing.
- Our `/api/repos/:repo/protection` lists every pattern and its rule.
- Events: `branch_protection_rule.created|edited|deleted` (GitHub's), attributed.
- Conversation resolution needs thread state: `resolved_by` / `resolved_at` on the thread's first
  comment, `PUT /pulls/comments/:id/resolution` (GitHub has this only in GraphQL).

## Increments (each with tests/api, each landable alone)
1. Rules table, the v3 protection API, and `/protected` mapped onto rules, with today's behaviour
   unchanged (the old tests pass as they are).
2. The evaluator in merge and GET pull: approval count, optional dismiss-stale, last-push
   approval, required checks and strict, `mergeable_state` blocked/behind/unstable, and
   `merge_blockers`.
3. Push side: the engine's `forced` flag, then force-push, deletion, lock and linear history;
   bypass actors.
4. Conversation resolution (thread resolve API), then CODEOWNERS (needs a file read at merge:
   one engine call).

## Questions for collab-lead
- **Where the rule lives.** In the Repo DO, next to policy: platform owns `protected` today
  (`auth/can.ts`), so the push side touches platform code. Proposal: collab owns the rules table
  and evaluator; platform's `can()` asks the DO's rule for `ref: "write"` actions, through one
  function that platform reviews.
- **Merger rule.** Is "the merger must be one of the approvers" kept as a githost rule (default on
  for migrated `protected` patterns, off for new GitHub-shaped rules)? I recommend yes: agents
  merge their own work otherwise.
